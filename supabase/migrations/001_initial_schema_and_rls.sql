-- ============================================================================
-- Accessibility Bridge — Initial Supabase Schema, Trusted Roles & RLS Policies
-- Execute this file in the Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Sequence for human-readable request IDs matching existing frontend/backend validators
CREATE SEQUENCE IF NOT EXISTS public.communication_request_seq
  AS BIGINT
  START WITH 1043
  INCREMENT BY 1
  NO MINVALUE
  NO MAXVALUE
  CACHE 1;

-- 2. Shared updated_at timestamp helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 3. Trusted user profiles table tied to Supabase Auth user IDs
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL CHECK (role IN ('patient', 'staff')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT profiles_authorized_email_role_chk CHECK (
    (lower(email) = 'sharayuankolekar765@gmail.com' AND role = 'patient')
    OR (lower(email) IN ('shravyanaik1832@gmail.com', 'spoorthihb780@gmail.com') AND role = 'staff')
  )
);

CREATE INDEX IF NOT EXISTS idx_profiles_email_lower
  ON public.profiles (lower(email));

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 4. Prevent users from elevating roles or altering profile email
CREATE OR REPLACE FUNCTION public.guard_profile_updates()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon')
     OR auth.role() IN ('authenticated', 'anon') THEN
    IF NEW.id IS DISTINCT FROM OLD.id THEN
      RAISE EXCEPTION 'Profile ID cannot be modified.';
    END IF;
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Role assignment is server-managed and cannot be modified.';
    END IF;
    IF lower(NEW.email) IS DISTINCT FROM lower(OLD.email) THEN
      RAISE EXCEPTION 'Authorized email cannot be changed directly.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_profile_updates ON public.profiles;
CREATE TRIGGER trg_guard_profile_updates
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_profile_updates();

-- 5. Automatically assign trusted role ONLY for verified authorised Google accounts on Auth sign-in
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

DROP TRIGGER IF EXISTS on_auth_user_created_or_updated ON auth.users;
CREATE TRIGGER on_auth_user_created_or_updated
  AFTER INSERT OR UPDATE OF email, email_confirmed_at, raw_user_meta_data ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_authorized_auth_user();

-- 6. Communication requests table preserving all existing application fields
CREATE TABLE IF NOT EXISTS public.communication_requests (
  id TEXT PRIMARY KEY DEFAULT ('REQ-' || nextval('public.communication_request_seq')::text),
  patient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL CHECK (char_length(trim(message)) > 0),
  custom_message TEXT NOT NULL DEFAULT '',
  selected_pictograms JSONB NOT NULL DEFAULT '[]'::jsonb,
  category TEXT NOT NULL DEFAULT 'General Assistance',
  language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'kn', 'hi')),
  delivery_stage TEXT NOT NULL DEFAULT 'waiting' CHECK (delivery_stage IN ('waiting', 'received')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'responded')),
  staff_response TEXT NOT NULL DEFAULT '',
  responded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  responded_at TIMESTAMPTZ,
  patient_feedback TEXT CHECK (
    patient_feedback IS NULL
    OR patient_feedback IN ('understood', 'clarification_requested')
  ),
  confirmation_message TEXT NOT NULL DEFAULT '',
  simplified_explanation TEXT NOT NULL DEFAULT '',
  explanation_source TEXT NOT NULL DEFAULT '',
  clarification_note TEXT NOT NULL DEFAULT '',
  is_demo_sample BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_comm_requests_patient_created
  ON public.communication_requests (patient_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_comm_requests_status_created
  ON public.communication_requests (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_comm_requests_category
  ON public.communication_requests (category);

DROP TRIGGER IF EXISTS trg_comm_requests_updated_at ON public.communication_requests;
CREATE TRIGGER trg_comm_requests_updated_at
  BEFORE UPDATE ON public.communication_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 7. Helper to look up caller's trusted role without RLS recursion
CREATE OR REPLACE FUNCTION public.current_authorized_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.profiles
  WHERE id = auth.uid()
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.current_authorized_role() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_authorized_role() TO authenticated;

-- 8. Protect sensitive columns on direct client updates
CREATE OR REPLACE FUNCTION public.guard_communication_request_updates()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_role TEXT;
BEGIN
  IF current_user IN ('authenticated', 'anon')
     OR auth.role() IN ('authenticated', 'anon') THEN
    v_role := public.current_authorized_role();

    IF NEW.id IS DISTINCT FROM OLD.id OR NEW.patient_id IS DISTINCT FROM OLD.patient_id THEN
      RAISE EXCEPTION 'Request ownership cannot be reassigned.';
    END IF;

    IF v_role = 'patient' THEN
      IF NEW.staff_response IS DISTINCT FROM OLD.staff_response
         OR NEW.responded_by IS DISTINCT FROM OLD.responded_by
         OR NEW.responded_at IS DISTINCT FROM OLD.responded_at
         OR NEW.is_demo_sample IS DISTINCT FROM OLD.is_demo_sample THEN
        RAISE EXCEPTION 'Patients cannot forge or alter staff responses.';
      END IF;
    ELSIF v_role <> 'staff' THEN
      RAISE EXCEPTION 'This account is not authorised to access this demo.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_comm_request_updates ON public.communication_requests;
CREATE TRIGGER trg_guard_comm_request_updates
  BEFORE UPDATE ON public.communication_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_communication_request_updates();

-- 9. Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communication_requests ENABLE ROW LEVEL SECURITY;

-- Profiles RLS Policies
DROP POLICY IF EXISTS "profiles_select_own_or_staff" ON public.profiles;
CREATE POLICY "profiles_select_own_or_staff"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id
    OR public.current_authorized_role() = 'staff'
  );

DROP POLICY IF EXISTS "profiles_update_own_safe" ON public.profiles;
CREATE POLICY "profiles_update_own_safe"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id AND public.current_authorized_role() IN ('patient', 'staff'))
  WITH CHECK (auth.uid() = id);

-- Communication Requests RLS Policies
DROP POLICY IF EXISTS "comm_requests_patient_select_own" ON public.communication_requests;
CREATE POLICY "comm_requests_patient_select_own"
  ON public.communication_requests
  FOR SELECT
  TO authenticated
  USING (
    public.current_authorized_role() = 'patient'
    AND patient_id = auth.uid()
  );

DROP POLICY IF EXISTS "comm_requests_patient_insert_own" ON public.communication_requests;
CREATE POLICY "comm_requests_patient_insert_own"
  ON public.communication_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.current_authorized_role() = 'patient'
    AND patient_id = auth.uid()
    AND status = 'pending'
    AND delivery_stage = 'waiting'
    AND staff_response = ''
    AND responded_by IS NULL
  );

DROP POLICY IF EXISTS "comm_requests_patient_update_own" ON public.communication_requests;
CREATE POLICY "comm_requests_patient_update_own"
  ON public.communication_requests
  FOR UPDATE
  TO authenticated
  USING (
    public.current_authorized_role() = 'patient'
    AND patient_id = auth.uid()
  )
  WITH CHECK (
    public.current_authorized_role() = 'patient'
    AND patient_id = auth.uid()
  );

DROP POLICY IF EXISTS "comm_requests_patient_delete_own" ON public.communication_requests;
CREATE POLICY "comm_requests_patient_delete_own"
  ON public.communication_requests
  FOR DELETE
  TO authenticated
  USING (
    public.current_authorized_role() = 'patient'
    AND patient_id = auth.uid()
  );

DROP POLICY IF EXISTS "comm_requests_staff_select_all" ON public.communication_requests;
CREATE POLICY "comm_requests_staff_select_all"
  ON public.communication_requests
  FOR SELECT
  TO authenticated
  USING (
    public.current_authorized_role() = 'staff'
  );

DROP POLICY IF EXISTS "comm_requests_staff_update_all" ON public.communication_requests;
CREATE POLICY "comm_requests_staff_update_all"
  ON public.communication_requests
  FOR UPDATE
  TO authenticated
  USING (
    public.current_authorized_role() = 'staff'
  )
  WITH CHECK (
    public.current_authorized_role() = 'staff'
  );

-- 10. Optional backfill for any already-created authorised users in auth.users
INSERT INTO public.profiles (id, email, full_name, role)
SELECT
  u.id,
  lower(trim(u.email)),
  trim(COALESCE(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', '')),
  CASE
    WHEN lower(trim(u.email)) = 'sharayuankolekar765@gmail.com' THEN 'patient'
    ELSE 'staff'
  END
FROM auth.users u
WHERE u.email_confirmed_at IS NOT NULL
  AND lower(trim(u.email)) IN (
    'sharayuankolekar765@gmail.com',
    'shravyanaik1832@gmail.com'
  )
ON CONFLICT (id) DO NOTHING;
