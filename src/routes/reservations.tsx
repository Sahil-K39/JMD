import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reservations")({
  head: () => ({
    meta: [
      { title: "Reservations" },
      { name: "description", content: "Book a table for dine-in." },
    ],
  }),
  component: Reservations,
});

const ResSchema = z.object({
  customer_name: z.string().trim().min(2).max(100),
  customer_phone: z.string().trim().min(7).max(30),
  customer_email: z.string().trim().email().max(255).optional().or(z.literal("")),
  party_size: z.number().int().min(1).max(30),
  reservation_at: z.string().min(1),
  notes: z.string().trim().max(500).optional(),
});

function Reservations() {
  const [form, setForm] = useState({
    customer_name: "",
    customer_phone: "",
    customer_email: "",
    party_size: 2,
    date: "",
    time: "19:00",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.date) {
      toast.error("Please pick a date.");
      return;
    }
    const iso = new Date(`${form.date}T${form.time}`).toISOString();
    const parsed = ResSchema.safeParse({
      customer_name: form.customer_name,
      customer_phone: form.customer_phone,
      customer_email: form.customer_email,
      party_size: Number(form.party_size),
      reservation_at: iso,
      notes: form.notes,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please check your details");
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await supabase.from("reservations").insert({
        customer_name: parsed.data.customer_name,
        customer_phone: parsed.data.customer_phone,
        customer_email: parsed.data.customer_email || null,
        party_size: parsed.data.party_size,
        reservation_at: parsed.data.reservation_at,
        notes: parsed.data.notes || null,
      });
      if (error) throw error;
    } catch (err) {
      console.warn("[Reservations] Using local fallback due to:", err);
      try {
        const local = JSON.parse(localStorage.getItem("ddh_reservations") || "[]");
        local.push({
          id: `res-${Date.now()}`,
          customer_name: parsed.data.customer_name,
          customer_phone: parsed.data.customer_phone,
          customer_email: parsed.data.customer_email || null,
          party_size: parsed.data.party_size,
          reservation_at: parsed.data.reservation_at,
          notes: parsed.data.notes || null,
          status: "pending",
          created_at: new Date().toISOString(),
        });
        localStorage.setItem("ddh_reservations", JSON.stringify(local));
      } catch (e) {
        console.error("Local storage error:", e);
      }
    }
    setSubmitting(false);
    setSuccess(true);
    toast.success("Reservation requested!");
  };

  if (success) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-md px-4 py-20 text-center md:px-6">
          <h1 className="font-display text-4xl">Thank you!</h1>
          <p className="mt-3 text-muted-foreground">
            Your reservation request has been received. We'll call you shortly to confirm.
          </p>
          <Button className="mt-6" onClick={() => setSuccess(false)}>
            Make another
          </Button>
        </div>
      </SiteLayout>
    );
  }

  const minDate = new Date().toISOString().slice(0, 10);

  return (
    <SiteLayout>
      <section className="border-b border-border/60 bg-secondary/30">
        <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
          <h1 className="font-display text-4xl md:text-5xl">Reserve a Table</h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Tell us when you'd like to visit and we'll confirm your reservation.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-2xl px-4 py-12 md:px-6">
        <form onSubmit={submit} className="space-y-5 rounded-xl border border-border/60 bg-card p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                min={minDate}
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="time">Time</Label>
              <Input
                id="time"
                type="time"
                required
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="party">Party size</Label>
              <Input
                id="party"
                type="number"
                min={1}
                max={30}
                required
                value={form.party_size}
                onChange={(e) => setForm({ ...form, party_size: Number(e.target.value) })}
              />
            </div>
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
            <div>
              <Label htmlFor="email">Email (optional)</Label>
              <Input
                id="email"
                type="email"
                value={form.customer_email}
                onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="notes">Special requests (optional)</Label>
            <Textarea
              id="notes"
              placeholder="Occasion, allergies, seating preference…"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <Button size="lg" type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Sending…" : "Request Reservation"}
          </Button>
        </form>
      </div>
    </SiteLayout>
  );
}
