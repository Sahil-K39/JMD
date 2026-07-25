import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LayoutDashboard, UtensilsCrossed, CalendarDays, Settings, LogOut, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { userRolesQuery } from "@/lib/queries";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "Orders", icon: LayoutDashboard, exact: true },
  { to: "/admin/menu", label: "Menu", icon: UtensilsCrossed },
  { to: "/admin/reservations", label: "Reservations", icon: CalendarDays },
  { to: "/admin/settings", label: "Settings", icon: Settings },
] as const;

function AdminLayout() {
  const [userId, setUserId] = useState<string | null>(null);
  const navigate = useNavigate();
  const qc = useQueryClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null));
  }, []);

  const { data: roles = [], isLoading } = useQuery(userRolesQuery(userId));
  const isStaff = roles.includes("admin") || roles.includes("staff");

  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    toast.success("Signed out");
    navigate({ to: "/auth", replace: true });
  };

  if (userId && !isLoading && !isStaff) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
        <h1 className="mt-4 font-display text-3xl">Access denied</h1>
        <p className="mt-2 text-muted-foreground">
          Your account isn't a staff member. Ask an admin to grant you access.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Button asChild variant="outline"><Link to="/">Home</Link></Button>
          <Button onClick={signOut}>Sign out</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-surface-container">
      <aside className="hidden w-64 border-r border-outline-variant bg-surface md:flex md:flex-col shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10">
        <div className="p-6 border-b border-outline-variant/50">
          <Link to="/" className="font-display text-2xl font-bold text-primary flex items-center gap-2">
            <LayoutDashboard className="h-6 w-6" /> Admin
          </Link>
        </div>
        <nav className="flex flex-1 flex-col gap-2 p-4">
          {NAV.map((n) => {
            const Icon = n.icon;
            return (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: (n as any).exact }}
                activeProps={{ className: "bg-primary-container/40 text-primary font-bold shadow-sm" }}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-all"
              >
                <Icon className="h-5 w-5" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-outline-variant/50">
          <Button variant="ghost" className="w-full justify-start text-on-surface-variant hover:text-error hover:bg-error-container/20 rounded-xl py-6" onClick={signOut}>
            <LogOut className="mr-3 h-5 w-5" /> Sign out
          </Button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="flex items-center justify-between border-b border-outline-variant bg-surface px-6 py-4 md:hidden shadow-sm z-10">
          <Link to="/" className="font-display text-xl font-bold text-primary flex items-center gap-2">
            <LayoutDashboard className="h-5 w-5" /> Admin
          </Link>
          <Button variant="ghost" size="sm" onClick={signOut} className="text-on-surface-variant">Sign out</Button>
        </header>
        <div className="flex gap-2 overflow-x-auto border-b border-outline-variant bg-surface px-4 py-2 md:hidden shadow-sm z-10 scrollbar-hide">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: (n as any).exact }}
              activeProps={{ className: "bg-primary-container/40 text-primary font-bold shadow-sm" }}
              className="rounded-full px-4 py-2 text-sm font-medium text-on-surface-variant whitespace-nowrap transition-all"
            >
              {n.label}
            </Link>
          ))}
        </div>
        <div className="p-6 md:p-10 overflow-y-auto flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
