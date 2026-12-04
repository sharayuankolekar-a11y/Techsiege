const fs = require('fs/promises');
const path = require('path');
const {
  COMMUNICATION_OPTIONS,
  INITIAL_DEMO_REQUESTS,
} = require('../config/constants');
const { env } = require('../config/env');
const { emitEvent } = require('../config/socket');
const { AppError } = require('../utils/appError');
const { formatDisplayTime, sanitizeText } = require('../utils/sanitize');

const OPTION_BY_ID = new Map(COMMUNICATION_OPTIONS.map((item) => [item.id, item]));

let state = {
  initialized: false,
  nextCounter: 1043,
  requests: [],
};

// Serialize disk writes so concurrent API calls never interleave writes
let writeQueue = Promise.resolve();

function cloneInitialRequests() {
  return INITIAL_DEMO_REQUESTS.map((item) => ({
    ...item,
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
        `[RequestStore] Could not read existing store (${err.message}). Re-seeding initial demo data.`
      );
    }
  }

  state.requests = cloneInitialRequests();
  state.nextCounter = computeNextCounter(state.requests);
  state.initialized = true;
  await persistToDisk();
}

async function ensureInitialized() {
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

async function listRequests({ status = 'all', category, search } = {}) {
  await ensureInitialized();

  let filtered = state.requests;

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

  return {
    requests: filtered,
    stats: computeStats(state.requests),
  };
}

async function getRequestById(id) {
  await ensureInitialized();
  const request = state.requests.find((item) => item.id === id);
  if (!request) {
    throw new AppError(`Request "${id}" was not found.`, 404, 'REQUEST_NOT_FOUND');
  }
  return request;
}

async function createRequest({ selectedPictograms = [], customMessage = '', language = 'en' }) {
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

  const id = `REQ-${state.nextCounter}`;
  state.nextCounter += 1;

  const newRequest = {
    id,
    message: combinedParts.join(' '),
    customMessage: sanitizedCustom,
    selectedPictograms: normalizedPictograms,
    category: inferCategory(normalizedPictograms, sanitizedCustom),
    language,
    createdAt: formatDisplayTime(),
    createdAtIso: new Date().toISOString(),
    status: 'pending',
    deliveryStage: 'waiting',
    staffResponse: '',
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

  emitEvent('request:created', { request: newRequest, stats: computeStats(state.requests) });
  return newRequest;
}

async function respondToRequest(id, { staffResponse }) {
  await ensureInitialized();
  const index = state.requests.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new AppError(`Request "${id}" was not found.`, 404, 'REQUEST_NOT_FOUND');
  }

  const sanitizedResponse = sanitizeText(staffResponse, 1000);
  if (!sanitizedResponse) {
    throw new AppError('Staff response cannot be empty.', 400, 'EMPTY_RESPONSE');
  }

  const updated = {
    ...state.requests[index],
    status: 'responded',
    deliveryStage: 'received',
    staffResponse: sanitizedResponse,
    respondedAt: formatDisplayTime(),
    respondedAtIso: new Date().toISOString(),
    patientFeedback: null,
    confirmationMessage: '',
    simplifiedExplanation: '',
    explanationSource: '',
  };

  state.requests[index] = updated;
  await persistToDisk();

  emitEvent('request:updated', { request: updated, stats: computeStats(state.requests) });
  return updated;
}

async function confirmUnderstanding(id) {
  await ensureInitialized();
  const index = state.requests.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new AppError(`Request "${id}" was not found.`, 404, 'REQUEST_NOT_FOUND');
  }

  const existing = state.requests[index];
  if (!existing.staffResponse) {
    throw new AppError(
      'Cannot confirm understanding before staff has sent a response.',
      400,
      'NO_STAFF_RESPONSE'
    );
  }

  const updated = {
    ...existing,
    patientFeedback: 'understood',
    confirmationMessage: buildConfirmationMessage(existing.staffResponse),
  };

  state.requests[index] = updated;
  await persistToDisk();

  emitEvent('request:updated', { request: updated, stats: computeStats(state.requests) });
  return updated;
}

async function submitClarification(id, { clarificationNote }) {
  await ensureInitialized();
  const index = state.requests.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new AppError(`Request "${id}" was not found.`, 404, 'REQUEST_NOT_FOUND');
  }

  const sanitizedNote = sanitizeText(clarificationNote, 500);
  if (!sanitizedNote) {
    throw new AppError('Clarification note cannot be empty.', 400, 'EMPTY_CLARIFICATION');
  }

  const existing = state.requests[index];
  const updated = {
    ...existing,
    message: `${existing.message} — Clarification: ${sanitizedNote}`,
    clarificationNote: sanitizedNote,
    status: 'pending',
    deliveryStage: 'waiting',
    patientFeedback: 'clarification_requested',
    confirmationMessage: '',
  };

  state.requests[index] = updated;
  await persistToDisk();

  emitEvent('request:updated', { request: updated, stats: computeStats(state.requests) });
  return updated;
}

async function saveSimplifiedExplanation(id, { simplifiedExplanation, explanationSource = 'backend-ai' }) {
  await ensureInitialized();
  const index = state.requests.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new AppError(`Request "${id}" was not found.`, 404, 'REQUEST_NOT_FOUND');
  }

  const updated = {
    ...state.requests[index],
    simplifiedExplanation: sanitizeText(simplifiedExplanation, 2000),
    explanationSource,
  };

  state.requests[index] = updated;
  await persistToDisk();

  emitEvent('request:updated', { request: updated, stats: computeStats(state.requests) });
  return updated;
}

async function deleteRequest(id) {
  await ensureInitialized();
  const index = state.requests.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new AppError(`Request "${id}" was not found.`, 404, 'REQUEST_NOT_FOUND');
  }

  const [removed] = state.requests.splice(index, 1);
  await persistToDisk();

  emitEvent('request:deleted', { id: removed.id, stats: computeStats(state.requests) });
  return removed;
}

async function resetSession() {
  state.requests = cloneInitialRequests();
  state.nextCounter = computeNextCounter(state.requests);
  state.initialized = true;
  await persistToDisk();

  const stats = computeStats(state.requests);
  emitEvent('session:reset', { requests: state.requests, stats });
  return { requests: state.requests, stats };
}

function getStorageInfo() {
  return {
    type: 'json-file',
    filePath: env.dataFilePath,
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
  submitClarification,
  saveSimplifiedExplanation,
  deleteRequest,
  resetSession,
  getStorageInfo,
};
