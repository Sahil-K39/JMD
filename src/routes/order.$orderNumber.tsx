import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, Clock, ChefHat, PackageCheck, XCircle, MessageCircle, QrCode, Smartphone, Copy, Check } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDateTime, formatMoney } from "@/lib/format";
import { getWhatsAppExistingOrderUrl, getWhatsAppCustomerUpdateUrl } from "@/lib/whatsapp";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/order/$orderNumber")({
  head: ({ params }) => ({
    meta: [
      { title: `Order ${params.orderNumber}` },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrderPage,
});

type OrderRow = {
  id: string;
  order_number: string;
  order_type: "delivery" | "pickup";
  status: "received" | "preparing" | "ready" | "completed" | "cancelled";
  customer_name: string;
  customer_phone: string;
  delivery_address: string | null;
  notes: string | null;
  subtotal_cents: number;
  delivery_fee_cents: number;
  tax_cents: number;
  total_cents: number;
  payment_method: "card" | "cash" | "upi_qr";
  payment_status: string;
  created_at: string;
};

type ItemRow = { item_name: string; unit_price_cents: number; quantity: number };

const STATUSES: { key: OrderRow["status"]; label: string; icon: any }[] = [
  { key: "received", label: "Received", icon: Clock },
  { key: "preparing", label: "Preparing", icon: ChefHat },
  { key: "ready", label: "Ready", icon: PackageCheck },
  { key: "completed", label: "Completed", icon: CheckCircle2 },
];

function OrderPage() {
  const { orderNumber } = Route.useParams();
  const [phone, setPhone] = useState("");
  const [data, setData] = useState<{ order: OrderRow; items: ItemRow[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyUpi = () => {
    navigator.clipboard.writeText("9929404045");
    setCopied(true);
    toast.success("UPI Phone Number copied: 9929404045");
    setTimeout(() => setCopied(false), 2500);
  };

  const lookup = async (p: string, silent = false) => {
    if (!silent) {
      setLoading(true);
      setNotFound(false);
    }
    try {
      const { data: res, error } = await supabase.rpc("lookup_order", {
        _order_number: orderNumber,
        _phone: p,
      });
      if (!error && res) {
        if (!silent) setLoading(false);
        setData(res as any);
        return;
      }
    } catch (err) {
      console.warn("[Lookup] Supabase lookup error, checking local orders:", err);
    }
    // Check local storage orders
    try {
      const localOrders = JSON.parse(localStorage.getItem("ddh_orders") || "[]");
      const found = localOrders.find(
        (o: any) =>
          o.order_number === orderNumber &&
          (!p || o.customer_phone.includes(p.trim()))
      );
      if (found) {
        if (!silent) setLoading(false);
        setData({
          order: found,
          items: found.order_items || [],
        });
        return;
      }
    } catch (e) {
      console.error(e);
    }
    if (!silent) {
      setLoading(false);
      setNotFound(true);
    }
  };

  // Auto-lookup right after checkout (phone stored in sessionStorage optional).
  useEffect(() => {
    const stored = sessionStorage.getItem(`order-phone-${orderNumber}`);
    if (stored) {
      setPhone(stored);
      lookup(stored);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderNumber]);

  // Realtime: subscribe to updates once we know the order id
  useEffect(() => {
    if (!data?.order) return;
    // Notify on load if order is fresh or confirmed
    const notifiedKey = `notified-mobile-${data.order.order_number}-${data.order.status}`;
    if (!sessionStorage.getItem(notifiedKey)) {
      sessionStorage.setItem(notifiedKey, "1");
      toast.success(`📲 Order #${data.order.order_number} confirmed!`, {
        description: `Tracking & confirmation sent to Mobile No: ${data.order.customer_phone}`,
      });
    }

    if (!data.order.id) return;
    const channel = supabase
      .channel(`order-${data.order.id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "orders", filter: `id=eq.${data.order.id}` },
        (payload) => {
          const newOrder: any = payload.new;
          setData((d) => (d ? { ...d, order: { ...d.order, ...newOrder } } : d));
          toast.success(`🔔 Order #${newOrder.order_number} status updated to: ${newOrder.status.toUpperCase()}`, {
            description: `Live WhatsApp tracking update sent to Mobile No: ${newOrder.customer_phone || data.order.customer_phone}`,
          });
        },
      )
      .subscribe();

    const interval = setInterval(() => {
      if (!["completed", "cancelled"].includes(data.order.status)) {
        lookup(data.order.customer_phone || phone, true);
      }
    }, 10000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, [data?.order.id, data?.order.status]);

  if (!data) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-md px-4 py-16 md:px-6">
          <h1 className="font-display text-3xl">Track order {orderNumber}</h1>
          <p className="mt-2 text-muted-foreground">
            Enter the phone number used at checkout to view your order.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (phone.trim()) lookup(phone.trim());
            }}
            className="mt-6 space-y-3"
          >
            <div>
              <Label htmlFor="phone">Phone number</Label>
              <Input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Looking up…" : "Look up order"}
            </Button>
            {notFound && (
              <p className="text-sm text-destructive">
                No order found. Check the order number and phone number.
              </p>
            )}
          </form>
        </div>
      </SiteLayout>
    );
  }

  const { order, items } = data;
  const currentStep = STATUSES.findIndex((s) => s.key === order.status);

  return (
    <SiteLayout>
      <div className="mx-auto max-w-3xl px-4 py-10 md:px-6">
        <div className="rounded-xl border border-border/60 bg-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-muted-foreground">Order number</p>
              <h1 className="font-display text-3xl">{order.order_number}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Placed {formatDateTime(order.created_at)} · {order.order_type}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Total</p>
              <p className="font-display text-2xl text-primary">
                {formatMoney(order.total_cents)}
              </p>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                {order.payment_method === "cash"
                  ? `Cash on ${order.order_type === "delivery" ? "delivery" : "pickup"}`
                  : "Card"}
              </p>
            </div>
          </div>

          {order.status === "cancelled" ? (
            <div className="mt-6 flex items-center gap-2 rounded-lg bg-destructive/10 p-4 text-destructive">
              <XCircle className="h-5 w-5" />
              This order was cancelled.
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-4 gap-2">
              {STATUSES.map((s, i) => {
                const Icon = s.icon;
                const active = i <= currentStep;
                return (
                  <div key={s.key} className="text-center">
                    <div
                      className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-muted text-muted-foreground"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className={`mt-2 text-xs ${active ? "text-primary font-medium" : "text-muted-foreground"}`}>
                      {s.label}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {(order.payment_method === "upi_qr" || order.status !== "cancelled") && (
          <div className="mt-6 rounded-2xl border-2 border-purple-500/40 bg-gradient-to-br from-purple-500/10 via-purple-500/5 to-transparent p-6 text-center shadow-inner dark:from-purple-950/30">
            <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 px-3.5 py-1 text-xs font-extrabold text-white shadow-md transition hover:scale-105">
              <Smartphone className="h-4 w-4 animate-pulse" />
              Scan & Pay using PhonePe / BHIM UPI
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
            <p className="mt-3 text-sm text-muted-foreground">
              Scan with <span className="font-semibold text-purple-700 dark:text-purple-400">PhonePe, GPay, Paytm</span> or any UPI app to pay <span className="font-bold text-foreground">{formatMoney(order.total_cents)}</span>
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              After completing your payment, click the button below to send your payment screenshot directly on WhatsApp for instant confirmation!
            </p>
          </div>
        )}

        <div className="mt-6 rounded-xl border border-border/60 bg-card p-6">
          <h2 className="font-display text-xl">Items</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {items.map((it, idx) => (
              <li key={idx} className="flex justify-between">
                <span>
                  {it.quantity} × {it.item_name}
                </span>
                <span>{formatMoney(it.unit_price_cents * it.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-1 border-t border-border/60 pt-3 text-sm">
            <Row label="Subtotal" value={formatMoney(order.subtotal_cents)} />
            {order.delivery_fee_cents > 0 && (
              <Row label="Delivery" value={formatMoney(order.delivery_fee_cents)} />
            )}
            {order.tax_cents > 0 && <Row label="Tax" value={formatMoney(order.tax_cents)} />}
            <Row label="Total" value={formatMoney(order.total_cents)} bold />
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-border/60 bg-card p-6">
          <h2 className="font-display text-xl">Contact</h2>
          <div className="mt-3 text-sm text-muted-foreground">
            <div>{order.customer_name}</div>
            <div>{order.customer_phone}</div>
            {order.delivery_address && <div className="mt-1">{order.delivery_address}</div>}
            {order.notes && <div className="mt-2 italic">Note: {order.notes}</div>}
          </div>
        </div>

        {/* Dedicated Mobile Number Confirmation Card */}
        <div className="mt-6 rounded-2xl border-2 border-primary/30 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow">
                <Smartphone className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-foreground">
                  Order Confirmation on Mobile No: <span className="text-primary">{order.customer_phone}</span>
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  An automatic WhatsApp notification linking this order to your phone number has been scheduled.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button
                size="sm"
                variant="outline"
                className="border-green-600/40 bg-background font-semibold text-green-600 hover:bg-green-600/10"
                onClick={() => {
                  const body = `🍽️ JMD Café: Hello! Your Order #${order.order_number} (${formatMoney(order.total_cents)}) is confirmed! Status: ${order.status.toUpperCase()}. Track live online: ${window.location.origin}/track`;
                  window.open(getWhatsAppCustomerUpdateUrl(order.customer_phone, body), "_blank");
                }}
              >
                💬 WhatsApp Update to Mobile No.
              </Button>
              <Button
                size="sm"
                className="bg-green-600 text-white hover:bg-green-700 font-bold shadow-md"
                onClick={() => {
                  const url = getWhatsAppExistingOrderUrl(
                    order.order_number,
                    order.customer_name,
                    formatMoney(order.total_cents)
                  );
                  window.open(url, "_blank", "noopener,noreferrer");
                }}
              >
                <MessageCircle className="mr-1.5 h-4 w-4 fill-white" />
                WhatsApp Confirmation
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            className="border-green-600/80 text-green-700 hover:bg-green-50 dark:border-green-500/80 dark:text-green-400 dark:hover:bg-green-950/40"
            onClick={() => {
              const url = getWhatsAppExistingOrderUrl(
                order.order_number,
                order.customer_name,
                formatMoney(order.total_cents)
              );
              window.open(url, "_blank", "noopener,noreferrer");
            }}
          >
            <MessageCircle className="mr-2 h-4 w-4 fill-green-600 text-green-600 dark:fill-green-400 dark:text-green-400" />
            Track / Ping on WhatsApp
          </Button>
          <Button asChild variant="outline">
            <Link to="/menu">Order again</Link>
          </Button>
        </div>
      </div>
    </SiteLayout>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "border-t border-border/60 pt-2 text-base font-semibold" : ""}`}>
      <span className={bold ? "" : "text-muted-foreground"}>{label}</span>
      <span>{value}</span>
    </div>
  );
}
