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
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-60 border-r border-border/60 bg-sidebar md:flex md:flex-col">
        <div className="p-6">
          <Link to="/" className="font-display text-lg font-semibold text-primary">
            Admin
          </Link>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3">
          {NAV.map((n) => {
            const Icon = n.icon;
            return (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: (n as any).exact }}
                activeProps={{ className: "bg-primary text-primary-foreground" }}
                className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
              >
                <Icon className="h-4 w-4" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3">
          <Button variant="ghost" className="w-full justify-start" onClick={signOut}>
            <LogOut className="mr-2 h-4 w-4" /> Sign out
          </Button>
        </div>
      </aside>

      <div className="flex-1">
        <header className="flex items-center justify-between border-b border-border/60 bg-card px-4 py-3 md:hidden">
          <Link to="/" className="font-display text-lg font-semibold text-primary">Admin</Link>
          <Button variant="ghost" size="sm" onClick={signOut}>Sign out</Button>
        </header>
        <div className="flex gap-1 overflow-x-auto border-b border-border/60 bg-card px-2 md:hidden">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: (n as any).exact }}
              activeProps={{ className: "border-primary text-primary" }}
              className="border-b-2 border-transparent px-3 py-2 text-sm font-medium"
            >
              {n.label}
            </Link>
          ))}
        </div>
        <div className="p-4 md:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
