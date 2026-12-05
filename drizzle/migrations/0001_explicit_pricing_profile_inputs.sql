ALTER TABLE public.profiles ALTER COLUMN monthly_income_goal SET DEFAULT 0, ALTER COLUMN monthly_work_hours SET DEFAULT 0, ALTER COLUMN hourly_rate SET DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS pricing_inputs_confirmed boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.profiles.pricing_inputs_confirmed IS 'Financial profile inputs explicitly reviewed and saved by the owner; legacy values remain unconfirmed.';
ALTER TABLE public.catalog_items ALTER COLUMN desired_margin_percent SET DEFAULT 0, ALTER COLUMN platform_tax_percent SET DEFAULT 0;