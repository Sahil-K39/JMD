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
      <section className="border-b border-border/60 bg-secondary/30">
        <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
          <h1 className="font-display text-4xl md:text-5xl">Our Menu</h1>
          <p className="mt-2 text-muted-foreground">
            Add items to your cart, then choose delivery or pickup at checkout.
          </p>
          <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center">
            <Input
              placeholder="Search dishes…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="max-w-sm bg-background"
            />
            <div className="flex flex-wrap gap-2">
              <Button
                variant={activeCat === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveCat("all")}
              >
                All
              </Button>
              {activeCategories.map((c) => (
                <Button
                  key={c.id}
                  variant={activeCat === c.id ? "default" : "outline"}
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

      <section className="mx-auto max-w-6xl px-4 py-12 md:px-6">
        {filtered.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-12 text-center text-muted-foreground">
            {data.items.length === 0
              ? "The menu is empty. Add items in the admin panel."
              : "No dishes match your search."}
          </div>
        ) : (
          <div className="space-y-12">
            {activeCategories
              .filter((c) => grouped.has(c.id))
              .map((cat) => (
                <div key={cat.id}>
                  <h2 className="font-display text-2xl md:text-3xl">{cat.name}</h2>
                  {cat.description && (
                    <p className="mt-1 text-sm text-muted-foreground">{cat.description}</p>
                  )}
                  <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {grouped.get(cat.id)!.map((it) => (
                      <article
                        key={it.id}
                        className="group flex flex-col sm:flex-row overflow-hidden rounded-2xl border border-border/60 bg-card/90 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl"
                      >
                        <div className="relative h-44 sm:h-auto sm:w-36 flex-shrink-0 overflow-hidden bg-muted">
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
                            sizes="(min-width: 1024px) 144px, (min-width: 640px) 144px, 100vw"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          {it.is_featured && (
                            <span className="absolute top-2 left-2 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow">
                              ⭐ Chef Special
                            </span>
                          )}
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
                                  image_url: resolveItemImage(it, cat.name),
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
