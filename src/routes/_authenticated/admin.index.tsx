import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Bell, BellOff } from "lucide-react";
import { ordersQuery } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";
import { formatDateTime, formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ChefHat } from "lucide-react";
import { getWhatsAppCustomerUpdateUrl } from "@/lib/whatsapp";

const KITCHEN_NOTE_TEMPLATES = [
  "No onions",
  "Extra spicy",
  "Less spicy",
  "Less oil",
  "Extra sauce",
  "Allergy: ",
  "No garlic",
  "Pack carefully",
];

function KitchenNotes({ orderId, initial }: { orderId: string; initial: string | null }) {
  const [value, setValue] = useState(initial ?? "");
  const [saving, setSaving] = useState(false);
  const savedRef = useRef(initial ?? "");
  const dirty = value.trim() !== savedRef.current.trim();

  const save = async () => {
    setSaving(true);
    const next = value.trim() || null;
    let updatedLocally = false;
    try {
      if (typeof window !== "undefined") {
        const localOrders = JSON.parse(localStorage.getItem("ddh_orders") || "[]");
        const idx = localOrders.findIndex((o: any) => o.id === orderId || o.order_number === orderId);
        if (idx >= 0) {
          localOrders[idx].kitchen_notes = next;
          localStorage.setItem("ddh_orders", JSON.stringify(localOrders));
          updatedLocally = true;
        }
      }
    } catch {}

    const isValidUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId);
    if (!isValidUuid || orderId.startsWith("local-")) {
      setSaving(false);
      savedRef.current = next ?? "";
      toast.success("Kitchen note saved");
      return;
    }

    const { error } = await supabase.from("orders").update({ kitchen_notes: next } as any).eq("id", orderId);
    setSaving(false);
    if (error) {
      if (!updatedLocally) return toast.error(error.message);
    }
    savedRef.current = next ?? "";
    toast.success("Kitchen note saved");
  };

  const append = (text: string) => {
    setValue((prev) => {
      const base = prev.trim();
      if (!base) return text;
      if (base.toLowerCase().includes(text.toLowerCase().replace(/: $/, ""))) return prev;
      return `${base}; ${text}`;
    });
  };

  return (
    <div className="mt-3 rounded-md border border-amber-300/60 bg-amber-50/70 p-3 dark:bg-amber-950/30">
      <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-900 dark:text-amber-200">
        <ChefHat className="h-3.5 w-3.5" /> Kitchen notes
      </div>
      <div className="mb-2 flex flex-wrap gap-1.5">
        {KITCHEN_NOTE_TEMPLATES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => append(t)}
            className="rounded-full border border-amber-300/70 bg-white px-2.5 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-100 dark:hover:bg-amber-900/50"
          >
            + {t}
          </button>
        ))}
      </div>
      {savedRef.current && !dirty && (
        <p className="mb-2 whitespace-pre-wrap text-sm font-medium text-amber-900 dark:text-amber-100">
          {savedRef.current}
        </p>
      )}
      <Textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="e.g. extra spicy, no onion, allergy: peanuts…"
        maxLength={500}
        rows={2}
        className="bg-background text-sm"
      />
      {dirty && (
        <div className="mt-2 flex justify-end">
          <Button size="sm" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save note"}
          </Button>
        </div>
      )}
    </div>
  );
}

// Simple beep via WebAudio — no asset needed
// Distinct beep pattern per order type:
//   delivery -> high-pitched fast triple beep (urgent, driver-bound)
//   pickup   -> lower two-tone ding-dong (dine-in / counter pickup)
function playBeep(kind: "delivery" | "pickup" | "generic" = "generic") {
  try {
    const AC = (window.AudioContext || (window as any).webkitAudioContext);
    if (!AC) return;
    const ctx = new AC();
    const now = ctx.currentTime;
    const notes: { t: number; freq: number; dur: number }[] =
      kind === "delivery"
        ? [
            { t: 0, freq: 1046, dur: 0.14 },
            { t: 0.16, freq: 1046, dur: 0.14 },
            { t: 0.32, freq: 1318, dur: 0.2 },
          ]
        : kind === "pickup"
        ? [
            { t: 0, freq: 660, dur: 0.28 },
            { t: 0.32, freq: 494, dur: 0.36 },
          ]
        : [
            { t: 0, freq: 880, dur: 0.16 },
            { t: 0.18, freq: 880, dur: 0.16 },
            { t: 0.36, freq: 880, dur: 0.16 },
          ];
    notes.forEach(({ t, freq, dur }) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(freq, now + t);
      g.gain.setValueAtTime(0.0001, now + t);
      g.gain.exponentialRampToValueAtTime(0.28, now + t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + t + dur);
      o.connect(g).connect(ctx.destination);
      o.start(now + t);
      o.stop(now + t + dur + 0.02);
    });
    setTimeout(() => ctx.close(), 1500);
  } catch {}
}

// Mobile vibration patterns — noticeable when sound is muted.
//   delivery -> urgent long-short-long-short-long
//   pickup   -> gentle double pulse
function vibrate(kind: "delivery" | "pickup" | "generic" = "generic") {
  try {
    if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
    const pattern =
      kind === "delivery"
        ? [300, 120, 120, 120, 300, 120, 300]
        : kind === "pickup"
        ? [180, 140, 180]
        : [200, 100, 200];
    navigator.vibrate(pattern);
  } catch {}
}

const ORDER_TYPE_META: Record<string, { label: string; badge: string; emoji: string }> = {
  delivery: {
    label: "Delivery",
    badge: "bg-orange-500 text-white border-orange-600",
    emoji: "🛵",
  },
  pickup: {
    label: "Dine-in / Pickup",
    badge: "bg-sky-600 text-white border-sky-700",
    emoji: "🍽️",
  },
};


export const Route = createFileRoute("/_authenticated/admin/")({
  component: OrdersDashboard,
});

const STATUS_ORDER: Record<string, string> = {
  received: "preparing",
  preparing: "ready",
  ready: "completed",
};

const STATUS_LABEL: Record<string, string> = {
  received: "Accept order",
  preparing: "Mark ready",
  ready: "Mark completed",
};

const STATUS_COLOR: Record<string, string> = {
  received: "bg-amber-100 text-amber-900",
  preparing: "bg-blue-100 text-blue-900",
  ready: "bg-emerald-100 text-emerald-900",
  completed: "bg-neutral-200 text-neutral-700",
  cancelled: "bg-red-100 text-red-800",
};

function OrdersDashboard() {
  const qc = useQueryClient();
  const { data: orders = [], isLoading } = useQuery(ordersQuery());
  const [filter, setFilter] = useState<string>("active");
  const [soundOn, setSoundOn] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return localStorage.getItem("jmd-sound") !== "off";
  });
  const [flashIds, setFlashIds] = useState<Set<string>>(new Set());
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  useEffect(() => {
    localStorage.setItem("jmd-sound", soundOn ? "on" : "off");
  }, [soundOn]);

  useEffect(() => {
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const channel = supabase
      .channel("admin-orders")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "orders" },
        (payload) => {
          const row: any = payload.new;
          const meta = ORDER_TYPE_META[row.order_type] ?? { label: row.order_type, emoji: "🧾" };
          qc.invalidateQueries({ queryKey: ["orders"] });
          if (soundRef.current) playBeep(row.order_type);
          vibrate(row.order_type);
          toast.success(`${meta.emoji} New ${meta.label} order — ${row.order_number}`, {
            description: `${row.customer_name} • ${row.customer_phone}`,
          });
          if (typeof Notification !== "undefined" && Notification.permission === "granted") {
            try {
              new Notification(`${meta.emoji} New ${meta.label} order`, {
                body: `${row.order_number} — ${row.customer_name}`,
              });
            } catch {}
          }
          setFlashIds((prev) => new Set(prev).add(row.id));
          setTimeout(() => {
            setFlashIds((prev) => {
              const next = new Set(prev);
              next.delete(row.id);
              return next;
            });
          }, 6000);
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "orders" },
        () => qc.invalidateQueries({ queryKey: ["orders"] }),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [qc]);


  const advance = async (id: string, current: string) => {
    const next = STATUS_ORDER[current];
    if (!next) return;
    // Stop further alerts for this order the moment it's accepted / moved on
    setFlashIds((prev) => {
      if (!prev.has(id)) return prev;
      const s = new Set(prev);
      s.delete(id);
      return s;
    });

    let updatedLocally = false;
    try {
      if (typeof window !== "undefined") {
        const localOrders = JSON.parse(localStorage.getItem("ddh_orders") || "[]");
        const idx = localOrders.findIndex((o: any) => o.id === id || o.order_number === id);
        if (idx >= 0) {
          localOrders[idx].status = next;
          localStorage.setItem("ddh_orders", JSON.stringify(localOrders));
          updatedLocally = true;
        }
      }
    } catch {}

    const isValidUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    if (isValidUuid && !id.startsWith("local-")) {
      const { error } = await supabase.from("orders").update({ status: next as any }).eq("id", id);
      if (error && !updatedLocally) return toast.error(error.message);
    }
    qc.invalidateQueries({ queryKey: ["orders"] });

    const orderObj = orders.find((o: any) => o.id === id || o.order_number === id);
    const phone = orderObj?.customer_phone || "";
    const msg = current === "received" ? "Order accepted & confirmed!" : `Marked ${next}`;
    toast.success(msg, {
      description: phone ? `Customer Mobile No: ${phone}` : undefined,
      action: phone
        ? {
            label: "💬 WhatsApp Update",
            onClick: () => {
              const body = `🍽️ JMD Café: Great news! Your Order #${orderObj?.order_number || id} status is now: ${next.toUpperCase()}! Track live food status: ${window.location.origin}/track`;
              window.open(getWhatsAppCustomerUpdateUrl(phone, body), "_blank");
            },
          }
        : undefined,
    });
  };

  const cancel = async (id: string) => {
    if (!confirm("Cancel this order?")) return;

    let updatedLocally = false;
    try {
      if (typeof window !== "undefined") {
        const localOrders = JSON.parse(localStorage.getItem("ddh_orders") || "[]");
        const idx = localOrders.findIndex((o: any) => o.id === id || o.order_number === id);
        if (idx >= 0) {
          localOrders[idx].status = "cancelled";
          localStorage.setItem("ddh_orders", JSON.stringify(localOrders));
          updatedLocally = true;
        }
      }
    } catch {}

    const isValidUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    if (!isValidUuid || id.startsWith("local-")) {
      qc.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Cancelled");
      return;
    }

    const { error } = await supabase.from("orders").update({ status: "cancelled" as any }).eq("id", id);
    if (error) {
      if (!updatedLocally) return toast.error(error.message);
    }
    qc.invalidateQueries({ queryKey: ["orders"] });
    toast.success("Cancelled");
  };

  const updatePaymentStatus = async (id: string, status: "paid" | "not_received") => {
    let updatedLocally = false;
    try {
      if (typeof window !== "undefined") {
        const localOrders = JSON.parse(localStorage.getItem("ddh_orders") || "[]");
        const idx = localOrders.findIndex((o: any) => o.id === id || o.order_number === id);
        if (idx >= 0) {
          localOrders[idx].payment_status = status;
          localStorage.setItem("ddh_orders", JSON.stringify(localOrders));
          updatedLocally = true;
        }
      }
    } catch {}

    const isValidUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    if (!isValidUuid || id.startsWith("local-")) {
      qc.invalidateQueries({ queryKey: ["orders"] });
      toast.success(status === "paid" ? "Payment marked as Received (Yes)" : "Payment marked as Not Received (No)");
      return;
    }

    const { error } = await supabase.from("orders").update({ payment_status: status as any }).eq("id", id);
    if (error) {
      if (!updatedLocally) return toast.error(error.message);
    }
    qc.invalidateQueries({ queryKey: ["orders"] });
    toast.success(status === "paid" ? "Payment marked as Received (Yes)" : "Payment marked as Not Received (No)");
  };

  const filtered = orders.filter((o: any) => {
    if (filter === "active") return !["completed", "cancelled"].includes(o.status);
    if (filter === "all") return true;
    return o.status === filter;
  });

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Orders</h1>
          <p className="text-sm text-muted-foreground">
            Live orders update automatically. {soundOn ? "Sound alerts on." : "Sound alerts off."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSoundOn((v) => !v);
              if (!soundOn) playBeep();
            }}
            title={soundOn ? "Mute new-order sound" : "Enable new-order sound"}
          >
            {soundOn ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
          </Button>
          <Tabs value={filter} onValueChange={setFilter}>
            <TabsList>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="received">New</TabsTrigger>
              <TabsTrigger value="preparing">Preparing</TabsTrigger>
              <TabsTrigger value="ready">Ready</TabsTrigger>
              <TabsTrigger value="completed">Done</TabsTrigger>
              <TabsTrigger value="all">All</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {isLoading ? (
        <p>Loading…</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-12 text-center text-muted-foreground">
          No orders here.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((o: any) => (
            <article
              key={o.id}
              className={`rounded-xl border bg-card p-5 transition-shadow ${
                flashIds.has(o.id)
                  ? "border-primary/60 shadow-lg shadow-primary/20 ring-2 ring-primary/40"
                  : "border-border/60"
              }`}
            >
              {(() => {
                const meta = ORDER_TYPE_META[o.order_type] ?? { label: o.order_type, badge: "bg-muted text-foreground border-border", emoji: "🧾" };
                return (
                  <>
                    <div className={`-mx-5 -mt-5 mb-3 flex items-center justify-between gap-2 rounded-t-xl border-b px-5 py-2 text-sm font-semibold ${meta.badge}`}>
                      <span className="flex items-center gap-2">
                        <span className="text-base">{meta.emoji}</span>
                        {meta.label}
                      </span>
                      <span className="text-xs uppercase tracking-wide opacity-90">{o.payment_method}</span>
                    </div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display text-lg">{o.order_number}</span>
                          <Badge className={STATUS_COLOR[o.status]}>{o.status}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{formatDateTime(o.created_at)}</p>
                      </div>
                      <div className="text-right">
                        <div className="font-display text-lg text-primary">{formatMoney(o.total_cents)}</div>
                      </div>
                    </div>
                  </>
                );
              })()}

              <div className="mt-3 text-sm">
                <div className="font-medium">{o.customer_name}</div>
                <div className="text-muted-foreground">
                  <a href={`tel:${o.customer_phone}`} className="hover:text-primary">{o.customer_phone}</a>
                </div>
                {o.delivery_address && (
                  <div className="mt-1 text-muted-foreground">{o.delivery_address}</div>
                )}
                {o.notes && <div className="mt-1 italic text-muted-foreground">Note: {o.notes}</div>}
              </div>

              <ul className="mt-3 space-y-1 border-t border-border/60 pt-3 text-sm">
                {(o.order_items ?? []).map((it: any) => (
                  <li key={it.id} className="flex justify-between">
                    <span>{it.quantity} × {it.item_name}</span>
                    <span className="text-muted-foreground">{formatMoney(it.unit_price_cents * it.quantity)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/80 bg-muted/40 p-3 dark:bg-muted/20">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Payment Received?</span>
                  {o.payment_status === "paid" ? (
                    <Badge className="bg-emerald-600 text-white hover:bg-emerald-700">✅ Paid (Yes)</Badge>
                  ) : o.payment_status === "not_received" ? (
                    <Badge className="bg-red-600 text-white hover:bg-red-700">❌ Not Received</Badge>
                  ) : (
                    <Badge className="bg-amber-500 text-white hover:bg-amber-600">⏳ Pending</Badge>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant={o.payment_status === "paid" ? "default" : "outline"}
                    className={
                      o.payment_status === "paid"
                        ? "bg-emerald-600 text-white hover:bg-emerald-700"
                        : "border-emerald-600/60 text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/40"
                    }
                    onClick={() => updatePaymentStatus(o.id, "paid")}
                  >
                    ✅ Yes
                  </Button>
                  <Button
                    size="sm"
                    variant={o.payment_status === "not_received" ? "destructive" : "outline"}
                    className={
                      o.payment_status === "not_received"
                        ? ""
                        : "border-red-600/60 text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                    }
                    onClick={() => updatePaymentStatus(o.id, "not_received")}
                  >
                    ❌ No
                  </Button>
                </div>
              </div>

              {!["completed", "cancelled"].includes(o.status) && (
                <KitchenNotes orderId={o.id} initial={o.kitchen_notes ?? null} />
              )}


              <div className="mt-4 flex flex-wrap gap-2">
                {STATUS_ORDER[o.status] && (
                  <Button size="sm" onClick={() => advance(o.id, o.status)}>
                    {STATUS_LABEL[o.status]}
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  className="border-green-600/40 text-green-600 hover:bg-green-600/10 font-medium"
                  onClick={() => {
                    const body = `🍽️ JMD Café: Hello! Your Order #${o.order_number} (${formatMoney(o.total_cents)}) status is: ${o.status.toUpperCase()}. Track live online: ${window.location.origin}/track`;
                    window.open(getWhatsAppCustomerUpdateUrl(o.customer_phone, body), "_blank");
                  }}
                  title={`Send WhatsApp update to ${o.customer_phone}`}
                >
                  💬 WhatsApp Update
                </Button>
                {!["completed", "cancelled"].includes(o.status) && (
                  <Button size="sm" variant="outline" onClick={() => cancel(o.id)}>
                    Cancel
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
