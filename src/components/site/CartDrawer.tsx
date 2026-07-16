import { useNavigate } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Trash2, MessageCircle } from "lucide-react";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { formatMoney } from "@/lib/format";
import { resolveItemImage } from "@/lib/fallbackData";
import { getWhatsAppOrderUrl } from "@/lib/whatsapp";

export function CartDrawer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { items, setQty, remove, subtotalCents } = useCart();
  const navigate = useNavigate();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-md p-6 bg-background shadow-2xl">
        <SheetHeader className="border-b border-border/60 pb-4 text-left">
          <SheetTitle className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight text-foreground">
            <ShoppingBag className="h-6 w-6 text-primary" />
            Your Order
          </SheetTitle>
        </SheetHeader>

        <div className="mt-4 flex-1 overflow-y-auto pr-1">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center text-muted-foreground">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                <ShoppingBag className="h-8 w-8 opacity-80" />
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-foreground">Your cart is empty</p>
                <p className="mt-1 text-xs text-muted-foreground">Add some delicious dishes from our menu!</p>
              </div>
              <Button
                variant="default"
                className="mt-2 rounded-xl px-6 font-semibold shadow"
                onClick={() => {
                  onOpenChange(false);
                  navigate({ to: "/menu" });
                }}
              >
                Browse Menu
              </Button>
            </div>
          ) : (
            <ul className="space-y-3.5">
              {items.map((it) => (
                <li
                  key={it.id}
                  className="group flex gap-3.5 rounded-2xl border border-border/80 bg-card p-3.5 shadow-sm transition hover:border-primary/40"
                >
                  <img
                    src={resolveItemImage(it)}
                    alt={it.name}
                    width={128}
                    height={128}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.src = "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80";
                    }}
                    className="h-16 w-16 flex-shrink-0 rounded-xl object-cover bg-muted shadow-sm"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-display font-bold text-base text-foreground leading-tight">{it.name}</span>
                        <button
                          type="button"
                          onClick={() => remove(it.id)}
                          className="rounded-lg p-1 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive active:scale-95"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-0.5 text-xs font-medium text-muted-foreground">
                        {formatMoney(it.price_cents)} each
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between pt-1">
                      <div className="inline-flex items-center rounded-xl border border-border bg-background p-0.5 shadow-inner">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 rounded-lg hover:bg-muted active:scale-95"
                          onClick={() => setQty(it.id, it.quantity - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-7 text-center text-xs font-bold text-foreground">{it.quantity}</span>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 rounded-lg hover:bg-muted active:scale-95"
                          onClick={() => setQty(it.id, it.quantity + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <div className="font-display font-extrabold text-sm text-primary">
                        {formatMoney(it.price_cents * it.quantity)}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="mt-auto border-t border-border/80 pt-5 space-y-3.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-sm font-medium text-muted-foreground">Subtotal</span>
              <span className="font-display text-2xl font-bold text-foreground">
                {formatMoney(subtotalCents)}
              </span>
            </div>

            <Button
              size="lg"
              className="w-full rounded-xl py-6 font-display text-base font-bold shadow-md transition hover:scale-[1.01] active:scale-98"
              onClick={() => {
                onOpenChange(false);
                navigate({ to: "/checkout" });
              }}
            >
              Checkout Online
            </Button>

            <Button
              size="lg"
              variant="outline"
              className="w-full rounded-xl py-6 border-2 border-[#25D366]/80 bg-[#25D366]/5 font-display text-base font-bold text-[#1da851] transition hover:bg-[#25D366]/15 dark:text-[#25D366] hover:scale-[1.01] active:scale-98"
              onClick={() => {
                const url = getWhatsAppOrderUrl(items, "delivery");
                window.open(url, "_blank", "noopener,noreferrer");
              }}
            >
              <MessageCircle className="mr-2 h-5 w-5 fill-[#25D366] text-[#25D366]" />
              Direct WhatsApp Order
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
