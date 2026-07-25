import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ordersQuery } from "@/lib/queries";
import { formatMoney, formatDateTime } from "@/lib/format";
import { toast } from "sonner";
import { LogOut, Search, User, Clock, CheckCircle2, AlertCircle, ArrowRight, Utensils, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/track")({
  head: () => ({
    meta: [
      { title: "My Orders & Food Tracking | JMD Café" },
      { name: "description", content: "Log in with your email to track all your orders and live food preparation status." },
    ],
  }),
  component: CustomerPortalPage,
});

const STATUS_COLOR: Record<string, string> = {
  received: "bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200",
  preparing: "bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-950/60 dark:text-blue-200",
  ready: "bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200",
  completed: "bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-200",
};

const STATUS_DISPLAY: Record<string, string> = {
  received: "⏳ Order Received",
  preparing: "🍳 Preparing in Kitchen",
  ready: "🛵 Ready for Delivery / Pickup",
  completed: "🎉 Completed",
  cancelled: "❌ Cancelled",
};

const STEP_ORDER = ["received", "preparing", "ready", "completed"];

function CustomerPortalPage() {
  const nav = useNavigate();
  const { data: remoteOrders = [], isLoading } = useQuery(ordersQuery());

  // Customer session profile
  const [profile, setProfile] = useState<{ email: string; phone: string; name: string } | null>(() => {
    try {
      if (typeof window !== "undefined") {
        const raw = localStorage.getItem("ddh_customer_profile");
        if (raw) {
          const p = JSON.parse(raw);
          if (p.email || p.phone) return p;
        }
      }
    } catch {}
    return null;
  });

  const [inputEmail, setInputEmail] = useState(profile?.email || "");
  const [inputPhone, setInputPhone] = useState(profile?.phone || "");
  const [inputName, setInputName] = useState(profile?.name || "");

  // Single order lookup state
  const [singleOrderNumber, setSingleOrderNumber] = useState("");
  const [singlePhone, setSinglePhone] = useState("");

  const [activeTab, setActiveTab] = useState<string>(profile ? "portal" : "portal");
  const [orderSection, setOrderSection] = useState<"active" | "past">("active");

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputEmail.trim() && !inputPhone.trim()) {
      toast.error("Please enter at least an Email or Phone Number to log in.");
      return;
    }
    const newProfile = {
      email: inputEmail.trim().toLowerCase(),
      phone: inputPhone.trim(),
      name: inputName.trim(),
    };
    try {
      localStorage.setItem("ddh_customer_profile", JSON.stringify(newProfile));
      window.dispatchEvent(new Event("ddh_profile_changed"));
    } catch {}
    setProfile(newProfile);
    toast.success("Logged into your Customer Portal!");
  };

  const handleSignOut = () => {
    try {
      localStorage.removeItem("ddh_customer_profile");
      window.dispatchEvent(new Event("ddh_profile_changed"));
    } catch {}
    setProfile(null);
    setInputEmail("");
    setInputPhone("");
    setInputName("");
    toast.info("Signed out of Customer Portal");
  };

  // Combine remote + local orders and match with logged in profile
  const myOrders = useMemo(() => {
    if (!profile) return [];

    let allOrders = [...remoteOrders];
    try {
      if (typeof window !== "undefined") {
        const local = JSON.parse(localStorage.getItem("ddh_orders") || "[]");
        const existingIds = new Set(allOrders.map((o: any) => o.id));
        for (const lo of local) {
          if (!existingIds.has(lo.id)) {
            allOrders.push(lo);
          } else {
            const idx = allOrders.findIndex((o: any) => o.id === lo.id);
            if (idx >= 0 && lo.status) allOrders[idx] = { ...allOrders[idx], ...lo };
          }
        }
      }
    } catch {}

    const myEmail = (profile.email || "").toLowerCase().trim();
    const myPhone = (profile.phone || "").replace(/\D/g, "");

    return allOrders
      .filter((o: any) => {
        const oEmail = (o.customer_email || "").toLowerCase().trim();
        const oPhone = (o.customer_phone || "").replace(/\D/g, "");
        if (myEmail && oEmail && oEmail === myEmail) return true;
        if (myPhone && oPhone && oPhone.includes(myPhone)) return true;
        return false;
      })
      .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [remoteOrders, profile]);

  const activeOrders = useMemo(
    () => myOrders.filter((o: any) => !["completed", "cancelled"].includes(o.status)),
    [myOrders]
  );
  const pastOrders = useMemo(
    () => myOrders.filter((o: any) => ["completed", "cancelled"].includes(o.status)),
    [myOrders]
  );

  return (
    <SiteLayout>
      <div className="mx-auto max-w-[1280px] px-6 py-16 md:px-16">
        <div className="mb-12 text-center sm:text-left">
          <span className="text-secondary font-bold tracking-[0.1em] text-xs block mb-2 uppercase">Your Journey</span>
          <h1 className="font-display-md text-4xl font-bold text-primary sm:text-5xl tracking-tight">Customer Portal</h1>
          <p className="mt-4 text-lg text-on-surface-variant max-w-2xl">
            Log in with your email to track all your food orders, preparation status, and payment verifications in one place.
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 rounded-2xl bg-surface-container-low p-2 h-auto">
            <TabsTrigger value="portal" className="rounded-xl font-bold py-3 text-on-surface-variant data-[state=active]:bg-primary data-[state=active]:text-on-primary transition-all">
              <User className="mr-2 h-5 w-5" /> My Account & Orders
            </TabsTrigger>
            <TabsTrigger value="single" className="rounded-xl font-bold py-3 text-on-surface-variant data-[state=active]:bg-primary data-[state=active]:text-on-primary transition-all">
              <Search className="mr-2 h-5 w-5" /> Track Single Order (#)
            </TabsTrigger>
          </TabsList>

          <TabsContent value="portal" className="mt-8 space-y-8">
            {!profile ? (
              <div className="mx-auto max-w-md rounded-2xl border border-outline-variant glass-card p-8 sm:p-10 shadow-lg fade-up-reveal visible">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary mx-auto sm:mx-0">
                  <User className="h-8 w-8" />
                </div>
                <h2 className="mt-6 font-display text-3xl font-bold text-on-surface text-center sm:text-left">Sign in to track orders</h2>
                <p className="mt-2 text-base text-on-surface-variant text-center sm:text-left">
                  Enter the email address or phone number you used during checkout to view all your live and past food orders.
                </p>

                <form onSubmit={handleSignIn} className="mt-6 space-y-4">
                  <div>
                    <Label htmlFor="cEmail">Email Address</Label>
                    <Input
                      id="cEmail"
                      type="email"
                      placeholder="e.g. sahil@example.com"
                      value={inputEmail}
                      onChange={(e) => setInputEmail(e.target.value)}
                      required={!inputPhone.trim()}
                    />
                  </div>
                  <div>
                    <Label htmlFor="cPhone">Phone Number (Optional)</Label>
                    <Input
                      id="cPhone"
                      type="tel"
                      placeholder="e.g. 9929404045"
                      value={inputPhone}
                      onChange={(e) => setInputPhone(e.target.value)}
                      required={!inputEmail.trim()}
                    />
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Helps match orders if placed before entering an email.
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="cName">Your Name (Optional)</Label>
                    <Input
                      id="cName"
                      placeholder="e.g. Sahil"
                      value={inputName}
                      onChange={(e) => setInputName(e.target.value)}
                    />
                  </div>

                  <Button type="submit" className="w-full font-bold shadow-md">
                    🚀 Sign In & View My Orders
                  </Button>
                </form>
              </div>
            ) : (
              <div className="space-y-8 fade-up-reveal visible">
                {/* Profile Header */}
                <div className="flex flex-col justify-between gap-6 rounded-2xl border border-outline-variant glass-card p-8 sm:flex-row sm:items-center shadow-lg">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-on-primary shadow-md">
                      {(profile.name || profile.email || "C")[0].toUpperCase()}
                    </div>
                    <div>
                      <h2 className="font-display text-2xl font-bold text-on-surface">
                        {profile.name ? `Welcome back, ${profile.name}!` : "Welcome back!"}
                      </h2>
                      <div className="flex flex-wrap items-center gap-2 text-sm text-on-surface-variant mt-1">
                        {profile.email && <span className="font-mono">{profile.email}</span>}
                        {profile.phone && <span>• 📞 {profile.phone}</span>}
                      </div>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleSignOut} className="self-start sm:self-center">
                    <LogOut className="mr-2 h-4 w-4" /> Switch / Sign Out
                  </Button>
                </div>

                {/* Sub tabs for active vs past */}
                <div className="flex items-center justify-between border-b border-border/80 pb-3">
                  <div className="flex gap-2">
                    <Button
                      variant={orderSection === "active" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setOrderSection("active")}
                      className="rounded-lg font-semibold"
                    >
                      ⚡ Active Orders ({activeOrders.length})
                    </Button>
                    <Button
                      variant={orderSection === "past" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setOrderSection("past")}
                      className="rounded-lg font-semibold"
                    >
                      📜 Order History ({pastOrders.length})
                    </Button>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => nav({ to: "/menu" })} className="text-primary hover:text-primary/80">
                    + Place New Order
                  </Button>
                </div>

                {isLoading ? (
                  <div className="py-12 text-center text-muted-foreground">Loading your orders...</div>
                ) : orderSection === "active" ? (
                  activeOrders.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border/80 p-12 text-center">
                      <Utensils className="mx-auto h-10 w-10 text-muted-foreground/60" />
                      <h3 className="mt-4 font-display text-lg font-bold">No live orders right now</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        When you place an order from our menu, live kitchen progress will appear here.
                      </p>
                      <Button onClick={() => nav({ to: "/menu" })} className="mt-6 font-bold shadow">
                        Browse Delicious Menu 🍕
                      </Button>
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {activeOrders.map((o: any) => {
                        const stepIndex = STEP_ORDER.indexOf(o.status) >= 0 ? STEP_ORDER.indexOf(o.status) : 0;
                        return (
                          <div key={o.id} className="rounded-2xl border border-primary/30 bg-card p-5 shadow-md transition-shadow hover:shadow-lg">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
                              <div className="flex items-center gap-2.5">
                                <span className="font-display text-lg font-bold text-primary">{o.order_number}</span>
                                <Badge className={`border font-semibold ${STATUS_COLOR[o.status] || "bg-muted text-foreground"}`}>
                                  {STATUS_DISPLAY[o.status] || o.status}
                                </Badge>
                                {o.order_type && (
                                  <Badge variant="outline" className="uppercase text-[10px] font-bold">
                                    {o.order_type === "delivery" ? "🛵 Delivery" : "🍽️ Pickup"}
                                  </Badge>
                                )}
                              </div>
                              <span className="text-xs text-muted-foreground">{formatDateTime(o.created_at)}</span>
                            </div>

                            {/* Step Progress Bar */}
                            <div className="my-4">
                              <div className="flex justify-between text-xs font-semibold text-muted-foreground">
                                <span className={stepIndex >= 0 ? "text-primary" : ""}>1. Received</span>
                                <span className={stepIndex >= 1 ? "text-primary" : ""}>2. Preparing 🍳</span>
                                <span className={stepIndex >= 2 ? "text-primary" : ""}>3. Ready 🛵</span>
                                <span className={stepIndex >= 3 ? "text-primary" : ""}>4. Done 🎉</span>
                              </div>
                              <div className="mt-1.5 flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
                                <div
                                  className="bg-gradient-to-r from-primary to-amber-500 transition-all duration-500"
                                  style={{ width: `${((stepIndex + 1) / 4) * 100}%` }}
                                />
                              </div>
                            </div>

                            {/* Payment Status & Items */}
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted/40 p-3.5 text-sm">
                              <div className="flex items-center gap-2">
                                <span className="text-xs uppercase font-semibold text-muted-foreground">Payment:</span>
                                {o.payment_status === "paid" ? (
                                  <Badge className="bg-emerald-600 text-white font-bold">
                                    <ShieldCheck className="mr-1 h-3.5 w-3.5" /> ✅ Paid ({o.payment_method?.toUpperCase()})
                                  </Badge>
                                ) : o.payment_status === "not_received" ? (
                                  <Badge className="bg-red-600 text-white font-bold">❌ Not Received</Badge>
                                ) : (
                                  <Badge className="bg-amber-500 text-white font-bold">⏳ Verification Pending ({o.payment_method?.toUpperCase()})</Badge>
                                )}
                              </div>
                              <div className="font-display text-base font-bold text-primary">
                                Total: {formatMoney(o.total_cents)}
                              </div>
                            </div>

                            <div className="mt-3 text-xs text-muted-foreground">
                              <strong>Items:</strong> {(o.order_items ?? []).map((it: any) => `${it.quantity}× ${it.item_name}`).join(", ") || "View details inside"}
                            </div>

                            <div className="mt-4 flex justify-end">
                              <Button
                                onClick={() => {
                                  try {
                                    sessionStorage.setItem(`order-phone-${o.order_number}`, o.customer_phone || profile.phone);
                                  } catch {}
                                  nav({ to: "/order/$orderNumber", params: { orderNumber: o.order_number } });
                                }}
                                className="font-bold shadow"
                              >
                                Track Live Progress & Details <ArrowRight className="ml-2 h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )
                ) : (
                  /* Past Orders */
                  pastOrders.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border/80 p-12 text-center text-muted-foreground">
                      No past completed orders yet.
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {pastOrders.map((o: any) => (
                        <div key={o.id} className="rounded-2xl border border-border/80 bg-card p-4 text-sm shadow-sm transition-shadow hover:shadow-md">
                          <div className="flex items-center justify-between border-b border-border/60 pb-2">
                            <span className="font-display font-bold text-primary">{o.order_number}</span>
                            <Badge className={STATUS_COLOR[o.status] || ""}>{o.status}</Badge>
                          </div>
                          <div className="mt-2 text-xs text-muted-foreground">
                            {formatDateTime(o.created_at)}
                          </div>
                          <div className="mt-2 text-xs text-foreground/80 line-clamp-2">
                            {(o.order_items ?? []).map((it: any) => `${it.quantity}× ${it.item_name}`).join(", ")}
                          </div>
                          <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2 font-semibold">
                            <span>{formatMoney(o.total_cents)}</span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                try {
                                  sessionStorage.setItem(`order-phone-${o.order_number}`, o.customer_phone || profile.phone);
                                } catch {}
                                nav({ to: "/order/$orderNumber", params: { orderNumber: o.order_number } });
                              }}
                            >
                              View Receipt
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>
            )}
          </TabsContent>

          {/* TAB 2: SINGLE ORDER TRACKING (#) */}
          <TabsContent value="single" className="mt-8">
            <div className="mx-auto max-w-md rounded-2xl border border-outline-variant glass-card p-8 sm:p-10 shadow-lg fade-up-reveal visible">
              <h2 className="font-display text-3xl font-bold text-on-surface text-center sm:text-left">Look up order</h2>
              <p className="mt-2 text-base text-on-surface-variant text-center sm:text-left">
                Enter your exact order number and phone number to track any order instantly.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!singleOrderNumber.trim() || !singlePhone.trim()) return;
                  sessionStorage.setItem(`order-phone-${singleOrderNumber.trim()}`, singlePhone.trim());
                  nav({ to: "/order/$orderNumber", params: { orderNumber: singleOrderNumber.trim() } });
                }}
                className="mt-6 space-y-4"
              >
                <div>
                  <Label htmlFor="on">Order number (#)</Label>
                  <Input
                    id="on"
                    placeholder="e.g. 686207 or ORD-2026..."
                    value={singleOrderNumber}
                    onChange={(e) => setSingleOrderNumber(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="ph">Phone number</Label>
                  <Input
                    id="ph"
                    type="tel"
                    placeholder="e.g. 9929404045"
                    value={singlePhone}
                    onChange={(e) => setSinglePhone(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full font-bold shadow">
                  Search Order ➔
                </Button>
              </form>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </SiteLayout>
  );
}
