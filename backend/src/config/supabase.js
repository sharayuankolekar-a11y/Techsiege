const { createClient } = require('@supabase/supabase-js');
const { env } = require('./env');
const { AppError } = require('../utils/appError');

let adminClient = null;

function getSupabaseAdmin() {
  if (!env.supabaseConfigured) {
    throw new AppError(
      'Supabase database and authentication are not configured on the backend server. Configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env.',
      503,
      'SUPABASE_NOT_CONFIGURED'
    );
  }

  if (!adminClient) {
    adminClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return adminClient;
}

module.exports = {
  getSupabaseAdmin,
};
