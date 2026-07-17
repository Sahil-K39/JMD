import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  FALLBACK_SETTINGS,
  FALLBACK_CATEGORIES,
  FALLBACK_MENU_ITEMS,
} from "./fallbackData";

export const settingsQuery = () =>
  queryOptions({
    queryKey: ["restaurant_settings"],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from("restaurant_settings")
          .select("*")
          .eq("id", 1)
          .maybeSingle();
        if (!error && data) return data;
      } catch (e) {
        console.warn("[Supabase] settingsQuery fallback used:", e);
      }
      return FALLBACK_SETTINGS;
    },
    staleTime: 60_000,
  });

export const menuQuery = () =>
  queryOptions({
    queryKey: ["menu_full"],
    queryFn: async () => {
      try {
        const [cats, items] = await Promise.all([
          supabase.from("menu_categories").select("*").order("sort_order").order("name"),
          supabase.from("menu_items").select("*").order("sort_order").order("name"),
        ]);
        if (!cats.error && !items.error) {
          const categoriesData = cats.data ?? [];
          const itemsData = items.data ?? [];
          if (categoriesData.length > 0 || itemsData.length > 0) {
            return { categories: categoriesData, items: itemsData };
          }
        }
      } catch (e) {
        console.warn("[Supabase] menuQuery fallback used:", e);
      }
      return {
        categories: FALLBACK_CATEGORIES,
        items: FALLBACK_MENU_ITEMS,
      };
    },
    staleTime: 30_000,
  });

export const ordersQuery = () =>
  queryOptions({
    queryKey: ["orders"],
    queryFn: async () => {
      let remoteOrders: any[] = [];
      try {
        const { data, error } = await supabase
          .from("orders")
          .select("*, order_items(*)")
          .order("created_at", { ascending: false })
          .limit(200);
        if (!error && data) {
          remoteOrders = data;
        }
      } catch (e) {
        console.warn("[Supabase] ordersQuery fetch failed:", e);
      }
      let localOrders: any[] = [];
      if (typeof window !== "undefined") {
        try {
          localOrders = JSON.parse(localStorage.getItem("ddh_orders") || "[]");
          if (localOrders.length > 50) {
            localOrders = localOrders.slice(-50);
            localStorage.setItem("ddh_orders", JSON.stringify(localOrders));
          }
        } catch {
          localOrders = [];
        }
      }
      const map = new Map<string, any>();
      for (const o of [...localOrders, ...remoteOrders]) {
        if (o && o.id) map.set(o.id, o);
      }
      return Array.from(map.values())
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 200);
    },
    refetchInterval: 3000,
  });

export const reservationsQuery = () =>
  queryOptions({
    queryKey: ["reservations"],
    queryFn: async () => {
      let remoteRes: any[] = [];
      try {
        const { data, error } = await supabase
          .from("reservations")
          .select("*")
          .order("reservation_at", { ascending: true })
          .limit(200);
        if (!error && data) {
          remoteRes = data;
        }
      } catch (e) {
        console.warn("[Supabase] reservationsQuery fetch failed:", e);
      }
      let localRes: any[] = [];
      if (typeof window !== "undefined") {
        try {
          localRes = JSON.parse(localStorage.getItem("ddh_reservations") || "[]");
          if (localRes.length > 50) {
            localRes = localRes.slice(-50);
            localStorage.setItem("ddh_reservations", JSON.stringify(localRes));
          }
        } catch {
          localRes = [];
        }
      }
      const map = new Map<string, any>();
      for (const r of [...localRes, ...remoteRes]) {
        if (r && r.id) map.set(r.id, r);
      }
      return Array.from(map.values()).slice(0, 200);
    },
    refetchInterval: 3000,
  });

export const userRolesQuery = (userId: string | null) =>
  queryOptions({
    queryKey: ["user_roles", userId],
    enabled: !!userId,
    queryFn: async () => {
      if (!userId) return [];
      try {
        const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", userId);
        if (error) return [];
        return (data ?? []).map((r) => r.role as "admin" | "staff");
      } catch {
        return [];
      }
    },
  });
