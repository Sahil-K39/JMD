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
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Reservations</h1>
          <p className="text-sm text-muted-foreground">Manage table bookings.</p>
        </div>
        <Tabs value={filter} onValueChange={setFilter}>
          <TabsList>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-12 text-center text-muted-foreground">
          Nothing here.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="p-3">When</th>
                <th className="p-3">Guest</th>
                <th className="p-3">Party</th>
                <th className="p-3">Status</th>
                <th className="p-3">Notes</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r: any) => (
                <tr key={r.id} className="border-t border-border/60">
                  <td className="p-3">{formatDateTime(r.reservation_at)}</td>
                  <td className="p-3">
                    <div className="font-medium">{r.customer_name}</div>
                    <div className="text-xs text-muted-foreground">{r.customer_phone}</div>
                  </td>
                  <td className="p-3">{r.party_size}</td>
                  <td className="p-3"><Badge variant="outline">{r.status}</Badge></td>
                  <td className="p-3 max-w-[240px] text-muted-foreground">{r.notes}</td>
                  <td className="p-3">
                    <select
                      value={r.status}
                      onChange={(e) => setStatus(r.id, e.target.value)}
                      className="rounded-md border border-input bg-background px-2 py-1 text-xs"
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
