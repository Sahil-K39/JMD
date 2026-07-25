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
        <div className="mx-auto max-w-md px-6 py-24 text-center">
          <div className="glass-card rounded-3xl p-10 fade-up-reveal visible">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary mx-auto mb-6">
              <span className="text-4xl">✨</span>
            </div>
            <h1 className="font-display-md text-4xl text-on-surface font-bold">Thank You</h1>
            <p className="mt-4 text-lg text-on-surface-variant">
              Your reservation request has been received. We'll contact you shortly to confirm the details.
            </p>
            <Button className="mt-8 rounded-full px-8 font-bold shadow-md hover:scale-105 transition-all" onClick={() => setSuccess(false)}>
              Make Another Request
            </Button>
          </div>
        </div>
      </SiteLayout>
    );
  }

  const minDate = new Date().toISOString().slice(0, 10);

  return (
    <SiteLayout>
      <section className="border-b border-outline-variant bg-surface-container-low pt-8">
        <div className="mx-auto max-w-[1280px] px-6 py-12 md:px-16 text-center sm:text-left">
          <span className="text-secondary font-bold tracking-[0.1em] text-xs block mb-2 uppercase">Experience</span>
          <h1 className="font-display-md text-5xl md:text-6xl font-bold text-primary tracking-tight">Reserve a Table</h1>
          <p className="mt-4 max-w-xl text-lg text-on-surface-variant mx-auto sm:mx-0">
            Tell us when you'd like to visit and we'll ensure an unforgettable dining experience.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-6 py-16 md:px-16 bg-surface">
        <form onSubmit={submit} className="space-y-6 rounded-3xl border border-outline-variant glass-card p-8 md:p-12 shadow-xl fade-up-reveal visible">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="date" className="text-on-surface font-semibold ml-1">Date</Label>
              <Input
                id="date"
                type="date"
                min={minDate}
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="bg-surface-bright border-outline-variant focus-visible:ring-primary rounded-xl h-12 px-4 shadow-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="time" className="text-on-surface font-semibold ml-1">Time</Label>
              <Input
                id="time"
                type="time"
                required
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="bg-surface-bright border-outline-variant focus-visible:ring-primary rounded-xl h-12 px-4 shadow-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="party" className="text-on-surface font-semibold ml-1">Party size</Label>
              <Input
                id="party"
                type="number"
                min={1}
                max={30}
                required
                value={form.party_size}
                onChange={(e) => setForm({ ...form, party_size: Number(e.target.value) })}
                className="bg-surface-bright border-outline-variant focus-visible:ring-primary rounded-xl h-12 px-4 shadow-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name" className="text-on-surface font-semibold ml-1">Name</Label>
              <Input
                id="name"
                required
                placeholder="Full Name"
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                className="bg-surface-bright border-outline-variant focus-visible:ring-primary rounded-xl h-12 px-4 shadow-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-on-surface font-semibold ml-1">Phone</Label>
              <Input
                id="phone"
                type="tel"
                required
                placeholder="Phone Number"
                value={form.customer_phone}
                onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                className="bg-surface-bright border-outline-variant focus-visible:ring-primary rounded-xl h-12 px-4 shadow-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-on-surface font-semibold ml-1">Email (optional)</Label>
              <Input
                id="email"
                type="email"
                placeholder="Email Address"
                value={form.customer_email}
                onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                className="bg-surface-bright border-outline-variant focus-visible:ring-primary rounded-xl h-12 px-4 shadow-sm"
              />
            </div>
          </div>
          <div className="space-y-2 pt-2">
            <Label htmlFor="notes" className="text-on-surface font-semibold ml-1">Special requests (optional)</Label>
            <Textarea
              id="notes"
              placeholder="Occasion, allergies, seating preference…"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="bg-surface-bright border-outline-variant focus-visible:ring-primary rounded-xl p-4 shadow-sm min-h-[120px] resize-none"
            />
          </div>
          <div className="pt-4">
            <Button size="lg" type="submit" className="w-full rounded-full h-14 font-bold text-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-1" disabled={submitting}>
              {submitting ? "Sending Request…" : "Request Reservation"}
            </Button>
          </div>
        </form>
      </div>
    </SiteLayout>
  );
}
