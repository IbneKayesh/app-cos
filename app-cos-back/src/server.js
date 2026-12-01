'use strict';

const app = require('./app');
const config = require('./config');
const logger = require('./config/logger');
const db = require('./config/db');

let server;

async function start() {
  try {
    const info = await db.healthCheck();
    logger.info({ database: info.database, user: info.user }, 'Database connection OK');
  } catch (err) {
    logger.error({ err }, 'Cannot reach PostgreSQL — check DATABASE_URL. Exiting.');
    process.exit(1);
  }

  server = app.listen(config.port, () => {
    logger.info(`app-cos-back listening on http://localhost:${config.port}/api/v1 (${config.env})`);
  });
  server.on('error', (err) => {
    logger.error({ err }, 'HTTP server error');
    process.exit(1);
  });
}

async function shutdown(signal) {
  logger.info({ signal }, 'Shutting down');
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await db.close();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  logger.error({ err: reason }, 'Unhandled promise rejection');
});

start();
