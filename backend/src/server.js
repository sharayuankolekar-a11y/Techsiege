const http = require('http');
const { app } = require('./app');
const { env } = require('./config/env');
const { initSocket } = require('./config/socket');
const { initKnowledgeStore } = require('./services/knowledgeStoreService');
const { initStore } = require('./services/requestService');

async function startServer() {
  await initStore();
  await initKnowledgeStore();

  const server = http.createServer(app);
  initSocket(server);

  server.listen(env.port, () => {
    console.log(
      `[Accessibility Bridge API] Running on http://localhost:${env.port} (${env.nodeEnv})`
    );
    console.log(
      `[Accessibility Bridge API] Allowed CORS origins: ${env.clientOrigins.join(', ')}`
    );
    if (!env.groqApiKey) {
      console.warn(
        '[Accessibility Bridge API] GROQ_API_KEY is not set. AI endpoints (/api/ai/*) will return 503 until configured in backend/.env.'
      );
    }
  });

  const shutdown = (signal) => {
    console.log(`\n[Accessibility Bridge API] Received ${signal}, shutting down gracefully...`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('[Accessibility Bridge API] Failed to start server:', err);
  process.exit(1);
});
