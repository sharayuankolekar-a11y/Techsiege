const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

const VALID_LANGUAGES = new Set(['en', 'kn', 'hi']);

export function normalizeCommunicationLanguage(language) {
  return VALID_LANGUAGES.has(language) ? language : 'en';
}

async function requestJson(path, options = {}, accessToken = '') {
  const url = `${API_BASE_URL}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch {
    const err = new Error(`Unable to reach communication backend at ${API_BASE_URL}.`);
    err.isNetworkError = true;
    throw err;
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    const err = new Error(`Unexpected response from server (HTTP ${response.status}).`);
    err.status = response.status;
    throw err;
  }

  if (!response.ok || payload?.success === false) {
    const baseMessage =
      payload?.error?.message || `Request failed with status ${response.status}.`;
    const firstDetail = payload?.error?.details?.[0]?.message;
    const err = new Error(firstDetail ? `${baseMessage} (${firstDetail})` : baseMessage);
    err.code = payload?.error?.code || 'API_ERROR';
    err.status = response.status;
    throw err;
  }

  return payload;
}

export async function fetchRequests(params = {}, accessToken = '') {
  const query = new URLSearchParams();
  if (params.status) query.set('status', params.status);
  if (params.category) query.set('category', params.category);
  if (params.search) query.set('search', params.search);

  const suffix = query.toString() ? `?${query.toString()}` : '';
  const payload = await requestJson(`/api/requests${suffix}`, { method: 'GET' }, accessToken);
  return payload.data;
}

export async function createRequest(
  { selectedPictograms = [], customMessage = '', language = 'en' },
  accessToken = ''
) {
  const payload = await requestJson(
    '/api/requests',
    {
      method: 'POST',
      body: JSON.stringify({
        selectedPictograms: selectedPictograms.map((item) => ({
          id: item.id,
          label: item.label,
          category: item.category,
        })),
        customMessage: customMessage.trim(),
        language: normalizeCommunicationLanguage(language),
      }),
    },
    accessToken
  );
  return payload.data.request;
}

export async function respondToRequest(requestId, staffResponse, accessToken = '') {
  const payload = await requestJson(
    `/api/requests/${encodeURIComponent(requestId)}/respond`,
    {
      method: 'PATCH',
      body: JSON.stringify({ staffResponse: staffResponse.trim() }),
    },
    accessToken
  );
  return payload.data.request;
}

export async function confirmRequestUnderstanding(requestId, accessToken = '') {
  const payload = await requestJson(
    `/api/requests/${encodeURIComponent(requestId)}/confirm`,
    { method: 'POST' },
    accessToken
  );
  return payload.data.request;
}

export async function repeatRequestResponse(requestId, accessToken = '') {
  const payload = await requestJson(
    `/api/requests/${encodeURIComponent(requestId)}/repeat`,
    { method: 'POST' },
    accessToken
  );
  return payload.data.request;
}

export async function clarifyRequest(requestId, clarificationNote, accessToken = '') {
  const payload = await requestJson(
    `/api/requests/${encodeURIComponent(requestId)}/clarify`,
    {
      method: 'POST',
      body: JSON.stringify({ clarificationNote: clarificationNote.trim() }),
    },
    accessToken
  );
  return payload.data.request;
}

export async function simplifyRequestResponse(requestId, accessToken = '') {
  return requestJson(
    `/api/requests/${encodeURIComponent(requestId)}/simplify`,
    { method: 'POST' },
    accessToken
  );
}

export async function deleteRequest(requestId, accessToken = '') {
  const payload = await requestJson(
    `/api/requests/${encodeURIComponent(requestId)}`,
    { method: 'DELETE' },
    accessToken
  );
  return payload.data;
}

export async function simplifyTextWithAi({ text, language = 'en', requestId }, accessToken = '') {
  return requestJson(
    '/api/ai/simplify',
    {
      method: 'POST',
      body: JSON.stringify({
        text,
        language: normalizeCommunicationLanguage(language),
        ...(requestId ? { requestId } : {}),
      }),
    },
    accessToken
  );
}

export async function resetDemoSessionRequests(accessToken = '') {
  const payload = await requestJson(
    '/api/requests/reset',
    { method: 'POST' },
    accessToken
  );
  return payload.data;
}
