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
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl">Restaurant settings</h1>
      <p className="text-sm text-muted-foreground">Shown across the customer site.</p>

      <div className="mt-6 space-y-6 rounded-xl border border-border/60 bg-card p-6">
        <div>
          <Label>Restaurant name</Label>
          <Input value={form.name || ""} onChange={(e) => update("name", e.target.value)} />
        </div>
        <div>
          <Label>Tagline</Label>
          <Input value={form.tagline || ""} onChange={(e) => update("tagline", e.target.value)} />
        </div>
        <div>
          <Label>About</Label>
          <Textarea rows={5} value={form.about || ""} onChange={(e) => update("about", e.target.value)} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Phone</Label>
            <Input value={form.phone || ""} onChange={(e) => update("phone", e.target.value)} />
          </div>
          <div>
            <Label>Email</Label>
            <Input type="email" value={form.email || ""} onChange={(e) => update("email", e.target.value)} />
          </div>
        </div>
        <div>
          <Label>Address</Label>
          <Textarea rows={2} value={form.address || ""} onChange={(e) => update("address", e.target.value)} />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label>Currency</Label>
            <Input value={form.currency || "USD"} onChange={(e) => update("currency", e.target.value.toUpperCase())} />
          </div>
          <div>
            <Label>Delivery fee (cents)</Label>
            <Input type="number" value={form.delivery_fee_cents ?? 0}
              onChange={(e) => update("delivery_fee_cents", parseInt(e.target.value || "0"))} />
          </div>
          <div>
            <Label>Min order (cents)</Label>
            <Input type="number" value={form.min_order_cents ?? 0}
              onChange={(e) => update("min_order_cents", parseInt(e.target.value || "0"))} />
          </div>
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={!!form.accepts_delivery} onCheckedChange={(v) => update("accepts_delivery", v)} />
            Accepts delivery
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={!!form.accepts_pickup} onCheckedChange={(v) => update("accepts_pickup", v)} />
            Accepts pickup
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={!!form.accepts_reservations} onCheckedChange={(v) => update("accepts_reservations", v)} />
            Accepts reservations
          </label>
        </div>

        <div>
          <Label>Hours (JSON)</Label>
          <Textarea
            rows={6}
            value={JSON.stringify(form.hours ?? {}, null, 2)}
            onChange={(e) => {
              try {
                update("hours", JSON.parse(e.target.value));
              } catch {
                /* ignore parse until valid */
              }
            }}
          />
          <p className="mt-1 text-xs text-muted-foreground">
            e.g. {"{"} "mon": "11:00–22:00", "tue": "11:00–22:00" {"}"}
          </p>
        </div>

        <Button onClick={save}>Save settings</Button>
      </div>
    </div>
  );
}
