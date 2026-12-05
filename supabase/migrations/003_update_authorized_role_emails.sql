-- ============================================================================
-- Accessibility Bridge — Update Authorized Role Emails (Non-Destructive)
-- Execute in Supabase Dashboard -> SQL Editor on existing databases.
-- Keeps existing RLS policies, triggers, and privilege boundaries intact.
-- ============================================================================

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_authorized_email_role_chk;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_authorized_email_role_chk CHECK (
    (lower(email) = 'sharayuankolekar765@gmail.com' AND role = 'patient')
    OR (lower(email) IN ('shravyanaik1832@gmail.com', 'spoorthihb780@gmail.com') AND role = 'staff')
  );

CREATE OR REPLACE FUNCTION public.handle_authorized_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email TEXT;
  v_name TEXT;
  v_role TEXT;
BEGIN
  v_email := lower(trim(COALESCE(NEW.email, '')));
  v_name := trim(COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name', ''));

  IF NEW.email_confirmed_at IS NULL THEN
    DELETE FROM public.profiles WHERE id = NEW.id;
    RETURN NEW;
  END IF;

  IF v_email = 'sharayuankolekar765@gmail.com' THEN
    v_role := 'patient';
  ELSIF v_email IN ('shravyanaik1832@gmail.com', 'spoorthihb780@gmail.com') THEN
    v_role := 'staff';
  ELSE
    -- Unauthorised accounts receive no profile row and no access
    DELETE FROM public.profiles WHERE id = NEW.id;
    RETURN NEW;
  END IF;

  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (NEW.id, v_email, v_name, v_role)
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        full_name = CASE
          WHEN EXCLUDED.full_name <> '' THEN EXCLUDED.full_name
          ELSE public.profiles.full_name
        END,
        role = EXCLUDED.role,
        updated_at = now();

  RETURN NEW;
END;
$$;
