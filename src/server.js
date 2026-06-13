'use strict';

const { buildApp } = require('./app');
const config = require('./config');

async function start() {
  const app = await buildApp();

  try {
    await app.listen({ port: config.server.port, host: config.server.host });
    console.log(`\n🚀  Server running at http://localhost:${config.server.port}`);
    console.log(`📄  Swagger docs   at http://localhost:${config.server.port}/docs\n`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT',  () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

let appInstance;
async function gracefulShutdown(signal) {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  if (appInstance) {
    await appInstance.close();
  }
  const { closePool } = require('./db/pool');
  await closePool();
  process.exit(0);
}

start();
