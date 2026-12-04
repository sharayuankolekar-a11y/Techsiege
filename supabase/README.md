# Supabase Setup & Migration Guide — Accessibility Bridge

## 1. Run SQL Schema & RLS Migration Manually in Supabase

1. Open your Supabase Dashboard.
2. Navigate to **SQL Editor** -> **New query**.
3. Copy the entire contents of `supabase/migrations/001_initial_schema_and_rls.sql` and click **Run**.

This creates:
- `public.profiles` (linked 1:1 to `auth.users(id)`, enforces server-managed `patient` and `staff` roles)
- `public.communication_requests` (foreign keys to `profiles(id)`, constraints, indexes, and all application fields)
- Triggers for automatic profile creation on authorised Google sign-ins (`sharayuankolekar765@gmail.com` -> `patient`, `shravyanaik1832@gmail.com` -> `staff`), `updated_at` timestamps, and privilege-escalation prevention
- Row Level Security (RLS) enabled on both tables

## 2. Configure Google OAuth Redirect URLs in Supabase

1. In Supabase Dashboard -> **Authentication** -> **URL Configuration**:
   - **Site URL**: `http://localhost:5173`
   - **Redirect URLs**:
     - `http://localhost:5173/login`
     - `http://localhost:5173/**`

## 3. Environment Variables Required (Never Commit `.env` Files)

### Frontend (`frontend/.env`)
- `VITE_API_BASE_URL=http://localhost:5000`
- `VITE_SUPABASE_URL` (Supabase -> Project Settings -> Data API -> Project URL)
- `VITE_SUPABASE_PUBLISHABLE_KEY` (Supabase -> Project Settings -> API Keys -> Publishable / `anon` key)

### Backend (`backend/.env`)
- `SUPABASE_URL` (Supabase -> Project Settings -> Data API -> Project URL)
- `SUPABASE_SERVICE_ROLE_KEY` (Supabase -> Project Settings -> API Keys -> `service_role` / Secret key — **backend only**)
- `AUTHORIZED_PATIENT_EMAIL=sharayuankolekar765@gmail.com`
- `AUTHORIZED_STAFF_EMAIL=shravyanaik1832@gmail.com`
- `GROQ_API_KEY` (Groq Console -> API Keys)
- `GROQ_MODEL=openai/gpt-oss-120b`

> **Note on Google Client Secret:** Because Google OAuth is already configured inside Supabase Authentication -> Providers -> Google, **do NOT copy your Google Client Secret into `frontend/.env` or `backend/.env`**.

## 4. Safe Migration of Existing Local `backend/data/requests.json` (Optional)

If you want to preserve pre-existing local demo requests in Supabase without overwriting or deleting `backend/data/requests.json`:
1. Ensure the SQL migration (`001_initial_schema_and_rls.sql`) has been executed.
2. Sign in once with the authorised Patient Google account (`sharayuankolekar765@gmail.com`) so the profile row exists in `public.profiles`.
3. Run:
   ```powershell
   node backend/scripts/migrateRequestsToSupabase.js
   ```
