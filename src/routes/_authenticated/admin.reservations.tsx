import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { reservationsQuery } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";
import { formatDateTime } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/admin/reservations")({
  component: ReservationsAdmin,
});

const STATUS = ["pending", "confirmed", "seated", "completed", "cancelled", "no_show"] as const;

function ReservationsAdmin() {
  const qc = useQueryClient();
  const { data: rows = [] } = useQuery(reservationsQuery());
  const [filter, setFilter] = useState<string>("upcoming");

  useEffect(() => {
    const ch = supabase
      .channel("admin-reservations")
      .on("postgres_changes", { event: "*", schema: "public", table: "reservations" }, () =>
        qc.invalidateQueries({ queryKey: ["reservations"] }),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [qc]);

  const setStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("reservations").update({ status: status as any }).eq("id", id);
    if (error) toast.error(error.message);
    else toast.success("Updated");
  };

  const now = Date.now();
  const filtered = rows.filter((r: any) => {
    if (filter === "upcoming") return new Date(r.reservation_at).getTime() >= now - 3600_000 && !["cancelled", "completed", "no_show"].includes(r.status);
    if (filter === "all") return true;
    return r.status === filter;
  });

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-outline-variant pb-6">
        <div>
          <h1 className="font-display-md text-4xl font-bold text-primary tracking-tight">Reservations</h1>
          <p className="text-base text-on-surface-variant mt-1">Manage table bookings and guests.</p>
        </div>
        <Tabs value={filter} onValueChange={setFilter}>
          <TabsList className="bg-surface-container-low rounded-xl p-1">
            <TabsTrigger value="upcoming" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-on-primary">Upcoming</TabsTrigger>
            <TabsTrigger value="pending" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-on-primary">Pending</TabsTrigger>
            <TabsTrigger value="confirmed" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-on-primary">Confirmed</TabsTrigger>
            <TabsTrigger value="completed" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-on-primary">Completed</TabsTrigger>
            <TabsTrigger value="all" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-on-primary">All</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-outline-variant p-16 text-center text-on-surface-variant text-lg glass-card">
          No reservations match this filter.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-outline-variant glass-card shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-surface-container-low text-left border-b border-outline-variant">
              <tr>
                <th className="p-4 font-semibold text-on-surface">When</th>
                <th className="p-4 font-semibold text-on-surface">Guest</th>
                <th className="p-4 font-semibold text-on-surface">Party</th>
                <th className="p-4 font-semibold text-on-surface">Status</th>
                <th className="p-4 font-semibold text-on-surface">Notes</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r: any) => (
                <tr key={r.id} className="border-b border-outline-variant/40 last:border-0 hover:bg-surface-container/30 transition-colors">
                  <td className="p-4 whitespace-nowrap font-medium text-on-surface">{formatDateTime(r.reservation_at)}</td>
                  <td className="p-4">
                    <div className="font-bold text-on-surface">{r.customer_name}</div>
                    <div className="text-xs text-on-surface-variant">{r.customer_phone}</div>
                  </td>
                  <td className="p-4 font-medium text-secondary">{r.party_size} guests</td>
                  <td className="p-4"><Badge variant="outline" className="border-primary/30 text-primary bg-primary/5">{r.status}</Badge></td>
                  <td className="p-4 max-w-[240px] text-on-surface-variant">{r.notes}</td>
                  <td className="p-4">
                    <select
                      value={r.status}
                      onChange={(e) => setStatus(r.id, e.target.value)}
                      className="rounded-lg border border-outline-variant bg-surface-bright px-3 py-1.5 text-xs text-on-surface font-medium focus-visible:ring-1 focus-visible:ring-primary outline-none"
                    >
                      {STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
