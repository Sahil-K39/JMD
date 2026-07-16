
ALTER TABLE public.restaurant_settings
  ADD COLUMN IF NOT EXISTS currency text NOT NULL DEFAULT 'INR',
  ADD COLUMN IF NOT EXISTS accepts_reservations boolean NOT NULL DEFAULT true;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='restaurant_settings' AND column_name='minimum_order_cents')
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='restaurant_settings' AND column_name='min_order_cents') THEN
    ALTER TABLE public.restaurant_settings RENAME COLUMN minimum_order_cents TO min_order_cents;
  END IF;
END $$;
