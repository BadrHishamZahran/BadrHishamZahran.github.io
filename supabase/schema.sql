-- Badr Personal Portfolio: Supabase database and storage setup
-- Run the ENTIRE script in Supabase Dashboard > SQL Editor.
-- It is safe to re-run: it does not drop the portfolio table or its content.
-- Change the admin email below to the exact email used by your Supabase Auth user.

-- SQL Editor may have the active role set to "authenticated".
-- Return to the original SQL Editor role (normally postgres) before granting privileges.
RESET ROLE;

DO $$
BEGIN
  IF current_user <> 'postgres' THEN
    RAISE EXCEPTION
      'Run this script as postgres. Current role is: %', current_user;
  END IF;
END
$$;

-- 1. Portfolio content table
CREATE TABLE IF NOT EXISTS public.portfolio_content (
  id integer PRIMARY KEY CHECK (id = 1),
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.portfolio_content ENABLE ROW LEVEL SECURITY;

-- SQL privileges are required in addition to RLS policies.
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.portfolio_content TO anon, authenticated;
GRANT INSERT, UPDATE ON TABLE public.portfolio_content TO authenticated;

-- 2. Row Level Security policies
DROP POLICY IF EXISTS "Portfolio is public to read" ON public.portfolio_content;
CREATE POLICY "Portfolio is public to read"
ON public.portfolio_content
FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Only portfolio admin can insert" ON public.portfolio_content;
CREATE POLICY "Only portfolio admin can insert"
ON public.portfolio_content
FOR INSERT
TO authenticated
WITH CHECK (
  lower(coalesce(auth.jwt() ->> 'email', '')) = lower('badrhzahran700@gmail.com')
);

DROP POLICY IF EXISTS "Only portfolio admin can update" ON public.portfolio_content;
CREATE POLICY "Only portfolio admin can update"
ON public.portfolio_content
FOR UPDATE
TO authenticated
USING (
  lower(coalesce(auth.jwt() ->> 'email', '')) = lower('badrhzahran700@gmail.com')
)
WITH CHECK (
  lower(coalesce(auth.jwt() ->> 'email', '')) = lower('badrhzahran700@gmail.com')
);

-- 3. Public image bucket
INSERT INTO storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
VALUES (
  'portfolio-assets',
  'portfolio-assets',
  true,
  8388608,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE
SET
  public = true,
  file_size_limit = 8388608,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

-- 4. Storage RLS policies
DROP POLICY IF EXISTS "Portfolio images are public" ON storage.objects;
CREATE POLICY "Portfolio images are public"
ON storage.objects
FOR SELECT
TO anon, authenticated
USING (bucket_id = 'portfolio-assets');

DROP POLICY IF EXISTS "Only portfolio admin can upload images" ON storage.objects;
CREATE POLICY "Only portfolio admin can upload images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'portfolio-assets'
  AND lower(coalesce(auth.jwt() ->> 'email', '')) = lower('badrhzahran700@gmail.com')
);

DROP POLICY IF EXISTS "Only portfolio admin can update images" ON storage.objects;
CREATE POLICY "Only portfolio admin can update images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'portfolio-assets'
  AND lower(coalesce(auth.jwt() ->> 'email', '')) = lower('badrhzahran700@gmail.com')
)
WITH CHECK (
  bucket_id = 'portfolio-assets'
  AND lower(coalesce(auth.jwt() ->> 'email', '')) = lower('badrhzahran700@gmail.com')
);

DROP POLICY IF EXISTS "Only portfolio admin can delete images" ON storage.objects;
CREATE POLICY "Only portfolio admin can delete images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'portfolio-assets'
  AND lower(coalesce(auth.jwt() ->> 'email', '')) = lower('badrhzahran700@gmail.com')
);

-- 5. Refresh PostgREST schema cache
NOTIFY pgrst, 'reload schema';

-- 6. Verify grants (the four expected values should be true)
SELECT
  has_table_privilege('anon', 'public.portfolio_content', 'SELECT') AS anon_can_read,
  has_table_privilege('authenticated', 'public.portfolio_content', 'SELECT') AS authenticated_can_read,
  has_table_privilege('authenticated', 'public.portfolio_content', 'INSERT') AS authenticated_can_insert,
  has_table_privilege('authenticated', 'public.portfolio_content', 'UPDATE') AS authenticated_can_update;
