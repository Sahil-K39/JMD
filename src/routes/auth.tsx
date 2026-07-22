import { createFileRoute, useNavigate, useSearch, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";

const searchSchema = z.object({ redirect: z.string().optional() });

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [{ title: "Staff Login" }, { name: "robots", content: "noindex" }],
  }),
  validateSearch: searchSchema,
  component: AuthPage,
});

function AuthPage() {
  const search = useSearch({ from: "/auth" });
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const afterAuth = async () => {
    await supabase.rpc("claim_first_admin");
    toast.success("Signed in");
    nav({ to: (search.redirect as any) || "/admin" });
  };

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) return toast.error(error.message);
    await afterAuth();
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-md px-4 py-16 md:px-6">
        <h1 className="font-display text-3xl">Staff & Admin Login</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Restricted access for authorized restaurant staff and management only.{" "}
          <Link to="/" className="text-primary hover:underline">
            Back to site
          </Link>
        </p>

        <div className="mt-6 rounded-xl border border-primary/40 bg-primary/10 p-4 text-center shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">Looking to track your food or login as a customer?</p>
          <Button asChild size="sm" className="mt-2.5 w-full font-bold shadow">
            <Link to="/track">🍽️ Open Customer Portal & Food Tracking</Link>
          </Button>
        </div>

        <form onSubmit={signIn} className="mt-6 space-y-4 rounded-xl border border-border/60 bg-card p-6 shadow-md">
          <div className="space-y-1.5">
            <Label htmlFor="e1">Email Address</Label>
            <Input
              id="e1"
              type="email"
              required
              placeholder="e.g. admin@jmdcafe.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p1">Secure Password</Label>
            <Input
              id="p1"
              type="password"
              required
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full font-bold shadow-sm" disabled={busy}>
            {busy ? "Authenticating..." : "🔒 Secure Sign In"}
          </Button>
        </form>
      </div>
    </SiteLayout>
  );
}
