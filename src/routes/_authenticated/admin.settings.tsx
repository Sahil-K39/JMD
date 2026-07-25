import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { settingsQuery } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  component: SettingsAdmin,
});

function SettingsAdmin() {
  const qc = useQueryClient();
  const { data } = useQuery(settingsQuery());
  const [form, setForm] = useState<any>(null);

  useEffect(() => {
    if (data && !form) setForm(data);
  }, [data]);

  if (!form) return <p>Loading…</p>;

  const save = async () => {
    const { id, created_at, updated_at, ...payload } = form;
    const { error } = await supabase.from("restaurant_settings").update(payload).eq("id", 1);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    qc.invalidateQueries({ queryKey: ["restaurant_settings"] });
  };

  const update = (k: string, v: any) => setForm({ ...form, [k]: v });

  return (
    <div className="max-w-[1000px] fade-up-reveal visible">
      <div className="mb-8 border-b border-outline-variant pb-6">
        <h1 className="font-display-md text-4xl font-bold text-primary tracking-tight">Restaurant Settings</h1>
        <p className="text-base text-on-surface-variant mt-1">General configurations shown across the customer site.</p>
      </div>

      <div className="mt-8 space-y-8 rounded-3xl border border-outline-variant glass-card p-8 md:p-10 shadow-lg">
        <div className="space-y-2">
          <Label className="text-on-surface font-semibold ml-1">Restaurant name</Label>
          <Input className="bg-surface-bright border-outline-variant focus-visible:ring-primary rounded-xl h-12 px-4 shadow-sm" value={form.name || ""} onChange={(e) => update("name", e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label className="text-on-surface font-semibold ml-1">Tagline</Label>
          <Input className="bg-surface-bright border-outline-variant focus-visible:ring-primary rounded-xl h-12 px-4 shadow-sm" value={form.tagline || ""} onChange={(e) => update("tagline", e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label className="text-on-surface font-semibold ml-1">About</Label>
          <Textarea className="bg-surface-bright border-outline-variant focus-visible:ring-primary rounded-xl p-4 shadow-sm min-h-[120px]" rows={5} value={form.about || ""} onChange={(e) => update("about", e.target.value)} />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <Label className="text-on-surface font-semibold ml-1">Phone</Label>
            <Input className="bg-surface-bright border-outline-variant focus-visible:ring-primary rounded-xl h-12 px-4 shadow-sm" value={form.phone || ""} onChange={(e) => update("phone", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label className="text-on-surface font-semibold ml-1">Email</Label>
            <Input className="bg-surface-bright border-outline-variant focus-visible:ring-primary rounded-xl h-12 px-4 shadow-sm" type="email" value={form.email || ""} onChange={(e) => update("email", e.target.value)} />
          </div>
        </div>
        <div className="space-y-2">
          <Label className="text-on-surface font-semibold ml-1">Address</Label>
          <Textarea className="bg-surface-bright border-outline-variant focus-visible:ring-primary rounded-xl p-4 shadow-sm" rows={2} value={form.address || ""} onChange={(e) => update("address", e.target.value)} />
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          <div className="space-y-2">
            <Label className="text-on-surface font-semibold ml-1">Currency</Label>
            <Input className="bg-surface-bright border-outline-variant focus-visible:ring-primary rounded-xl h-12 px-4 shadow-sm" value={form.currency || "USD"} onChange={(e) => update("currency", e.target.value.toUpperCase())} />
          </div>
          <div className="space-y-2">
            <Label className="text-on-surface font-semibold ml-1">Delivery fee (cents)</Label>
            <Input className="bg-surface-bright border-outline-variant focus-visible:ring-primary rounded-xl h-12 px-4 shadow-sm" type="number" value={form.delivery_fee_cents ?? 0}
              onChange={(e) => update("delivery_fee_cents", parseInt(e.target.value || "0"))} />
          </div>
          <div className="space-y-2">
            <Label className="text-on-surface font-semibold ml-1">Min order (cents)</Label>
            <Input className="bg-surface-bright border-outline-variant focus-visible:ring-primary rounded-xl h-12 px-4 shadow-sm" type="number" value={form.min_order_cents ?? 0}
              onChange={(e) => update("min_order_cents", parseInt(e.target.value || "0"))} />
          </div>
        </div>

        <div className="flex flex-wrap gap-8 py-4 border-y border-outline-variant/50">
          <label className="flex items-center gap-3 text-sm font-semibold text-on-surface">
            <Switch checked={!!form.accepts_delivery} onCheckedChange={(v) => update("accepts_delivery", v)} />
            Accepts delivery
          </label>
          <label className="flex items-center gap-3 text-sm font-semibold text-on-surface">
            <Switch checked={!!form.accepts_pickup} onCheckedChange={(v) => update("accepts_pickup", v)} />
            Accepts pickup
          </label>
          <label className="flex items-center gap-3 text-sm font-semibold text-on-surface">
            <Switch checked={!!form.accepts_reservations} onCheckedChange={(v) => update("accepts_reservations", v)} />
            Accepts reservations
          </label>
        </div>

        <div className="space-y-2">
          <Label className="text-on-surface font-semibold ml-1">Hours (JSON)</Label>
          <Textarea
            rows={6}
            className="bg-surface-bright font-mono border-outline-variant focus-visible:ring-primary rounded-xl p-4 shadow-sm"
            value={JSON.stringify(form.hours ?? {}, null, 2)}
            onChange={(e) => {
              try {
                update("hours", JSON.parse(e.target.value));
              } catch {
                /* ignore parse until valid */
              }
            }}
          />
          <p className="mt-1 text-xs text-on-surface-variant font-medium ml-1">
            e.g. {"{"} "mon": "11:00–22:00", "tue": "11:00–22:00" {"}"}
          </p>
        </div>

        <div className="pt-6">
          <Button size="lg" className="rounded-full px-10 font-bold shadow-md hover:-translate-y-1 hover:shadow-lg transition-all" onClick={save}>Save Settings</Button>
        </div>
      </div>
    </div>
  );
}
