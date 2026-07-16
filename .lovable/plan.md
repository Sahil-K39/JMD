## Restaurant Website — v1 Plan

A full-stack site with a customer-facing storefront and a restaurant admin dashboard. Backend uses Lovable Cloud (database + auth). Online payments via Lovable's built-in Stripe; cash/pay-at-pickup also supported.

You'll upload the menu (items, prices, photos, categories) after the shell is built — I'll wire an admin form so you can add/edit everything without code.

---

### Customer Side (public)
- **Home** — hero, featured items, hours, CTA to order or reserve
- **Menu** — categories, item cards (photo, description, price), search
- **Cart & Checkout** — delivery or pickup, contact info, payment choice (Stripe card **or** cash / pay-at-pickup), order notes
- **Order confirmation & tracking** — order number + live status (Received → Preparing → Ready → Completed)
- **Reservations** — pick date/time/party size, contact info, confirmation
- **About / Contact** — story, address, map, phone, hours

### Restaurant Admin Side (login required)
- **Login** at `/admin` (staff accounts only, role-gated)
- **Orders dashboard** — live incoming orders, filter by status, one-click status advance, print/summary view
- **Reservations dashboard** — today/upcoming list, confirm/cancel, notes
- **Menu manager** — add/edit/delete categories & items, upload photos, toggle availability, mark daily specials
- **Settings** — restaurant hours, delivery zones/fees, minimum order, reservation slots

### Payments
- Lovable built-in Stripe (no Stripe account setup needed to test).
- At checkout, customer picks: **Card (Stripe)** or **Cash / Pay at pickup**.
- Cash orders go straight into the admin queue; card orders confirm after Stripe success.
- Since you're selling food (physical products with pickup/delivery), I'll set up Stripe with **tax calculation and collection only** (+0.5%) — you'll handle registration/filing.

### Technical details
- **Stack:** TanStack Start + React + Tailwind + shadcn (already scaffolded).
- **Backend:** Lovable Cloud (Postgres + auth + storage for menu photos).
- **Auth:** email/password for staff; customers check out as guests (order lookup by number + phone). Can add customer accounts later.
- **Roles:** `admin` and `staff` in a separate `user_roles` table (secure pattern).
- **Tables:** `menu_categories`, `menu_items`, `orders`, `order_items`, `reservations`, `settings`, `user_roles`.
- **Storage bucket:** `menu-images` (public read).
- **Realtime:** admin order list auto-updates as new orders come in.

### Build order
1. Enable Lovable Cloud + create schema, RLS, storage bucket.
2. Public site shell: home, menu (empty state), reservations, contact.
3. Cart + checkout flow (cash path first, works end-to-end).
4. Admin auth + orders dashboard + menu manager + reservations dashboard.
5. Enable Stripe payments and wire card checkout.
6. You upload menu content through the admin.
7. Polish + settings (hours, delivery fees).

### Design direction
I'll pick a warm, appetizing restaurant aesthetic (rich neutrals, generous food photography, serif display headings). If you have a specific vibe (fine-dining, casual, cafe, ethnic cuisine) or brand colors/logo, share them and I'll match. Otherwise I'll commit to one direction and you can adjust after seeing it.

---

**Two quick things after you approve:**
- Restaurant **name** (for titles, header, SEO).
- Any **brand colors / logo / cuisine style** — or say "you pick" and I'll choose.