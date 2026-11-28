-- Bayt Al Rawdah - Supabase Row Level Security
-- Run this AFTER prisma/supabase/schema.sql (or after `prisma migrate deploy`).
--
-- Notes:
-- 1. Prisma connects with the Supabase `postgres` role and the backend uses the
--    `service_role` key for Supabase Auth. Both bypass RLS, so all API writes and
--    private reads stay server-side.
-- 2. The browser only receives SUPABASE_URL + SUPABASE_ANON_KEY. RLS below gives
--    anonymous/authenticated visitors read-only access to the public catalog.
-- 3. No policy is created for users, carts, addresses, orders, payments or
--    webhook_events. Supabase REST therefore denies direct public access to them.
-- 4. Do NOT enable FORCE ROW LEVEL SECURITY on these tables: that would also
--    restrict the `postgres` role used by Prisma.

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;

-- Public catalog: direct Supabase REST reads are allowed, writes are not.
DROP POLICY IF EXISTS "Public catalog categories read" ON public.categories;
CREATE POLICY "Public catalog categories read"
  ON public.categories FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public catalog products read" ON public.products;
CREATE POLICY "Public catalog products read"
  ON public.products FOR SELECT TO anon, authenticated
  USING (true);

-- Explicit deny-by-default for private tables (documentation only; no policy means deny).
-- users / carts / cart_items / wishlists / addresses / orders / order_items /
-- payments / webhook_events: no anon or authenticated policy is created.
