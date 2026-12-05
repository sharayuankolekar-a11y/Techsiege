const { env } = require('../config/env');
const supabaseConfig = require('../config/supabase');
const { AppError } = require('../utils/appError');

const UNAUTHORIZED_DEMO_MESSAGE =
  'This account is not authorised to access this demo.';
const UNAUTHORIZED_STAFF_MESSAGE =
  'This Google account is not authorised for Staff access.';

function getAuthorizedRoleForEmail(email) {
  const normalized = (email || '').trim().toLowerCase();
  if (!normalized) return null;

  const patientList = Array.isArray(env.authorizedPatientEmails)
    ? env.authorizedPatientEmails
    : [];
  const staffList = Array.isArray(env.authorizedStaffEmails)
    ? env.authorizedStaffEmails
    : [];

  const inPatient = patientList.includes(normalized);
  const inStaff = staffList.includes(normalized);

  // Reject ambiguous accounts present in both allowlists rather than guessing a role
  if (inPatient && inStaff) {
    return null;
  }
  if (inPatient) {
    return 'patient';
  }
  if (inStaff) {
    return 'staff';
  }
  return null;
}

async function verifyAccessToken(accessToken) {
  if (!accessToken || typeof accessToken !== 'string') {
    throw new AppError(
      'Authentication required. Please sign in with Google.',
      401,
      'AUTH_REQUIRED'
    );
  }

  const supabase = supabaseConfig.getSupabaseAdmin();
  const { data, error } = await supabase.auth.getUser(accessToken);

  if (error || !data?.user) {
    throw new AppError(
      'Your authentication session is invalid or has expired. Please sign in again.',
      401,
      'INVALID_AUTH_TOKEN'
    );
  }

  return data.user;
}

async function syncAuthorizedProfile(authUser, assignedRole) {
  const email = (authUser.email || '').trim().toLowerCase();
  const fullName = String(
    authUser.user_metadata?.full_name ||
      authUser.user_metadata?.name ||
      ''
  ).trim();

  if (!env.supabaseConfigured) {
    return {
      id: authUser.id,
      email,
      fullName,
      role: assignedRole,
    };
  }

  const supabase = supabaseConfig.getSupabaseAdmin();
  const { data: profileData, error } = await supabase
    .from('profiles')
    .upsert(
      {
        id: authUser.id,
        email,
        full_name: fullName,
        role: assignedRole,
      },
      { onConflict: 'id' }
    )
    .select('id, email, full_name, role, created_at, updated_at')
    .single();

  if (error) {
    const code = error.code || '';
    const msg = error.message || '';
    const isMissingTable =
      code === '42P01' ||
      code === 'PGRST205' ||
      /relation\s+"?(?:public\.)?profiles"?\s+does not exist/i.test(msg) ||
      /could not find the table\s+'?(?:public\.)?profiles'?/i.test(msg);

    if (isMissingTable) {
      throw new AppError(
        'Supabase profiles table is missing. Execute supabase/migrations/001_initial_schema_and_rls.sql in your Supabase SQL Editor.',
        503,
        'DATABASE_SCHEMA_MISSING'
      );
    }

    if (code === '42501' || /permission denied/i.test(msg)) {
      throw new AppError(
        `Supabase database permission error for profiles (${msg}). Run supabase/migrations/002_grant_table_privileges.sql in your Supabase SQL Editor to grant service_role privileges.`,
        503,
        'DATABASE_PERMISSION_DENIED'
      );
    }

    if (/invalid api key|jwt|unauthorized|apikey/i.test(msg)) {
      throw new AppError(
        `Supabase backend authentication error: ${msg}`,
        502,
        'DATABASE_AUTH_ERROR'
      );
    }

    throw new AppError(
      `Failed to verify user profile in Supabase (${code || 'DB_ERROR'}): ${msg}`,
      500,
      'PROFILE_SYNC_FAILED'
    );
  }

  return {
    id: profileData.id,
    email: profileData.email,
    fullName: profileData.full_name || fullName,
    role: profileData.role,
    createdAt: profileData.created_at,
    updatedAt: profileData.updated_at,
  };
}

async function authenticateRequestToken(accessToken, options = {}) {
  const { requiredRole = null } = options;

  const patientList = Array.isArray(env.authorizedPatientEmails)
    ? env.authorizedPatientEmails
    : [];
  const staffList = Array.isArray(env.authorizedStaffEmails)
    ? env.authorizedStaffEmails
    : [];

  if (patientList.length === 0 && staffList.length === 0) {
    throw new AppError(
      'Authorization allowlist is not configured on the server. Set AUTHORIZED_PATIENT_EMAIL and AUTHORIZED_STAFF_EMAIL in backend/.env.',
      503,
      'AUTH_ALLOWLIST_NOT_CONFIGURED'
    );
  }
  if (requiredRole === 'staff' && staffList.length === 0) {
    throw new AppError(
      'Staff authorization allowlist is not configured on the server. Set AUTHORIZED_STAFF_EMAIL in backend/.env.',
      503,
      'AUTH_ALLOWLIST_NOT_CONFIGURED'
    );
  }

  const authUser = await module.exports.verifyAccessToken(accessToken);

  if (!authUser.email_confirmed_at) {
    throw new AppError(
      requiredRole === 'staff' ? UNAUTHORIZED_STAFF_MESSAGE : UNAUTHORIZED_DEMO_MESSAGE,
      403,
      requiredRole === 'staff' ? 'STAFF_ACCESS_DENIED' : 'UNAUTHORIZED_DEMO_ACCOUNT'
    );
  }

  const assignedRole = module.exports.getAuthorizedRoleForEmail(authUser.email);

  if (!assignedRole) {
    throw new AppError(
      requiredRole === 'staff' ? UNAUTHORIZED_STAFF_MESSAGE : UNAUTHORIZED_DEMO_MESSAGE,
      403,
      requiredRole === 'staff' ? 'STAFF_ACCESS_DENIED' : 'UNAUTHORIZED_DEMO_ACCOUNT'
    );
  }

  if (requiredRole === 'staff' && assignedRole !== 'staff') {
    throw new AppError(
      UNAUTHORIZED_STAFF_MESSAGE,
      403,
      'STAFF_ACCESS_DENIED'
    );
  }

  return module.exports.syncAuthorizedProfile(authUser, assignedRole);
}

module.exports = {
  UNAUTHORIZED_DEMO_MESSAGE,
  UNAUTHORIZED_STAFF_MESSAGE,
  getAuthorizedRoleForEmail,
  verifyAccessToken,
  syncAuthorizedProfile,
  authenticateRequestToken,
};
