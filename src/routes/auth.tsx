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
    // Try to claim first admin (no-op if one already exists)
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

  const signUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin + "/auth" },
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    // With auto-confirm on, we should be signed in immediately
    await afterAuth();
  };

  const quickDemoLogin = async () => {
    setBusy(true);
    setEmail("admin@jmdcafe.com");
    setPassword("Admin@12345");
    const demoEmail = "admin@jmdcafe.com";
    const demoPassword = "Admin@12345";

    let { error } = await supabase.auth.signInWithPassword({
      email: demoEmail,
      password: demoPassword,
    });
    if (error) {
      const res = await supabase.auth.signUp({
        email: demoEmail,
        password: demoPassword,
        options: { emailRedirectTo: window.location.origin + "/auth" },
      });
      if (res.error && !res.error.message.toLowerCase().includes("already")) {
        toast.error(res.error.message);
        setBusy(false);
        return;
      }
    }
    setBusy(false);
    await afterAuth();
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-md px-4 py-16 md:px-6">
        <h1 className="font-display text-3xl">Staff Login</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          For restaurant staff and admins only.{" "}
          <Link to="/" className="text-primary hover:underline">
            Back to site
          </Link>
        </p>

        <div className="mt-6 rounded-xl border border-primary/40 bg-primary/10 p-4 text-center shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">Looking to track your food or login as a customer?</p>
          <Button asChild size="sm" className="mt-2.5 w-full font-bold shadow">
            <Link to="/track">🍽️ Open Customer Login & Food Tracking</Link>
          </Button>
        </div>

        <div className="mt-6 rounded-xl border-2 border-primary/20 bg-primary/5 p-4 dark:bg-primary/10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Standard Staff / Admin Credentials
            </span>
          </div>
          <div className="mt-2.5 space-y-1 text-xs font-mono text-foreground">
            <div><strong>Email:</strong> admin@jmdcafe.com</div>
            <div><strong>Password:</strong> Admin@12345</div>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={quickDemoLogin}
            disabled={busy}
            className="mt-3.5 w-full font-semibold"
          >
            {busy ? "Signing in..." : "⚡ 1-Click Login as Admin"}
          </Button>
        </div>

        <Tabs defaultValue="signin" className="mt-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signin">Sign in</TabsTrigger>
            <TabsTrigger value="signup">Create account</TabsTrigger>
          </TabsList>

          <TabsContent value="signin">
            <form onSubmit={signIn} className="mt-4 space-y-4 rounded-xl border border-border/60 bg-card p-6">
              <div>
                <Label htmlFor="e1">Email</Label>
                <Input id="e1" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="p1">Password</Label>
                <Input id="p1" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <Button className="w-full" disabled={busy}>{busy ? "…" : "Sign in"}</Button>
            </form>
          </TabsContent>

          <TabsContent value="signup">
            <form onSubmit={signUp} className="mt-4 space-y-4 rounded-xl border border-border/60 bg-card p-6">
              <div>
                <Label htmlFor="e2">Email</Label>
                <Input id="e2" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="p2">Password</Label>
                <Input id="p2" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <p className="text-xs text-muted-foreground">
                The first account created becomes the restaurant admin automatically. Additional staff must be granted access by an admin.
              </p>
              <Button className="w-full" disabled={busy}>{busy ? "…" : "Create account"}</Button>
            </form>
          </TabsContent>
        </Tabs>
      </div>
    </SiteLayout>
  );
}
