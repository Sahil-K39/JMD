-- ============================================================
-- SECURITY HARDENING: Lock down all tables with strict RLS
-- ============================================================

-- ============================================================
-- 1. REVOKE dangerous GRANTs from anon/authenticated roles
-- ============================================================

-- Orders: Remove UPDATE/DELETE from authenticated (only staff via RLS)
REVOKE UPDATE, DELETE ON public.orders FROM authenticated;
REVOKE UPDATE, DELETE ON public.orders FROM anon;

-- Order items: Remove UPDATE/DELETE from authenticated
REVOKE UPDATE, DELETE ON public.order_items FROM authenticated;
REVOKE UPDATE, DELETE ON public.order_items FROM anon;

-- Menu items: Remove INSERT/UPDATE/DELETE from authenticated at GRANT level
-- (RLS still gates it, but belt-and-suspenders)
REVOKE INSERT, UPDATE, DELETE ON public.menu_items FROM anon;

-- Menu categories: Same treatment
REVOKE INSERT, UPDATE, DELETE ON public.menu_categories FROM anon;

-- Reservations: Remove UPDATE/DELETE from anon
REVOKE UPDATE, DELETE ON public.reservations FROM anon;

-- ============================================================
-- 2. Add missing DELETE policies (staff-only)
-- ============================================================

-- Orders: staff-only delete
DROP POLICY IF EXISTS "orders staff delete" ON public.orders;
CREATE POLICY "orders staff delete" ON public.orders FOR DELETE TO authenticated
  USING (public.is_staff(auth.uid()));

-- Order items: staff-only delete
DROP POLICY IF EXISTS "order_items staff delete" ON public.order_items;
CREATE POLICY "order_items staff delete" ON public.order_items FOR DELETE TO authenticated
  USING (public.is_staff(auth.uid()));

-- Order items: staff-only update
DROP POLICY IF EXISTS "order_items staff update" ON public.order_items;
CREATE POLICY "order_items staff update" ON public.order_items FOR UPDATE TO authenticated
  USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- Menu items: staff-only delete (explicit)
DROP POLICY IF EXISTS "items staff delete" ON public.menu_items;
CREATE POLICY "items staff delete" ON public.menu_items FOR DELETE TO authenticated
  USING (public.is_staff(auth.uid()));

-- Menu categories: staff-only delete (explicit)
DROP POLICY IF EXISTS "categories staff delete" ON public.menu_categories;
CREATE POLICY "categories staff delete" ON public.menu_categories FOR DELETE TO authenticated
  USING (public.is_staff(auth.uid()));

-- Reservations: staff-only delete
DROP POLICY IF EXISTS "reservations staff delete" ON public.reservations;
CREATE POLICY "reservations staff delete" ON public.reservations FOR DELETE TO authenticated
  USING (public.is_staff(auth.uid()));

-- ============================================================
-- 3. Ensure non-staff authenticated users cannot read orders
--    (they currently have SELECT via the grant but policy gates it)
-- ============================================================

-- Verify: orders SELECT is staff-only (already set, but let's be explicit)
-- The existing policy "orders staff read" already restricts to is_staff().
-- No anon SELECT policy exists. Good.

-- ============================================================
-- 4. Grant UPDATE back to authenticated (needed for staff to update via RLS)
-- ============================================================
GRANT UPDATE ON public.orders TO authenticated;
GRANT DELETE ON public.orders TO authenticated;
GRANT UPDATE, DELETE ON public.order_items TO authenticated;

-- ============================================================
-- Done! All write operations are now gated through RLS policies
-- that require is_staff() or has_role('admin').
-- ============================================================
