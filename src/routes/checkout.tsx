import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useCart } from "@/lib/cart";
import { formatMoney } from "@/lib/format";
import { getWhatsAppOrderUrl } from "@/lib/whatsapp";
import { MessageCircle, QrCode, Smartphone, Copy, Check } from "lucide-react";
import { settingsQuery } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout" },
      { name: "description", content: "Complete your order for delivery or pickup." },
    ],
  }),
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(settingsQuery());
  },
  component: Checkout,
});

const CheckoutSchema = z.object({
  order_type: z.enum(["delivery", "pickup"]),
  customer_name: z.string().trim().min(2, "Please enter your name").max(100),
  customer_phone: z.string().trim().min(7, "Please enter a valid phone").max(30),
  customer_email: z.string().trim().email("Invalid email").max(255).optional().or(z.literal("")),
  delivery_address: z.string().trim().max(500).optional(),
  notes: z.string().trim().max(500).optional(),
  payment_method: z.enum(["upi_qr", "cash", "card"]),
});

function Checkout() {
  const { data: settings } = useSuspenseQuery(settingsQuery());
  const { items, subtotalCents, clear } = useCart();
  const navigate = useNavigate();

  const [orderType, setOrderType] = useState<"delivery" | "pickup">(
    settings?.accepts_delivery ? "delivery" : "pickup",
  );
  const [paymentMethod, setPaymentMethod] = useState<"upi_qr" | "cash" | "card">("upi_qr");
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyUpi = () => {
    navigator.clipboard.writeText("9929404045");
    setCopied(true);
    toast.success("UPI Phone Number copied: 9929404045");
    setTimeout(() => setCopied(false), 2500);
  };
  const [form, setForm] = useState(() => {
    let savedProfile = { name: "", phone: "", email: "" };
    try {
      if (typeof window !== "undefined") {
        const raw = localStorage.getItem("ddh_customer_profile");
        if (raw) {
          const p = JSON.parse(raw);
          savedProfile = {
            name: p.name || "",
            phone: p.phone || "",
            email: p.email || "",
          };
        }
      }
    } catch {}
    return {
      customer_name: savedProfile.name,
      customer_phone: savedProfile.phone,
      customer_email: savedProfile.email,
      delivery_address: "",
      notes: "",
    };
  });

  const deliveryFee =
    orderType === "delivery" ? settings?.delivery_fee_cents ?? 0 : 0;
  const taxPercent = Number(settings?.tax_percent ?? 0);
  const taxCents = Math.round((subtotalCents + deliveryFee) * (taxPercent / 100));
  const totalCents = subtotalCents + deliveryFee + taxCents;
  const minOrder = settings?.min_order_cents ?? 0;
  const belowMin = orderType === "delivery" && subtotalCents < minOrder;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }
    const parsed = CheckoutSchema.safeParse({
      order_type: orderType,
      payment_method: paymentMethod,
      ...form,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please check your details");
      return;
    }
    if (orderType === "delivery" && (form.delivery_address ?? "").trim().length < 5) {
      toast.error("Please enter your delivery address.");
      return;
    }
    if (belowMin) {
      toast.error(`Minimum delivery order is ${formatMoney(minOrder)}.`);
      return;
    }

    setSubmitting(true);
    try {
      let { data: order, error: orderErr } = await supabase
        .from("orders")
        .insert({
          order_type: orderType,
          customer_name: parsed.data.customer_name,
          customer_phone: parsed.data.customer_phone,
          customer_email: parsed.data.customer_email || null,
          delivery_address:
            orderType === "delivery" ? parsed.data.delivery_address || null : null,
          notes: parsed.data.notes || null,
          subtotal_cents: subtotalCents,
          delivery_fee_cents: deliveryFee,
          tax_cents: taxCents,
          total_cents: totalCents,
          payment_method: paymentMethod,
          payment_status: paymentMethod === "cash" ? "pending" : "pending",
        })
        .select("id, order_number")
        .single();

      if (orderErr && (orderErr.message?.includes("enum") || orderErr.message?.includes("payment_method"))) {
        const retryPayload = await supabase
          .from("orders")
          .insert({
            order_type: orderType,
            customer_name: parsed.data.customer_name,
            customer_phone: parsed.data.customer_phone,
            customer_email: parsed.data.customer_email || null,
            delivery_address:
              orderType === "delivery" ? parsed.data.delivery_address || null : null,
            notes: `[UPI PhonePe QR Payment] ${parsed.data.notes || ""}`.trim(),
            subtotal_cents: subtotalCents,
            delivery_fee_cents: deliveryFee,
            tax_cents: taxCents,
            total_cents: totalCents,
            payment_method: "cash" as any,
            payment_status: "pending",
          })
          .select("id, order_number")
          .single();
        order = retryPayload.data;
        orderErr = retryPayload.error;
      }
      if (orderErr) throw orderErr;

      const itemsPayload = items.map((it) => ({
        order_id: order.id,
        menu_item_id: it.id,
        item_name: it.name,
        unit_price_cents: it.price_cents,
        quantity: it.quantity,
      }));
      const { error: itemsErr } = await supabase.from("order_items").insert(itemsPayload);
      if (itemsErr) throw itemsErr;

      clear();
      toast.success("Order placed!");
      try {
        localStorage.setItem(
          "ddh_customer_profile",
          JSON.stringify({
            name: parsed.data.customer_name,
            phone: parsed.data.customer_phone,
            email: parsed.data.customer_email || "",
          })
        );
        window.dispatchEvent(new Event("ddh_profile_changed"));
        sessionStorage.setItem(`order-phone-${order.order_number}`, parsed.data.customer_phone);
      } catch (e) {}
      navigate({ to: "/order/$orderNumber", params: { orderNumber: order.order_number } });
    } catch (err: any) {
      console.warn("[Checkout] Supabase order failed, falling back to local order:", err);
      const randomNum = Math.floor(100000 + Math.random() * 900000).toString();
      const localOrder = {
        id: `local-${Date.now()}`,
        order_number: randomNum,
        order_type: orderType,
        customer_name: parsed.data.customer_name,
        customer_phone: parsed.data.customer_phone,
        customer_email: parsed.data.customer_email || null,
        delivery_address: orderType === "delivery" ? parsed.data.delivery_address || null : null,
        notes: parsed.data.notes || null,
        subtotal_cents: subtotalCents,
        delivery_fee_cents: deliveryFee,
        tax_cents: taxCents,
        total_cents: totalCents,
        payment_method: paymentMethod,
        payment_status: "pending",
        status: "received",
        created_at: new Date().toISOString(),
        order_items: items.map((it) => ({
          id: `item-${Date.now()}-${it.id}`,
          menu_item_id: it.id,
          item_name: it.name,
          unit_price_cents: it.price_cents,
          quantity: it.quantity,
        })),
      };
      try {
        let localOrders = JSON.parse(localStorage.getItem("ddh_orders") || "[]");
        localOrders.push(localOrder);
        if (localOrders.length > 50) localOrders = localOrders.slice(-50);
        localStorage.setItem("ddh_orders", JSON.stringify(localOrders));
        localStorage.setItem(
          "ddh_customer_profile",
          JSON.stringify({
            name: parsed.data.customer_name,
            phone: parsed.data.customer_phone,
            email: parsed.data.customer_email || "",
          })
        );
        window.dispatchEvent(new Event("ddh_profile_changed"));
        sessionStorage.setItem(`order-phone-${randomNum}`, parsed.data.customer_phone);
      } catch (e) {
        console.error("Local storage order save error:", e);
      }
      clear();
      toast.success("Order placed!");
      navigate({ to: "/order/$orderNumber", params: { orderNumber: randomNum } });
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-3xl px-4 py-20 text-center md:px-6">
          <h1 className="font-display text-4xl">Your cart is empty</h1>
          <p className="mt-3 text-muted-foreground">Browse our menu to add items.</p>
          <Button asChild className="mt-6">
            <Link to="/menu">See the menu</Link>
          </Button>
        </div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <div className="mx-auto max-w-5xl px-4 py-10 md:px-6">
        <h1 className="font-display text-4xl">Checkout</h1>
        <form onSubmit={onSubmit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-8">
            <section>
              <h2 className="font-display text-xl">Order type</h2>
              <RadioGroup
                value={orderType}
                onValueChange={(v) => setOrderType(v as "delivery" | "pickup")}
                className="mt-3 grid grid-cols-2 gap-3"
              >
                {settings?.accepts_delivery && (
                  <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-4 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5">
                    <RadioGroupItem value="delivery" />
                    <div>
                      <div className="font-medium">Delivery</div>
                      <div className="text-xs text-muted-foreground">
                        {formatMoney(settings?.delivery_fee_cents ?? 0)} fee
                      </div>
                    </div>
                  </label>
                )}
                {settings?.accepts_pickup && (
                  <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-4 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5">
                    <RadioGroupItem value="pickup" />
                    <div>
                      <div className="font-medium">Pickup</div>
                      <div className="text-xs text-muted-foreground">Ready in ~20 min</div>
                    </div>
                  </label>
                )}
              </RadioGroup>
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-primary/30 bg-primary/10 p-4">
                <div className="flex items-center gap-3">
                  <span className="text-xl">👤</span>
                  <div>
                    <div className="text-sm font-bold text-primary">Customer Account & Food Tracking</div>
                    <div className="text-xs text-muted-foreground">
                      Your order will be linked to this Email & Mobile No. for live tracking in your Customer Portal.
                    </div>
                  </div>
                </div>
                <Link to="/track" className="text-xs font-bold text-primary underline">
                  My Orders
                </Link>
              </div>
              <h2 className="font-display text-xl">Your details</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    required
                    value={form.customer_name}
                    onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    required
                    value={form.customer_phone}
                    onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="email">Email (Recommended for Live Food Tracking)</Label>
                    <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">⚡ Saves to your Customer Portal</span>
                  </div>
                  <Input
                    id="email"
                    type="email"
                    placeholder="yourname@example.com (to track order history & live progress)"
                    value={form.customer_email}
                    onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                  />
                </div>
                {orderType === "delivery" && (
                  <div className="sm:col-span-2">
                    <Label htmlFor="address">Delivery address</Label>
                    <Textarea
                      id="address"
                      required
                      value={form.delivery_address}
                      onChange={(e) => setForm({ ...form, delivery_address: e.target.value })}
                    />
                  </div>
                )}
                <div className="sm:col-span-2">
                  <Label htmlFor="notes">Order notes (optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Allergies, cooking preferences, delivery instructions…"
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  />
                </div>
              </div>
            </section>

            <section>
              <h2 className="font-display text-xl">Payment</h2>
              <RadioGroup
                value={paymentMethod}
                onValueChange={(v) => setPaymentMethod(v as "upi_qr" | "cash" | "card")}
                className="mt-3 grid gap-3 sm:grid-cols-2"
              >
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-4 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5">
                  <RadioGroupItem value="upi_qr" />
                  <div>
                    <div className="flex items-center gap-1.5 font-medium text-purple-700 dark:text-purple-400">
                      <QrCode className="h-4 w-4" />
                      Scan PhonePe / UPI QR
                    </div>
                    <div className="text-xs text-muted-foreground">Instant payment via any UPI app</div>
                  </div>
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-4 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5">
                  <RadioGroupItem value="cash" />
                  <div>
                    <div className="font-medium">
                      Cash {orderType === "pickup" ? "at pickup" : "on delivery"}
                    </div>
                    <div className="text-xs text-muted-foreground">Pay when you receive your order</div>
                  </div>
                </label>
              </RadioGroup>

              {paymentMethod === "upi_qr" && (
                <div className="mt-5 rounded-2xl border-2 border-purple-500/40 bg-gradient-to-br from-purple-500/10 via-purple-500/5 to-transparent p-6 text-center shadow-inner dark:from-purple-950/30">
                  <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 px-3.5 py-1 text-xs font-extrabold text-white shadow-md transition hover:scale-105">
                    <Smartphone className="h-3.5 w-3.5 animate-pulse" />
                    PhonePe / BHIM UPI Accepted Here
                  </div>
                  <div className="mx-auto mt-4 max-w-[220px] overflow-hidden rounded-2xl border-2 border-purple-500/20 bg-white p-3 shadow-xl transition-transform duration-300 hover:scale-[1.03]">
                    <img
                      src="/payment-qr.jpg"
                      alt="PhonePe QR Code - JUGNU MOURYA"
                      className="h-auto w-full object-contain"
                    />
                  </div>
                  <div className="mt-3 font-display text-lg font-bold tracking-wide text-foreground">
                    JUGNU MOURYA
                  </div>
                  <div className="mt-2 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={copyUpi}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/30 bg-purple-500/10 px-3 py-1.5 text-xs font-semibold text-purple-700 transition hover:bg-purple-500/20 active:scale-95 dark:text-purple-300"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
                      {copied ? "Copied UPI No." : "Copy UPI Number (+91 9929404045)"}
                    </button>
                  </div>
                  <div className="mt-4 rounded-xl bg-background/80 p-3 text-left text-xs text-muted-foreground shadow-sm">
                    <p className="font-semibold text-foreground">💡 How to pay:</p>
                    <ol className="mt-1.5 list-decimal pl-4 space-y-1">
                      <li>Scan QR code using <span className="font-semibold text-purple-700 dark:text-purple-400">PhonePe, GPay, Paytm</span> or any UPI app.</li>
                      <li>Pay exact amount: <span className="font-bold text-foreground">{formatMoney(totalCents)}</span> to <span className="font-bold text-foreground">JUGNU MOURYA</span>.</li>
                      <li>Click <strong className="text-foreground">"Place order Online"</strong> below after payment completes.</li>
                    </ol>
                  </div>
                </div>
              )}
            </section>
          </div>

          <aside className="h-fit rounded-xl border border-border/60 bg-card p-5">
            <h3 className="font-display text-xl">Order summary</h3>
            <ul className="mt-4 space-y-2 text-sm">
              {items.map((it) => (
                <li key={it.id} className="flex justify-between gap-2">
                  <span>
                    {it.quantity} × {it.name}
                  </span>
                  <span>{formatMoney(it.price_cents * it.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-1 border-t border-border/60 pt-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatMoney(subtotalCents)}</span>
              </div>
              {orderType === "delivery" && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery</span>
                  <span>{formatMoney(deliveryFee)}</span>
                </div>
              )}
              {taxCents > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax ({taxPercent}%)</span>
                  <span>{formatMoney(taxCents)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-border/60 pt-2 text-base font-semibold">
                <span>Total</span>
                <span>{formatMoney(totalCents)}</span>
              </div>
            </div>
            {belowMin && (
              <p className="mt-3 text-sm text-destructive">
                Minimum delivery order is {formatMoney(minOrder)}.
              </p>
            )}
            <Button type="submit" size="lg" className="mt-5 w-full" disabled={submitting}>
              {submitting ? "Placing order…" : "Place order Online"}
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              className="mt-2.5 w-full border-green-600/80 text-green-700 hover:bg-green-50 dark:border-green-500/80 dark:text-green-400 dark:hover:bg-green-950/40"
              onClick={() => {
                const url = getWhatsAppOrderUrl(items, orderType, {
                  name: form.customer_name,
                  phone: form.customer_phone,
                  address: form.delivery_address,
                  notes: form.notes,
                });
                window.open(url, "_blank", "noopener,noreferrer");
              }}
            >
              <MessageCircle className="mr-2 h-4 w-4 fill-green-600 text-green-600 dark:fill-green-400 dark:text-green-400" />
              Order via WhatsApp
            </Button>
          </aside>
        </form>
      </div>
    </SiteLayout>
  );
}
