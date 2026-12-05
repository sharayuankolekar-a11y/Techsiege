const fs = require('fs/promises');
const path = require('path');
const {
  COMMUNICATION_OPTIONS,
  INITIAL_DEMO_REQUESTS,
  QUICK_RESPONSE_TRANSLATIONS,
} = require('../config/constants');
const { env } = require('../config/env');
const { emitEvent } = require('../config/socket');
const { getSupabaseAdmin } = require('../config/supabase');
const groqAiService = require('./groqAiService');
const { AppError } = require('../utils/appError');
const { formatDisplayTime, sanitizeText } = require('../utils/sanitize');

const OPTION_BY_ID = new Map(COMMUNICATION_OPTIONS.map((item) => [item.id, item]));
const MAX_TRANSLATION_CACHE = 300;
const translationCache = new Map();

function getTranslationCacheKey(sourceLang, targetLang, text) {
  return `${sourceLang}->${targetLang}:${text}`;
}

function setCachedTranslation(key, value) {
  if (translationCache.size >= MAX_TRANSLATION_CACHE) {
    const oldestKey = translationCache.keys().next().value;
    if (oldestKey !== undefined) {
      translationCache.delete(oldestKey);
    }
  }
  translationCache.set(key, value);
}

function lookupStaticTranslation(text, sourceLanguage, targetLanguage) {
  const trimmed = (text || '').trim();
  if (!trimmed || sourceLanguage === targetLanguage) {
    return trimmed;
  }

  if (sourceLanguage === 'en' && QUICK_RESPONSE_TRANSLATIONS[trimmed]?.[targetLanguage]) {
    return QUICK_RESPONSE_TRANSLATIONS[trimmed][targetLanguage];
  }

  if (targetLanguage === 'en') {
    for (const [enText, translations] of Object.entries(QUICK_RESPONSE_TRANSLATIONS)) {
      if (translations?.[sourceLanguage] === trimmed) {
        return enText;
      }
    }
  }

  for (const option of COMMUNICATION_OPTIONS) {
    const sourceText =
      option.translations?.[sourceLanguage] || (sourceLanguage === 'en' ? option.label : '');
    if (sourceText === trimmed) {
      return option.translations?.[targetLanguage] || (targetLanguage === 'en' ? option.label : '');
    }
  }

  return '';
}

async function translateWithCache({ text, sourceLanguage = 'auto', targetLanguage = 'en' }) {
  const clean = sanitizeText(text, 1000);
  if (!clean || sourceLanguage === targetLanguage) {
    return { text: clean, status: 'success' };
  }

  const staticHit = lookupStaticTranslation(clean, sourceLanguage, targetLanguage);
  if (staticHit) {
    return { text: staticHit, status: 'success' };
  }

  const cacheKey = getTranslationCacheKey(sourceLanguage, targetLanguage, clean);
  if (translationCache.has(cacheKey)) {
    return { text: translationCache.get(cacheKey), status: 'success' };
  }

  if (!groqAiService.isAiConfigured()) {
    return { text: '', status: 'unavailable' };
  }

  try {
    const result = await groqAiService.translateText({
      text: clean,
      sourceLanguage,
      targetLanguage,
    });
    const translated = sanitizeText(result?.translatedText || '', 1500);
    if (!translated) {
      return { text: '', status: 'unavailable' };
    }
    setCachedTranslation(cacheKey, translated);
    return { text: translated, status: 'success' };
  } catch {
    return { text: '', status: 'unavailable' };
  }
}

async function enrichRequestTranslations(request) {
  if (!request) return request;

  const lang = request.language || 'en';
  const pictograms = Array.isArray(request.selectedPictograms) ? request.selectedPictograms : [];

  const nativePictogramLabels = pictograms
    .map((pic) => OPTION_BY_ID.get(pic.id)?.translations?.[lang] || pic.label)
    .filter(Boolean);
  const englishPictogramLabels = pictograms
    .map((pic) => OPTION_BY_ID.get(pic.id)?.label || pic.label)
    .filter(Boolean);

  let originalMessage = request.message || '';
  let translatedForStaff = '';
  let requestTranslationStatus = 'not_needed';
  let translatedStaffResponse = '';
  let staffResponseTranslationStatus = 'not_needed';
  let clarificationTranslatedForStaff = '';
  let clarificationTranslationStatus = 'not_needed';

  if (lang !== 'en') {
    const nativeParts = [...nativePictogramLabels];
    if (request.customMessage) {
      nativeParts.push(request.customMessage);
    }
    if (nativeParts.length > 0) {
      originalMessage = nativeParts.join(' ');
    }

    if (request.customMessage) {
      const translatedCustomResult = await translateWithCache({
        text: request.customMessage,
        sourceLanguage: lang,
        targetLanguage: 'en',
      });
      if (translatedCustomResult.status === 'success' && translatedCustomResult.text) {
        translatedForStaff = [...englishPictogramLabels, translatedCustomResult.text].join(' ');
        requestTranslationStatus = 'success';
      } else {
        translatedForStaff = '';
        requestTranslationStatus = 'unavailable';
      }
    } else if (englishPictogramLabels.length > 0) {
      translatedForStaff = englishPictogramLabels.join(' ');
      requestTranslationStatus = 'success';
    } else if (request.message) {
      const messageResult = await translateWithCache({
        text: request.message,
        sourceLanguage: lang,
        targetLanguage: 'en',
      });
      translatedForStaff = messageResult.status === 'success' ? messageResult.text : '';
      requestTranslationStatus = messageResult.status;
    }

    if (request.staffResponse) {
      const staffResponseResult = await translateWithCache({
        text: request.staffResponse,
        sourceLanguage: 'en',
        targetLanguage: lang,
      });
      translatedStaffResponse =
        staffResponseResult.status === 'success' ? staffResponseResult.text : '';
      staffResponseTranslationStatus = staffResponseResult.status;
    }

    if (request.clarificationNote) {
      const clarificationResult = await translateWithCache({
        text: request.clarificationNote,
        sourceLanguage: lang,
        targetLanguage: 'en',
      });
      clarificationTranslatedForStaff =
        clarificationResult.status === 'success' ? clarificationResult.text : '';
      clarificationTranslationStatus = clarificationResult.status;
    }
  }

  const repeatRequested = Boolean(
    request.confirmationMessage && /repeat/i.test(request.confirmationMessage)
  );

  return {
    ...request,
    originalMessage,
    translatedForStaff,
    requestTranslationStatus,
    translatedStaffResponse,
    translatedResponseLanguage: translatedStaffResponse ? lang : '',
    staffResponseTranslationStatus,
    clarificationTranslatedForStaff,
    clarificationTranslationStatus,
    repeatRequested,
  };
}

let state = {
  initialized: false,
  nextCounter: 1043,
  requests: [],
};

// Serialize disk writes for isolated test-suite storage
let writeQueue = Promise.resolve();

function formatDisplayTimestamp(isoString, fallbackLabel = '') {
  if (!isoString) return fallbackLabel || formatDisplayTime();
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return fallbackLabel || formatDisplayTime();
  }
  return parsed.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function handleSupabaseError(err, actionLabel) {
  const code = err?.code || '';
  const msg = err?.message || 'Unknown Supabase error';
  if (
    code === '42P01' ||
    code === 'PGRST205' ||
    /relation ".*" does not exist/i.test(msg) ||
    /could not find the table/i.test(msg)
  ) {
    throw new AppError(
      'Supabase database tables are not created yet. Run supabase/migrations/001_initial_schema_and_rls.sql in your Supabase SQL Editor.',
      503,
      'DATABASE_SCHEMA_MISSING'
    );
  }
  if (code === '42501' || /permission denied/i.test(msg)) {
    throw new AppError(
      `Supabase database permission error during ${actionLabel} (${msg}). Run supabase/migrations/002_grant_table_privileges.sql in your Supabase SQL Editor.`,
      503,
      'DATABASE_PERMISSION_DENIED'
    );
  }
  throw new AppError(
    `Database error during ${actionLabel} (${code || 'DB_ERROR'}): ${msg}`,
    500,
    'DATABASE_ERROR'
  );
}

function ensureSupabaseOrTestMode() {
  if (!env.supabaseConfigured && !env.isTest) {
    throw new AppError(
      'Supabase database is not configured on the backend server. Configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env.',
      503,
      'SUPABASE_NOT_CONFIGURED'
    );
  }
}

function assertAuthorizedActor(actor) {
  if (!actor || !actor.id || !['patient', 'staff'].includes(actor.role)) {
    throw new AppError(
      'Authentication required. Please sign in with an authorised Google account.',
      401,
      'AUTH_REQUIRED'
    );
  }
}

function assertCanAccessRequest(request, actor) {
  assertAuthorizedActor(actor);
  if (actor.role === 'staff') {
    return;
  }
  if (request.patientId !== actor.id) {
    throw new AppError(
      'Access denied. Patients can only access their own communication requests.',
      403,
      'FORBIDDEN_OWNERSHIP'
    );
  }
}

function mapDbRowToRequest(row) {
  return {
    id: row.id,
    patientId: row.patient_id,
    message: row.message,
    customMessage: row.custom_message || '',
    selectedPictograms: Array.isArray(row.selected_pictograms)
      ? row.selected_pictograms
      : [],
    category: row.category || 'General Assistance',
    language: row.language || 'en',
    createdAt: row.is_demo_sample
      ? 'Sample'
      : formatDisplayTimestamp(row.created_at),
    createdAtIso: row.created_at,
    deliveryStage: row.delivery_stage || 'waiting',
    status: row.status || 'pending',
    staffResponse: row.staff_response || '',
    respondedBy: row.responded_by || null,
    respondedAt: row.responded_at ? formatDisplayTimestamp(row.responded_at) : null,
    respondedAtIso: row.responded_at || null,
    patientFeedback: row.patient_feedback || null,
    confirmationMessage: row.confirmation_message || '',
    simplifiedExplanation: row.simplified_explanation || '',
    explanationSource: row.explanation_source || '',
    clarificationNote: row.clarification_note || '',
    isDemoSample: Boolean(row.is_demo_sample),
  };
}

function cloneInitialRequests() {
  return INITIAL_DEMO_REQUESTS.map((item) => ({
    ...item,
    patientId: item.patientId || null,
    respondedBy: item.respondedBy || null,
    selectedPictograms: (item.selectedPictograms || []).map((pic) => ({ ...pic })),
  }));
}

function computeNextCounter(requests) {
  let maxNumber = 1042;
  for (const item of requests) {
    const match = /^REQ-(\d+)$/i.exec(item.id || '');
    if (match) {
      const num = Number.parseInt(match[1], 10);
      if (num > maxNumber) {
        maxNumber = num;
      }
    }
  }
  return maxNumber + 1;
}

async function persistToDisk() {
  const payload = JSON.stringify(
    {
      nextCounter: state.nextCounter,
      requests: state.requests,
    },
    null,
    2
  );

  writeQueue = writeQueue.then(async () => {
    const dir = path.dirname(env.dataFilePath);
    await fs.mkdir(dir, { recursive: true });
    const tempPath = `${env.dataFilePath}.tmp`;
    await fs.writeFile(tempPath, payload, 'utf8');
    await fs.rename(tempPath, env.dataFilePath);
  });

  await writeQueue;
}

async function initStore() {
  if (env.supabaseConfigured) {
    state.initialized = true;
    return;
  }

  if (!env.isTest) {
    return;
  }

  if (state.initialized) {
    return;
  }

  try {
    const raw = await fs.readFile(env.dataFilePath, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.requests)) {
      state.requests = parsed.requests;
      state.nextCounter = Number.isInteger(parsed.nextCounter)
        ? parsed.nextCounter
        : computeNextCounter(parsed.requests);
      state.initialized = true;
      return;
    }
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.warn(
        `[RequestStore] Could not read test store (${err.message}). Re-seeding test data.`
      );
    }
  }

  state.requests = cloneInitialRequests();
  state.nextCounter = computeNextCounter(state.requests);
  state.initialized = true;
  await persistToDisk();
}

async function ensureInitialized() {
  ensureSupabaseOrTestMode();
  if (!state.initialized) {
    await initStore();
  }
}

function normalizeSelectedPictograms(rawPictograms = []) {
  const seenIds = new Set();
  const normalized = [];

  for (const item of rawPictograms) {
    const id = sanitizeText(typeof item === 'string' ? item : item.id, 64);
    if (!id || seenIds.has(id)) continue;
    seenIds.add(id);

    const canonical = OPTION_BY_ID.get(id);
    if (canonical) {
      normalized.push({
        id: canonical.id,
        label: canonical.label,
        category: canonical.category,
      });
    } else if (typeof item === 'object') {
      normalized.push({
        id,
        label: sanitizeText(item.label, 200),
        category: sanitizeText(item.category || 'General Assistance', 100),
      });
    }
  }

  return normalized;
}

function inferCategory(selectedPictograms, customMessage) {
  if (selectedPictograms.some((item) => item.id === 'in-pain')) {
    return 'Urgent Medical';
  }
  if (selectedPictograms.some((item) => item.id === 'need-register')) {
    return 'Registration';
  }
  if (selectedPictograms.some((item) => item.id === 'need-interpreter')) {
    return 'Language Support';
  }
  if (selectedPictograms.some((item) => item.id === 'show-where-to-go')) {
    return 'Wayfinding';
  }
  if (selectedPictograms.length > 0 && selectedPictograms[0].category) {
    return selectedPictograms[0].category;
  }
  if (customMessage.toLowerCase().includes('register')) {
    return 'Registration';
  }
  return 'General Assistance';
}

function buildConfirmationMessage(responseText) {
  if (!responseText) {
    return 'Thank you. Your confirmation has been shared with hospital staff.';
  }

  const normalized = responseText.toLowerCase();
  const counterMatch = responseText.match(/counter\s*(?:number\s*)?(\d+)/i);

  if (counterMatch) {
    return `Thank you. Your next step is to proceed to registration counter number ${counterMatch[1]}.`;
  }
  if (normalized.includes('registration counter')) {
    return 'Thank you. Your next step is to proceed to the registration counter.';
  }
  if (normalized.includes('wait here')) {
    return 'Thank you. Please wait comfortably here — staff know you are ready.';
  }
  return `Thank you. Confirmed next step: ${responseText}`;
}

function computeStats(requestsList) {
  const total = requestsList.length;
  const pending = requestsList.filter((r) => r.status === 'pending').length;
  const responded = requestsList.filter((r) => r.status === 'responded').length;
  return { total, pending, responded };
}

function applyListFilters(requestsList, { status = 'all', category, search } = {}) {
  let filtered = requestsList;

  if (status === 'pending' || status === 'responded') {
    filtered = filtered.filter((item) => item.status === status);
  }

  if (category) {
    const normalizedCategory = category.toLowerCase();
    filtered = filtered.filter(
      (item) => (item.category || '').toLowerCase() === normalizedCategory
    );
  }

  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (item) =>
        (item.id || '').toLowerCase().includes(q) ||
        (item.message || '').toLowerCase().includes(q) ||
        (item.staffResponse || '').toLowerCase().includes(q)
    );
  }

  return filtered;
}

async function listRequests({ status = 'all', category, search } = {}, actor) {
  assertAuthorizedActor(actor);
  await ensureInitialized();

  if (env.supabaseConfigured) {
    const supabase = getSupabaseAdmin();
    let query = supabase
      .from('communication_requests')
      .select('*')
      .order('created_at', { ascending: false });

    if (actor.role === 'patient') {
      query = query.eq('patient_id', actor.id);
    }

    const { data, error } = await query;
    if (error) {
      handleSupabaseError(error, 'listing communication requests');
    }

    const mapped = (data || []).map(mapDbRowToRequest);
    const filtered = applyListFilters(mapped, { status, category, search });
    const enriched = await Promise.all(filtered.map(enrichRequestTranslations));
    return {
      requests: enriched,
      stats: computeStats(mapped),
    };
  }

  const scoped =
    actor.role === 'staff'
      ? state.requests
      : state.requests.filter((item) => item.patientId === actor.id);

  const filtered = applyListFilters(scoped, { status, category, search });
  const enriched = await Promise.all(filtered.map(enrichRequestTranslations));
  return {
    requests: enriched,
    stats: computeStats(scoped),
  };
}

async function getRequestById(id, actor) {
  assertAuthorizedActor(actor);
  await ensureInitialized();

  if (env.supabaseConfigured) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('communication_requests')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      handleSupabaseError(error, 'fetching request');
    }
    if (!data) {
      throw new AppError(`Request "${id}" was not found.`, 404, 'REQUEST_NOT_FOUND');
    }

    const mapped = mapDbRowToRequest(data);
    assertCanAccessRequest(mapped, actor);
    return enrichRequestTranslations(mapped);
  }

  const request = state.requests.find((item) => item.id === id);
  if (!request) {
    throw new AppError(`Request "${id}" was not found.`, 404, 'REQUEST_NOT_FOUND');
  }
  assertCanAccessRequest(request, actor);
  return enrichRequestTranslations(request);
}

async function createRequest(
  { selectedPictograms = [], customMessage = '', language = 'en' },
  actor
) {
  assertAuthorizedActor(actor);
  if (actor.role !== 'patient') {
    throw new AppError(
      'Only authorised patient accounts can create patient communication requests.',
      403,
      'FORBIDDEN_ROLE'
    );
  }
  await ensureInitialized();

  const normalizedPictograms = normalizeSelectedPictograms(selectedPictograms);
  const sanitizedCustom = sanitizeText(customMessage, 400);

  const combinedParts = normalizedPictograms.map((item) => item.label);
  if (sanitizedCustom) {
    combinedParts.push(sanitizedCustom);
  }

  if (combinedParts.length === 0) {
    throw new AppError(
      'Request must include at least one pictogram or a custom message.',
      400,
      'EMPTY_REQUEST'
    );
  }

  const message = combinedParts.join(' ');
  const category = inferCategory(normalizedPictograms, sanitizedCustom);

  if (env.supabaseConfigured) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('communication_requests')
      .insert({
        patient_id: actor.id,
        message,
        custom_message: sanitizedCustom,
        selected_pictograms: normalizedPictograms,
        category,
        language,
        delivery_stage: 'waiting',
        status: 'pending',
        staff_response: '',
        patient_feedback: null,
        confirmation_message: '',
        simplified_explanation: '',
        explanation_source: '',
        clarification_note: '',
        is_demo_sample: false,
      })
      .select('*')
      .single();

    if (error) {
      handleSupabaseError(error, 'creating request');
    }

    const created = await enrichRequestTranslations(mapDbRowToRequest(data));
    emitEvent('request:created', { request: created }, created.patientId);
    return created;
  }

  const id = `REQ-${state.nextCounter}`;
  state.nextCounter += 1;

  const newRequest = {
    id,
    patientId: actor.id,
    message,
    customMessage: sanitizedCustom,
    selectedPictograms: normalizedPictograms,
    category,
    language,
    createdAt: formatDisplayTime(),
    createdAtIso: new Date().toISOString(),
    status: 'pending',
    deliveryStage: 'waiting',
    staffResponse: '',
    respondedBy: null,
    respondedAt: null,
    patientFeedback: null,
    confirmationMessage: '',
    simplifiedExplanation: '',
    explanationSource: '',
    clarificationNote: '',
    isDemoSample: false,
  };

  state.requests = [newRequest, ...state.requests];
  await persistToDisk();

  const enrichedNewRequest = await enrichRequestTranslations(newRequest);
  emitEvent('request:created', { request: enrichedNewRequest, stats: computeStats(state.requests) }, enrichedNewRequest.patientId);
  return enrichedNewRequest;
}

async function respondToRequest(id, { staffResponse }, actor) {
  assertAuthorizedActor(actor);
  if (actor.role !== 'staff') {
    throw new AppError(
      'Only authorised staff accounts can respond to patient requests.',
      403,
      'FORBIDDEN_ROLE'
    );
  }
  await ensureInitialized();

  const sanitizedResponse = sanitizeText(staffResponse, 1000);
  if (!sanitizedResponse) {
    throw new AppError('Staff response cannot be empty.', 400, 'EMPTY_RESPONSE');
  }

  if (env.supabaseConfigured) {
    await getRequestById(id, actor);
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('communication_requests')
      .update({
        status: 'responded',
        delivery_stage: 'received',
        staff_response: sanitizedResponse,
        responded_by: actor.id,
        responded_at: new Date().toISOString(),
        patient_feedback: null,
        confirmation_message: '',
        simplified_explanation: '',
        explanation_source: '',
      })
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      handleSupabaseError(error, 'saving staff response');
    }

    const updated = await enrichRequestTranslations(mapDbRowToRequest(data));
    emitEvent('request:updated', { request: updated }, updated.patientId);
    return updated;
  }

  const index = state.requests.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new AppError(`Request "${id}" was not found.`, 404, 'REQUEST_NOT_FOUND');
  }

  const updated = {
    ...state.requests[index],
    status: 'responded',
    deliveryStage: 'received',
    staffResponse: sanitizedResponse,
    respondedBy: actor.id,
    respondedAt: formatDisplayTime(),
    respondedAtIso: new Date().toISOString(),
    patientFeedback: null,
    confirmationMessage: '',
    simplifiedExplanation: '',
    explanationSource: '',
  };

  state.requests[index] = updated;
  await persistToDisk();

  const enrichedUpdated = await enrichRequestTranslations(updated);
  emitEvent('request:updated', { request: enrichedUpdated, stats: computeStats(state.requests) }, enrichedUpdated.patientId);
  return enrichedUpdated;
}

async function confirmUnderstanding(id, actor) {
  assertAuthorizedActor(actor);
  if (actor.role !== 'patient') {
    throw new AppError(
      'Only the owning patient can confirm understanding.',
      403,
      'FORBIDDEN_ROLE'
    );
  }

  const existing = await getRequestById(id, actor);
  if (!existing.staffResponse) {
    throw new AppError(
      'Cannot confirm understanding before staff has sent a response.',
      400,
      'NO_STAFF_RESPONSE'
    );
  }

  const confirmationMessage = buildConfirmationMessage(existing.staffResponse);

  if (env.supabaseConfigured) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('communication_requests')
      .update({
        patient_feedback: 'understood',
        confirmation_message: confirmationMessage,
      })
      .eq('id', id)
      .eq('patient_id', actor.id)
      .select('*')
      .single();

    if (error) {
      handleSupabaseError(error, 'confirming patient understanding');
    }

    const updated = await enrichRequestTranslations(mapDbRowToRequest(data));
    emitEvent('request:updated', { request: updated }, updated.patientId);
    return updated;
  }

  const index = state.requests.findIndex((item) => item.id === id);
  const updated = {
    ...state.requests[index],
    patientFeedback: 'understood',
    confirmationMessage,
  };

  state.requests[index] = updated;
  await persistToDisk();

  const enrichedUpdated = await enrichRequestTranslations(updated);
  emitEvent('request:updated', { request: enrichedUpdated, stats: computeStats(state.requests) }, enrichedUpdated.patientId);
  return enrichedUpdated;
}

async function requestRepeat(id, actor) {
  assertAuthorizedActor(actor);
  if (actor.role !== 'patient') {
    throw new AppError(
      'Only the owning patient can request repeat playback.',
      403,
      'FORBIDDEN_ROLE'
    );
  }

  const existing = await getRequestById(id, actor);
  if (!existing.staffResponse) {
    throw new AppError(
      'Cannot request repeat before staff has sent a response.',
      400,
      'NO_STAFF_RESPONSE'
    );
  }

  const repeatMessage =
    existing.patientFeedback === 'understood' && existing.confirmationMessage
      ? `${existing.confirmationMessage.replace(/\s*\(Repeat replayed\)$/i, '')} (Repeat replayed)`
      : 'Visitor requested repeat / audio replay of staff response.';

  if (env.supabaseConfigured) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('communication_requests')
      .update({
        confirmation_message: repeatMessage,
      })
      .eq('id', id)
      .eq('patient_id', actor.id)
      .select('*')
      .single();

    if (error) {
      handleSupabaseError(error, 'recording repeat request');
    }

    const updated = await enrichRequestTranslations(mapDbRowToRequest(data));
    emitEvent('request:updated', { request: updated }, updated.patientId);
    return updated;
  }

  const index = state.requests.findIndex((item) => item.id === id);
  const updated = {
    ...state.requests[index],
    confirmationMessage: repeatMessage,
  };

  state.requests[index] = updated;
  await persistToDisk();

  const enrichedUpdated = await enrichRequestTranslations(updated);
  emitEvent('request:updated', { request: enrichedUpdated, stats: computeStats(state.requests) }, enrichedUpdated.patientId);
  return enrichedUpdated;
}

async function submitClarification(id, { clarificationNote }, actor) {
  assertAuthorizedActor(actor);
  if (actor.role !== 'patient') {
    throw new AppError(
      'Only the owning patient can submit a clarification.',
      403,
      'FORBIDDEN_ROLE'
    );
  }

  const sanitizedNote = sanitizeText(clarificationNote, 500);
  if (!sanitizedNote) {
    throw new AppError('Clarification note cannot be empty.', 400, 'EMPTY_CLARIFICATION');
  }

  const existing = await getRequestById(id, actor);
  const nextMessage = `${existing.message} — Clarification: ${sanitizedNote}`;

  if (env.supabaseConfigured) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('communication_requests')
      .update({
        message: nextMessage,
        clarification_note: sanitizedNote,
        status: 'pending',
        delivery_stage: 'waiting',
        patient_feedback: 'clarification_requested',
        confirmation_message: '',
      })
      .eq('id', id)
      .eq('patient_id', actor.id)
      .select('*')
      .single();

    if (error) {
      handleSupabaseError(error, 'submitting clarification');
    }

    const updated = await enrichRequestTranslations(mapDbRowToRequest(data));
    emitEvent('request:updated', { request: updated }, updated.patientId);
    return updated;
  }

  const index = state.requests.findIndex((item) => item.id === id);
  const updated = {
    ...state.requests[index],
    message: nextMessage,
    clarificationNote: sanitizedNote,
    status: 'pending',
    deliveryStage: 'waiting',
    patientFeedback: 'clarification_requested',
    confirmationMessage: '',
  };

  state.requests[index] = updated;
  await persistToDisk();

  const enrichedUpdated = await enrichRequestTranslations(updated);
  emitEvent('request:updated', { request: enrichedUpdated, stats: computeStats(state.requests) }, enrichedUpdated.patientId);
  return enrichedUpdated;
}

async function saveSimplifiedExplanation(
  id,
  { simplifiedExplanation, explanationSource = 'backend-ai' },
  actor
) {
  assertAuthorizedActor(actor);
  await getRequestById(id, actor);
  const cleanExplanation = sanitizeText(simplifiedExplanation, 2000);

  if (env.supabaseConfigured) {
    const supabase = getSupabaseAdmin();
    let query = supabase
      .from('communication_requests')
      .update({
        simplified_explanation: cleanExplanation,
        explanation_source: explanationSource,
      })
      .eq('id', id);

    if (actor.role === 'patient') {
      query = query.eq('patient_id', actor.id);
    }

    const { data, error } = await query.select('*').single();
    if (error) {
      handleSupabaseError(error, 'saving simplified explanation');
    }

    const updated = await enrichRequestTranslations(mapDbRowToRequest(data));
    emitEvent('request:updated', { request: updated }, updated.patientId);
    return updated;
  }

  const index = state.requests.findIndex((item) => item.id === id);
  const updated = {
    ...state.requests[index],
    simplifiedExplanation: cleanExplanation,
    explanationSource,
  };

  state.requests[index] = updated;
  await persistToDisk();

  const enrichedUpdated = await enrichRequestTranslations(updated);
  emitEvent('request:updated', { request: enrichedUpdated, stats: computeStats(state.requests) }, enrichedUpdated.patientId);
  return enrichedUpdated;
}

async function deleteRequest(id, actor) {
  assertAuthorizedActor(actor);
  if (actor.role !== 'patient') {
    throw new AppError(
      'Only the owning patient can delete their communication request.',
      403,
      'FORBIDDEN_ROLE'
    );
  }
  const existing = await getRequestById(id, actor);

  if (env.supabaseConfigured) {
    const supabase = getSupabaseAdmin();
    const { data: deletedRows, error } = await supabase
      .from('communication_requests')
      .delete()
      .eq('id', id)
      .eq('patient_id', actor.id)
      .select('id');
    if (error) {
      handleSupabaseError(error, 'deleting request');
    }
    if (!deletedRows || deletedRows.length === 0) {
      throw new AppError(`Request "${id}" could not be deleted.`, 404, 'REQUEST_NOT_FOUND');
    }

    translationCache.clear();
    emitEvent('request:deleted', { id: existing.id }, existing.patientId);
    return existing;
  }

  const index = state.requests.findIndex((item) => item.id === id);
  const [removed] = state.requests.splice(index, 1);
  await persistToDisk();

  translationCache.clear();
  emitEvent('request:deleted', { id: removed.id, stats: computeStats(state.requests) }, removed.patientId);
  return removed;
}

async function resetSession(actor) {
  assertAuthorizedActor(actor);
  if (actor.role !== 'staff') {
    throw new AppError(
      'Only authorised staff accounts can reset the demo session.',
      403,
      'FORBIDDEN_ROLE'
    );
  }
  await ensureInitialized();

  if (env.supabaseConfigured) {
    const supabase = getSupabaseAdmin();
    // Preserve genuine user requests; only refresh demo sample rows safely.
    const { error: delErr } = await supabase
      .from('communication_requests')
      .delete()
      .eq('is_demo_sample', true);
    if (delErr) {
      handleSupabaseError(delErr, 'resetting demo samples');
    }

    const primaryPatientEmail = env.authorizedPatientEmails?.[0] || '';
    const { data: patientProfile } = primaryPatientEmail
      ? await supabase
          .from('profiles')
          .select('id')
          .eq('email', primaryPatientEmail)
          .maybeSingle()
      : { data: null };

    if (patientProfile?.id && INITIAL_DEMO_REQUESTS[0]) {
      const sample = INITIAL_DEMO_REQUESTS[0];
      await supabase.from('communication_requests').upsert(
        {
          id: sample.id,
          patient_id: patientProfile.id,
          message: sample.message,
          custom_message: sample.customMessage || '',
          selected_pictograms: sample.selectedPictograms || [],
          category: sample.category || 'Registration',
          language: sample.language || 'en',
          delivery_stage: 'waiting',
          status: 'pending',
          staff_response: '',
          patient_feedback: null,
          confirmation_message: '',
          simplified_explanation: '',
          explanation_source: '',
          clarification_note: '',
          is_demo_sample: true,
        },
        { onConflict: 'id' }
      );
    }

    const result = await listRequests({}, actor);
    emitEvent('session:reset', result);
    return result;
  }

  state.requests = cloneInitialRequests();
  state.nextCounter = computeNextCounter(state.requests);
  state.initialized = true;
  await persistToDisk();

  const stats = computeStats(state.requests);
  emitEvent('session:reset', { requests: state.requests, stats });
  return { requests: state.requests, stats };
}

function getStorageInfo() {
  if (env.supabaseConfigured) {
    return {
      type: 'supabase-postgres',
      filePath: null,
      initialized: true,
      requestCount: null,
    };
  }

  return {
    type: env.isTest ? 'json-file-test' : 'unconfigured',
    filePath: env.isTest ? env.dataFilePath : null,
    initialized: state.initialized,
    requestCount: state.requests.length,
  };
}

module.exports = {
  initStore,
  listRequests,
  getRequestById,
  createRequest,
  respondToRequest,
  confirmUnderstanding,
  requestRepeat,
  submitClarification,
  saveSimplifiedExplanation,
  deleteRequest,
  resetSession,
  getStorageInfo,
  translateWithCache,
};
