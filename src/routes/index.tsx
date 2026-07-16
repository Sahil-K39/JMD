import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/site/SiteLayout";
import { menuQuery, settingsQuery } from "@/lib/queries";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/format";
import { resolveItemImage } from "@/lib/fallbackData";
import heroImg from "@/assets/hero.jpg";

export const Route = createFileRoute("/")({
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(settingsQuery());
    context.queryClient.ensureQueryData(menuQuery());
  },
  component: Home,
});

function Home() {
  const { data: settings } = useSuspenseQuery(settingsQuery());
  const { data: menu } = useSuspenseQuery(menuQuery());
  const featured = menu.items.filter((i) => i.is_featured && i.is_available).slice(0, 6);

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImg} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/30" />
        </div>
        <div className="relative mx-auto flex min-h-[520px] max-w-6xl flex-col justify-center px-4 py-20 md:px-6">
          <div className="max-w-xl">
            <p className="mb-3 text-sm font-medium uppercase tracking-widest text-primary">
              Dine In · Pickup · Delivery
            </p>
            <h1 className="font-display text-5xl leading-tight text-foreground md:text-6xl">
              {settings?.tagline ?? "Fresh food, made with love"}
            </h1>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              Order online in minutes or reserve a table for a memorable evening at{" "}
              {settings?.name ?? "our restaurant"}.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/menu">Order Online</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/reservations">Reserve a Table</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-6xl px-4 py-16 md:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="font-display text-3xl md:text-4xl">Favorites from the menu</h2>
            <p className="mt-2 text-muted-foreground">Chef-picked dishes our guests love.</p>
          </div>
          <Link to="/menu" className="hidden text-sm font-medium text-primary hover:underline md:inline">
            View full menu →
          </Link>
        </div>

        {featured.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-10 text-center text-muted-foreground">
            No featured items yet. Add items in the admin panel and mark them as featured.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((it) => (
              <article key={it.id} className="group overflow-hidden rounded-xl border border-border/60 bg-card">
                <img
                  src={resolveItemImage(it)}
                  alt={it.name}
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80";
                  }}
                  className="h-48 w-full object-cover transition group-hover:scale-105"
                />
                <div className="p-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl">{it.name}</h3>
                    <span className="font-semibold text-primary">{formatMoney(it.price_cents)}</span>
                  </div>
                  {it.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{it.description}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* CTA strip */}
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 py-12 md:flex-row md:px-6">
          <div>
            <h3 className="font-display text-2xl md:text-3xl">Hungry now?</h3>
            <p className="mt-1 opacity-90">Order in a few taps for delivery or pickup.</p>
          </div>
          <Button asChild size="lg" variant="secondary">
            <Link to="/menu">Start an order</Link>
          </Button>
        </div>
      </section>
    </SiteLayout>
  );
}
