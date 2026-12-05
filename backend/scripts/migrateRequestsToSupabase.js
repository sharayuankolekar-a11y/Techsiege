/**
 * Safe, non-destructive migration script:
 * Copies existing requests from backend/data/requests.json into Supabase
 * public.communication_requests once Supabase tables exist and the authorised
 * patient account has signed in at least once (so its profile UUID exists).
 *
 * Never deletes backend/data/requests.json. Uses ignoreDuplicates so existing DB rows are untouched.
 */
const fs = require('fs/promises');
const { env } = require('../src/config/env');
const { getSupabaseAdmin } = require('../src/config/supabase');

async function migrate() {
  if (!env.supabaseConfigured) {
    throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in backend/.env before running migration.');
  }

  const supabase = getSupabaseAdmin();

  if (!Array.isArray(env.authorizedPatientEmails) || env.authorizedPatientEmails.length === 0) {
    throw new Error('AUTHORIZED_PATIENT_EMAIL must be configured in backend/.env before running migration.');
  }

  const { data: patientProfile, error: profileErr } = await supabase
    .from('profiles')
    .select('id, email, role')
    .in('email', env.authorizedPatientEmails)
    .limit(1)
    .maybeSingle();

  if (profileErr) {
    throw new Error(`Failed to query profiles table: ${profileErr.message}`);
  }
  if (!patientProfile) {
    throw new Error(
      `Authorised patient profile (${env.authorizedPatientEmails.join(', ')}) was not found in public.profiles yet. Have the patient sign in once with Google first, or run the SQL backfill.`
    );
  }

  const raw = await fs.readFile(env.dataFilePath, 'utf8');
  const parsed = JSON.parse(raw);
  const existingRequests = Array.isArray(parsed.requests) ? parsed.requests : [];

  if (existingRequests.length === 0) {
    console.log('[Migrate] No existing requests found in JSON file. Nothing to migrate.');
    return;
  }

  const rows = existingRequests.map((item) => ({
    id: item.id,
    patient_id: patientProfile.id,
    message: item.message,
    custom_message: item.customMessage || '',
    selected_pictograms: Array.isArray(item.selectedPictograms) ? item.selectedPictograms : [],
    category: item.category || 'General Assistance',
    language: ['en', 'kn', 'hi'].includes(item.language) ? item.language : 'en',
    delivery_stage: item.deliveryStage === 'received' ? 'received' : 'waiting',
    status: item.status === 'responded' ? 'responded' : 'pending',
    staff_response: item.staffResponse || '',
    responded_at: item.respondedAtIso || null,
    patient_feedback:
      item.patientFeedback === 'understood' || item.patientFeedback === 'clarification_requested'
        ? item.patientFeedback
        : null,
    confirmation_message: item.confirmationMessage || '',
    simplified_explanation: item.simplifiedExplanation || '',
    explanation_source: item.explanationSource || '',
    clarification_note: item.clarificationNote || '',
    is_demo_sample: Boolean(item.isDemoSample),
    created_at: item.createdAtIso || new Date().toISOString(),
  }));

  const { error: upsertErr } = await supabase
    .from('communication_requests')
    .upsert(rows, { onConflict: 'id', ignoreDuplicates: true });

  if (upsertErr) {
    throw new Error(`Failed to upsert migrated requests: ${upsertErr.message}`);
  }

  console.log(`[Migrate] Safely migrated ${rows.length} request(s) from ${env.dataFilePath} into Supabase.`);
}

migrate().catch((err) => {
  console.error('[Migrate Error]', err.message);
  process.exit(1);
});
