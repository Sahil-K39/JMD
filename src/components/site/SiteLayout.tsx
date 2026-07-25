import { Link } from "@tanstack/react-router";
import { ShoppingBag, Menu as MenuIcon, X, MessageCircle, User } from "lucide-react";
import { type ReactNode, useState, useEffect } from "react";
import { useCart } from "@/lib/cart";
import { useSuspenseQuery } from "@tanstack/react-query";
import { settingsQuery } from "@/lib/queries";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { CartDrawer } from "./CartDrawer";
import { getWhatsAppDirectChatUrl } from "@/lib/whatsapp";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/menu", label: "Menu" },
  { to: "/reservations", label: "Reservations" },
  { to: "/track", label: "My Orders" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteLayout({ children }: { children: ReactNode }) {
  const { data: settings } = useSuspenseQuery(settingsQuery());
  const { totalItems } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [customerProfile, setCustomerProfile] = useState<{ name?: string; email?: string; phone?: string } | null>(null);

  useEffect(() => {
    const checkProfile = () => {
      try {
        if (typeof window !== "undefined") {
          const raw = localStorage.getItem("ddh_customer_profile");
          if (raw) setCustomerProfile(JSON.parse(raw));
          else setCustomerProfile(null);
        }
      } catch {}
    };
    checkProfile();
    window.addEventListener("ddh_profile_changed", checkProfile);
    window.addEventListener("storage", checkProfile);
    return () => {
      window.removeEventListener("ddh_profile_changed", checkProfile);
      window.removeEventListener("storage", checkProfile);
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-50 flex h-20 w-full items-center justify-between border-b border-primary/20 bg-white/80 px-4 shadow-sm backdrop-blur-[25px] transition-all md:px-16 dark:bg-black/80">
        <div className="flex items-center gap-2">
          <Link to="/" className="group flex items-center gap-2.5 font-display-md text-2xl font-bold tracking-normal text-primary transition-transform hover:scale-105">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-amber-600 text-lg text-primary-foreground shadow-md">
              🍽️
            </span>
            <span className="bg-gradient-to-r from-primary to-amber-700 bg-clip-text text-transparent dark:to-amber-400">
              {settings?.name ?? "JMD Café"}
            </span>
          </Link>
        </div>

          <nav className="hidden items-center gap-8 md:flex">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="font-body-md relative py-1 text-on-surface-variant transition-colors duration-300 hover:text-primary"
                activeProps={{ className: "font-bold text-primary border-b-2 border-primary pb-1" }}
                activeOptions={{ exact: n.to === "/" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/track"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary transition-all hover:bg-primary hover:text-primary-foreground shadow-sm"
            >
              <User className="h-4 w-4" />
              {customerProfile?.name || customerProfile?.email?.split("@")[0] ? `👤 ${(customerProfile.name || customerProfile.email?.split("@")[0] || "").slice(0, 14)}` : "Login / Portal"}
            </Link>
            <Button
              variant="outline"
              size="icon"
              className="magnetic-btn relative h-10 w-10 rounded-full border-2 border-primary/20 bg-background/80 shadow-sm transition-all hover:border-primary hover:bg-primary/5 active:scale-95"
              onClick={() => setCartOpen(true)}
              aria-label="Open cart"
            >
              <ShoppingBag className="h-5 w-5 text-primary" />
              {totalItems > 0 && (
                <Badge className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 animate-pulse items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground shadow">
                  {totalItems}
                </Badge>
              )}
            </Button>
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden rounded-full" aria-label="Menu">
                  {mobileOpen ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <SheetHeader>
                  <SheetTitle className="font-bangela text-2xl font-bold tracking-normal text-primary">{settings?.name ?? "JMD Café"}</SheetTitle>
                </SheetHeader>
                <nav className="mt-6 flex flex-col gap-1.5">
                  <Link
                    to="/track"
                    onClick={() => setMobileOpen(false)}
                    className="mb-2 flex items-center justify-between rounded-xl border-2 border-primary/30 bg-primary/10 px-4 py-3 font-bold text-primary shadow-sm transition hover:bg-primary hover:text-primary-foreground"
                  >
                    <span className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      {customerProfile?.name || customerProfile?.email?.split("@")[0] ? `👤 ${customerProfile.name || customerProfile.email?.split("@")[0]}` : "Customer Login / Portal"}
                    </span>
                    <span className="text-xs font-semibold uppercase opacity-80">Track Food ➔</span>
                  </Link>
                  {NAV.map((n) => (
                    <Link
                      key={n.to}
                      to={n.to}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3.5 py-2.5 text-base font-medium transition-colors hover:bg-primary/10 hover:text-primary"
                      activeProps={{ className: "bg-primary/15 font-bold text-primary" }}
                      activeOptions={{ exact: n.to === "/" }}
                    >
                      {n.label}
                    </Link>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="relative w-full border-t border-outline-variant bg-surface-container-highest dark:bg-surface-container-lowest">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-12 px-4 py-16 md:flex-row md:items-center md:px-16">
          <div className="max-w-sm">
            <div className="mb-4 flex items-center gap-2 font-display-md text-3xl font-bold tracking-normal text-primary">
              <span>🍽️</span> {settings?.name ?? "JMD Cafe"}
            </div>
            {settings?.tagline && (
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{settings.tagline}</p>
            )}
            <div className="mt-4 flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-700 dark:text-green-400">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                Live Kitchen · Open Now
              </span>
            </div>
          </div>
          <div className="space-y-2 text-sm text-muted-foreground">
            <h4 className="font-display font-semibold text-foreground">Contact & Location</h4>
            {settings?.address && <div className="flex items-start gap-2">📍 <span>{settings.address}</span></div>}
            {settings?.phone && <div className="flex items-center gap-2">📞 <a href={`tel:${settings.phone}`} className="hover:underline">{settings.phone}</a></div>}
            {settings?.email && <div className="flex items-center gap-2">✉️ <a href={`mailto:${settings.email}`} className="hover:underline">{settings.email}</a></div>}
          </div>
          <div className="flex flex-col gap-2.5 md:items-end">
            <h4 className="font-display font-semibold text-foreground">Quick Links</h4>
            <Link to="/menu" className="text-sm font-medium text-muted-foreground transition hover:text-primary">Order Online</Link>
            <Link to="/reservations" className="text-sm font-medium text-muted-foreground transition hover:text-primary">Reserve a Table</Link>
            <Link to="/track" className="text-sm font-medium text-muted-foreground transition hover:text-primary">Track Your Order</Link>
          </div>
        </div>
        <div className="border-t border-border/60 py-5 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} {settings?.name ?? "JMD Café"}. Crafted for unforgettable dining experiences. All rights reserved.
        </div>
      </footer>

      {/* Floating WhatsApp Quick Order Button */}
      <a
        href={getWhatsAppDirectChatUrl("Hi JMD Café! I would like to order food / check your menu via WhatsApp.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Order on WhatsApp"
        className="group fixed bottom-6 left-6 z-50 flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#25D366] to-[#1da851] px-4 py-3.5 text-sm font-bold text-white shadow-[0_4px_20px_rgba(37,211,102,0.4)] transition-all duration-300 hover:scale-105 hover:shadow-[0_6px_25px_rgba(37,211,102,0.6)] focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2"
      >
        <span className="relative flex h-5 w-5 items-center justify-center">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
          <MessageCircle className="relative h-5 w-5 fill-white text-white transition-transform group-hover:rotate-12" />
        </span>
        <span className="hidden tracking-wide sm:inline">Order on WhatsApp</span>
      </a>

      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </div>
  );
}
