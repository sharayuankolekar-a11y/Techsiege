const { env } = require('../config/env');
const { getIO } = require('../config/socket');
const { isAiConfigured } = require('../services/groqAiService');
const { getStorageInfo } = require('../services/requestService');

function getHealth(_req, res) {
  const io = getIO();
  const storage = getStorageInfo();

  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'accessibility-bridge-backend',
    environment: env.nodeEnv,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    features: {
      aiConfigured: isAiConfigured(),
      aiProvider: 'groq',
      aiModel: env.groqModel,
      supabaseConfigured: env.supabaseConfigured,
      authProvider: 'supabase',
      realtimeSocket: Boolean(io),
      connectedClients: io ? io.engine.clientsCount : 0,
      storageType: storage.type,
      storedRequests: storage.requestCount,
    },
  });
}

module.exports = { getHealth };
