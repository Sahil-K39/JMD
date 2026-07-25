import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { menuQuery } from "@/lib/queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatMoney } from "@/lib/format";
import { useCart } from "@/lib/cart";
import { resolveItemImage } from "@/lib/fallbackData";

export const Route = createFileRoute("/menu")({
  head: () => ({
    meta: [
      { title: "Menu — Order Online" },
      { name: "description", content: "Browse our menu and order for delivery or pickup." },
    ],
  }),
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(menuQuery());
  },
  component: MenuPage,
});

function MenuPage() {
  const { data } = useSuspenseQuery(menuQuery());
  const { add } = useCart();
  const [q, setQ] = useState("");
  const [activeCat, setActiveCat] = useState<string | "all">("all");

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return data.items.filter((i) => {
      if (!i.is_available) return false;
      if (activeCat !== "all" && i.category_id !== activeCat) return false;
      if (!term) return true;
      return (
        i.name.toLowerCase().includes(term) ||
        (i.description ?? "").toLowerCase().includes(term)
      );
    });
  }, [data.items, q, activeCat]);

  const grouped = useMemo(() => {
    const map = new Map<string | null, typeof filtered>();
    for (const it of filtered) {
      const arr = map.get(it.category_id) ?? [];
      arr.push(it);
      map.set(it.category_id, arr);
    }
    return map;
  }, [filtered]);

  const activeCategories = data.categories.filter((c) => c.is_active);

  return (
    <SiteLayout>
      <section className="border-b border-outline-variant bg-surface-container-low pt-8">
        <div className="mx-auto max-w-[1280px] px-6 py-12 md:px-16">
          <span className="text-secondary font-bold tracking-[0.1em] text-xs block mb-2 uppercase">Discover Taste</span>
          <h1 className="font-display-md text-5xl md:text-6xl font-bold text-primary tracking-tight">Our Menu</h1>
          <p className="mt-4 text-lg text-on-surface-variant max-w-xl">
            Add items to your cart, then choose delivery or pickup at checkout. Each dish is crafted with passion.
          </p>
          <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center">
            <Input
              placeholder="Search dishes…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="max-w-sm bg-surface border-outline-variant focus-visible:ring-primary rounded-full px-6 h-12 shadow-sm"
            />
            <div className="flex flex-wrap gap-2 md:ml-4">
              <Button
                variant={activeCat === "all" ? "default" : "outline"}
                className={`rounded-full px-6 transition-all ${activeCat === "all" ? "bg-primary text-on-primary hover:bg-primary/90 shadow-md" : "border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary bg-transparent"}`}
                size="sm"
                onClick={() => setActiveCat("all")}
              >
                All
              </Button>
              {activeCategories.map((c) => (
                <Button
                  key={c.id}
                  variant={activeCat === c.id ? "default" : "outline"}
                  className={`rounded-full px-6 transition-all ${activeCat === c.id ? "bg-primary text-on-primary hover:bg-primary/90 shadow-md" : "border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary bg-transparent"}`}
                  size="sm"
                  onClick={() => setActiveCat(c.id)}
                >
                  {c.name}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-6 py-16 md:px-16 bg-surface">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-outline-variant p-16 text-center text-on-surface-variant glass-card">
            {data.items.length === 0
              ? "The menu is empty. Add items in the admin panel."
              : "No dishes match your search."}
          </div>
        ) : (
          <div className="space-y-16">
            {activeCategories
              .filter((c) => grouped.has(c.id))
              .map((cat) => (
                <div key={cat.id} className="fade-up-reveal visible">
                  <div className="mb-8 border-b border-outline-variant pb-4">
                    <h2 className="font-display-md text-3xl md:text-4xl font-bold text-on-surface">{cat.name}</h2>
                    {cat.description && (
                      <p className="mt-2 text-lg text-on-surface-variant max-w-2xl">{cat.description}</p>
                    )}
                  </div>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {grouped.get(cat.id)!.map((it) => (
                      <article
                        key={it.id}
                        className="group flex flex-col sm:flex-row overflow-hidden rounded-2xl border border-outline-variant bg-surface-bright shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 glass-card"
                      >
                        <div className="relative h-48 sm:h-auto sm:w-40 flex-shrink-0 overflow-hidden bg-surface-container">
                          <img
                            src={resolveItemImage(it, cat.name)}
                            alt={it.name}
                            width={256}
                            height={256}
                            loading="lazy"
                            decoding="async"
                            onError={(e) => {
                              e.currentTarget.src = "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80";
                            }}
                            sizes="(min-width: 1024px) 160px, (min-width: 640px) 160px, 100vw"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                          />
                          {it.is_featured && (
                            <span className="absolute top-3 left-3 rounded-full bg-primary-container px-3 py-1 text-xs font-bold text-on-primary-container shadow-md">
                              Chef's Choice
                            </span>
                          )}
                        </div>
                        <div className="flex flex-1 flex-col justify-between p-6">
                          <div>
                            <div className="flex items-baseline justify-between gap-3">
                              <h3 className="font-display text-xl font-semibold leading-tight text-on-surface group-hover:text-primary transition-colors">{it.name}</h3>
                              <span className="font-price-display text-lg font-medium text-secondary">
                                {formatMoney(it.price_cents)}
                              </span>
                            </div>
                            {it.description && (
                              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-on-surface-variant">
                                {it.description}
                              </p>
                            )}
                          </div>
                          <div className="mt-6 flex items-center justify-between pt-4 border-t border-outline-variant/30">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                              Fast Prep
                            </span>
                            <button
                              className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-sm hover:scale-105 active:scale-95"
                              onClick={() => {
                                add({
                                  id: it.id,
                                  name: it.name,
                                  price_cents: it.price_cents,
                                  image_url: resolveItemImage(it, cat.name),
                                });
                                toast.success(`Added ${it.name} to your tray! 🍽️`);
                              }}
                            >
                              <Plus className="h-5 w-5" />
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ))}

            {grouped.has(null) && (
              <div>
                <h2 className="font-display text-2xl md:text-3xl">Other</h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {grouped.get(null)!.map((it) => (
                    <article
                      key={it.id}
                      className="group flex flex-col sm:flex-row overflow-hidden rounded-2xl border border-border/60 bg-card/90 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl"
                    >
                      <div className="relative h-44 sm:h-auto sm:w-36 flex-shrink-0 overflow-hidden bg-muted">
                        <img
                          src={resolveItemImage(it, "Other")}
                          alt={it.name}
                          width={256}
                          height={256}
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            e.currentTarget.src = "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80";
                          }}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-4.5">
                        <div>
                          <div className="flex items-baseline justify-between gap-2">
                            <h3 className="font-display text-lg font-bold leading-tight text-foreground group-hover:text-primary transition-colors">{it.name}</h3>
                            <span className="font-display text-base font-extrabold text-primary">
                              {formatMoney(it.price_cents)}
                            </span>
                          </div>
                          {it.description && (
                            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                              {it.description}
                            </p>
                          )}
                        </div>
                        <div className="mt-4 flex items-center justify-between pt-2 border-t border-border/40">
                          <span className="text-[11px] font-medium text-green-600 dark:text-green-400">
                            ⚡ Fast Prep
                          </span>
                          <Button
                            size="sm"
                            className="rounded-xl px-4 font-semibold shadow-sm transition-all duration-200 hover:scale-105 active:scale-95"
                            onClick={() => {
                              add({
                                id: it.id,
                                name: it.name,
                                price_cents: it.price_cents,
                                image_url: resolveItemImage(it),
                              });
                              toast.success(`Added ${it.name} to your tray! 🍽️`);
                            }}
                          >
                            <Plus className="mr-1.5 h-4 w-4" /> Add
                          </Button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
