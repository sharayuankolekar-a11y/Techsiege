const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function parsePositiveInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseOrigins(rawOrigins) {
  if (!rawOrigins || !rawOrigins.trim()) {
    return ['http://localhost:5173', 'http://127.0.0.1:5173'];
  }
  return rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

const groqApiKey = (process.env.GROQ_API_KEY || '').trim();
const isPlaceholderKey =
  !groqApiKey ||
  groqApiKey === 'your_groq_api_key_here' ||
  groqApiKey.startsWith('gsk_your_');

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: parsePositiveInt(process.env.PORT, 5000),
  clientOrigins: parseOrigins(process.env.CLIENT_ORIGIN),
  groqApiKey: isPlaceholderKey ? '' : groqApiKey,
  groqModel: (process.env.GROQ_MODEL || 'openai/gpt-oss-120b').trim(),
  rateLimitWindowMs: parsePositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  rateLimitMax: parsePositiveInt(process.env.RATE_LIMIT_MAX, 200),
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

module.exports = { env };
