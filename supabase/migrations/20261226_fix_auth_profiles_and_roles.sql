-- ============================================================
-- Fix Auth Profile & Role Triggers (Additive & Safe)
-- Run in Supabase Dashboard > SQL Editor
-- ============================================================

-- Ensure profiles table has the role column
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'student';

-- Safely assign role on signup (allows 'student' or 'teacher' only; never 'admin')
CREATE OR REPLACE FUNCTION public.handle_new_user_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  requested_role TEXT;
  safe_role public.app_role;
BEGIN
  requested_role := lower(COALESCE(new.raw_user_meta_data->>'role', 'student'));
  IF requested_role = 'teacher' THEN
    safe_role := 'teacher';
  ELSE
    safe_role := 'student';
  END IF;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (new.id, safe_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN new;
END;
$$;

-- Safely create profile on signup including the chosen role
CREATE OR REPLACE FUNCTION public.handle_new_user_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  requested_role TEXT;
BEGIN
  requested_role := lower(COALESCE(new.raw_user_meta_data->>'role', 'student'));
  IF requested_role NOT IN ('student', 'teacher') THEN
    requested_role := 'student';
  END IF;

  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    new.id,
    COALESCE(NULLIF(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(new.email, '@', 1), 'User'),
    requested_role
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN new;
END;
$$;

-- Recreate triggers safely (idempotent)
DROP TRIGGER IF EXISTS on_auth_user_created_role ON auth.users;
CREATE TRIGGER on_auth_user_created_role
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_role();

DROP TRIGGER IF EXISTS on_auth_user_created_profile ON auth.users;
CREATE TRIGGER on_auth_user_created_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_profile();
