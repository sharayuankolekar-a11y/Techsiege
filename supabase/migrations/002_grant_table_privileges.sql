-- ============================================================================
-- Additive Privilege Grants for Existing Supabase Tables
-- Safe to run on an existing database: does NOT drop, recreate, or alter data.
-- Execute in Supabase Dashboard -> SQL Editor.
-- ============================================================================

GRANT USAGE ON SCHEMA public TO authenticated, service_role;

GRANT ALL ON TABLE public.profiles TO service_role;
GRANT ALL ON TABLE public.communication_requests TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.communication_request_seq TO authenticated, service_role;

-- Authenticated user privileges remain strictly bounded by RLS policies and triggers
GRANT SELECT, UPDATE ON TABLE public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.communication_requests TO authenticated;

-- Ensure anonymous callers have zero direct table privileges
REVOKE ALL ON TABLE public.profiles, public.communication_requests FROM anon;
