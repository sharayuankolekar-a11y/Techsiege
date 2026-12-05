const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function parsePositiveInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseOrigins(rawOrigins) {
  if (!rawOrigins || !rawOrigins.trim()) {
    return [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'https://sharayuankolekar-a11y-techsiege.onrender.com',
    ];
  }
  return rawOrigins
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

function cleanConfigValue(rawValue, placeholderPatterns = []) {
  const value = (rawValue || '').trim();
  if (!value) return '';
  const lower = value.toLowerCase();
  for (const pattern of placeholderPatterns) {
    if (lower === pattern.toLowerCase() || lower.startsWith(pattern.toLowerCase())) {
      return '';
    }
  }
  return value;
}

function parseAuthorizedEmails(rawValue, placeholderPatterns = []) {
  if (!rawValue || typeof rawValue !== 'string') {
    return [];
  }
  const seen = new Set();
  const emails = [];
  for (const part of rawValue.split(',')) {
    const cleaned = cleanConfigValue(part, placeholderPatterns).toLowerCase();
    if (!cleaned || seen.has(cleaned)) {
      continue;
    }
    seen.add(cleaned);
    emails.push(cleaned);
  }
  return emails;
}

const groqApiKey = cleanConfigValue(process.env.GROQ_API_KEY, [
  'your_groq_api_key_here',
  'gsk_your_',
]);

const supabaseUrl = cleanConfigValue(process.env.SUPABASE_URL, [
  'your_supabase_url_here',
  'https://your-project-ref.supabase.co',
]);

const supabaseServiceRoleKey = cleanConfigValue(
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY,
  [
    'your_supabase_service_role_key_here',
    'sb_secret_your_',
    'eyj_your_',
  ]
);

const authorizedPatientEmails = parseAuthorizedEmails(
  process.env.AUTHORIZED_PATIENT_EMAIL,
  ['your_authorized_patient_email_here']
);

const authorizedStaffEmails = parseAuthorizedEmails(
  process.env.AUTHORIZED_STAFF_EMAIL,
  ['your_authorized_staff_email_here']
);

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
  port: parsePositiveInt(process.env.PORT, 5000),
  clientOrigins: parseOrigins(process.env.CLIENT_ORIGIN),
  groqApiKey,
  groqModel: (process.env.GROQ_MODEL || 'openai/gpt-oss-120b').trim(),
  supabaseUrl,
  supabaseServiceRoleKey,
  supabaseConfigured: Boolean(supabaseUrl && supabaseServiceRoleKey),
  authorizedPatientEmails,
  authorizedStaffEmails,
  rateLimitWindowMs: parsePositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  rateLimitMax: parsePositiveInt(process.env.RATE_LIMIT_MAX, 1200),
  aiRateLimitMax: parsePositiveInt(process.env.AI_RATE_LIMIT_MAX, 30),
  dataFilePath: path.resolve(
    __dirname,
    '../../',
    process.env.DATA_FILE_PATH || 'data/requests.json'
  ),
  knowledgeDataFilePath: path.resolve(
    __dirname,
    '../../',
    process.env.KNOWLEDGE_DATA_FILE_PATH || 'data/knowledge-hub.json'
  ),
};

module.exports = { env, parseAuthorizedEmails };
