import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { menuQuery } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/admin/menu")({
  component: MenuAdmin,
});

type ItemDraft = {
  id?: string;
  category_id: string;
  name: string;
  description: string;
  price_cents: number;
  image_url: string;
  is_available: boolean;
  sort_order: number;
};

type CatDraft = { id?: string; name: string; description: string; sort_order: number };

const emptyItem: ItemDraft = {
  category_id: "", name: "", description: "", price_cents: 0,
  image_url: "", is_available: true, sort_order: 0,
};

function MenuAdmin() {
  const qc = useQueryClient();
  const { data } = useQuery(menuQuery());
  const categories = data?.categories ?? [];
  const items = data?.items ?? [];

  const [itemDraft, setItemDraft] = useState<ItemDraft | null>(null);
  const [catDraft, setCatDraft] = useState<CatDraft | null>(null);

  const refresh = () => qc.invalidateQueries({ queryKey: ["menu_full"] });

  const saveItem = async () => {
    if (!itemDraft) return;
    if (!itemDraft.name || !itemDraft.category_id) return toast.error("Name and category required");
    const payload = {
      category_id: itemDraft.category_id,
      name: itemDraft.name,
      description: itemDraft.description || null,
      price_cents: Math.round(itemDraft.price_cents),
      image_url: itemDraft.image_url || null,
      is_available: itemDraft.is_available,
      sort_order: itemDraft.sort_order,
    };
    const { error } = itemDraft.id
      ? await supabase.from("menu_items").update(payload).eq("id", itemDraft.id)
      : await supabase.from("menu_items").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    setItemDraft(null);
    refresh();
  };

  const deleteItem = async (id: string) => {
    if (!confirm("Delete this item?")) return;
    const { error } = await supabase.from("menu_items").delete().eq("id", id);
    if (error) return toast.error(error.message);
    refresh();
  };

  const toggleAvailable = async (id: string, val: boolean) => {
    const { error } = await supabase.from("menu_items").update({ is_available: val }).eq("id", id);
    if (error) toast.error(error.message);
    else refresh();
  };

  const saveCat = async () => {
    if (!catDraft) return;
    if (!catDraft.name) return toast.error("Name required");
    const payload = { name: catDraft.name, description: catDraft.description || null, sort_order: catDraft.sort_order };
    const { error } = catDraft.id
      ? await supabase.from("menu_categories").update(payload).eq("id", catDraft.id)
      : await supabase.from("menu_categories").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    setCatDraft(null);
    refresh();
  };

  const deleteCat = async (id: string) => {
    if (!confirm("Delete this category? Items must be removed first.")) return;
    const { error } = await supabase.from("menu_categories").delete().eq("id", id);
    if (error) return toast.error(error.message);
    refresh();
  };

  return (
    <div className="space-y-10">
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl">Menu</h1>
            <p className="text-sm text-muted-foreground">Categories and items customers see.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setCatDraft({ name: "", description: "", sort_order: categories.length })}>
              <Plus className="mr-1 h-4 w-4" /> Category
            </Button>
            <Button
              onClick={() => setItemDraft({ ...emptyItem, category_id: categories[0]?.id ?? "" })}
              disabled={categories.length === 0}
            >
              <Plus className="mr-1 h-4 w-4" /> Item
            </Button>
          </div>
        </div>
        {categories.length === 0 && (
          <p className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
            Start by creating a category (e.g. "Starters", "Mains").
          </p>
        )}
      </section>

      {categories.map((c: any) => {
        const catItems = items.filter((i: any) => i.category_id === c.id);
        return (
          <section key={c.id}>
            <header className="mb-3 flex items-center justify-between border-b border-border/60 pb-2">
              <div>
                <h2 className="font-display text-xl">{c.name}</h2>
                {c.description && <p className="text-xs text-muted-foreground">{c.description}</p>}
              </div>
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" onClick={() => setCatDraft(c)}><Pencil className="h-4 w-4" /></Button>
                <Button size="sm" variant="ghost" onClick={() => deleteCat(c.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </header>
            {catItems.length === 0 ? (
              <p className="text-sm text-muted-foreground">No items yet.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {catItems.map((it: any) => (
                  <article key={it.id} className="flex gap-3 rounded-lg border border-border/60 bg-card p-3">
                    {it.image_url && (
                      <img src={it.image_url} alt={it.name} className="h-20 w-20 rounded object-cover" />
                    )}
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-medium">{it.name}</div>
                          <div className="text-sm text-primary">{formatMoney(it.price_cents)}</div>
                        </div>
                        <Switch checked={it.is_available} onCheckedChange={(v) => toggleAvailable(it.id, v)} />
                      </div>
                      {it.description && <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{it.description}</p>}
                      <div className="mt-2 flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => setItemDraft(it)}><Pencil className="h-3 w-3" /></Button>
                        <Button size="sm" variant="ghost" onClick={() => deleteItem(it.id)}><Trash2 className="h-3 w-3" /></Button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        );
      })}

      <Dialog open={!!itemDraft} onOpenChange={(o) => !o && setItemDraft(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{itemDraft?.id ? "Edit item" : "New item"}</DialogTitle></DialogHeader>
          {itemDraft && (
            <div className="space-y-3">
              <div>
                <Label>Category</Label>
                <Select value={itemDraft.category_id} onValueChange={(v) => setItemDraft({ ...itemDraft, category_id: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Name</Label>
                <Input value={itemDraft.name} onChange={(e) => setItemDraft({ ...itemDraft, name: e.target.value })} />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea value={itemDraft.description} onChange={(e) => setItemDraft({ ...itemDraft, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Price</Label>
                  <Input
                    type="number" step="0.01" min="0"
                    value={(itemDraft.price_cents / 100).toString()}
                    onChange={(e) => setItemDraft({ ...itemDraft, price_cents: Math.round(parseFloat(e.target.value || "0") * 100) })}
                  />
                </div>
                <div>
                  <Label>Sort order</Label>
                  <Input type="number" value={itemDraft.sort_order}
                    onChange={(e) => setItemDraft({ ...itemDraft, sort_order: parseInt(e.target.value || "0") })} />
                </div>
              </div>
              <div>
                <Label>Image URL</Label>
                <Input value={itemDraft.image_url} onChange={(e) => setItemDraft({ ...itemDraft, image_url: e.target.value })} placeholder="https://…" />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={itemDraft.is_available} onCheckedChange={(v) => setItemDraft({ ...itemDraft, is_available: v })} />
                Available
              </label>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setItemDraft(null)}>Cancel</Button>
            <Button onClick={saveItem}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!catDraft} onOpenChange={(o) => !o && setCatDraft(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{catDraft?.id ? "Edit category" : "New category"}</DialogTitle></DialogHeader>
          {catDraft && (
            <div className="space-y-3">
              <div>
                <Label>Name</Label>
                <Input value={catDraft.name} onChange={(e) => setCatDraft({ ...catDraft, name: e.target.value })} />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea value={catDraft.description} onChange={(e) => setCatDraft({ ...catDraft, description: e.target.value })} />
              </div>
              <div>
                <Label>Sort order</Label>
                <Input type="number" value={catDraft.sort_order}
                  onChange={(e) => setCatDraft({ ...catDraft, sort_order: parseInt(e.target.value || "0") })} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setCatDraft(null)}>Cancel</Button>
            <Button onClick={saveCat}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
