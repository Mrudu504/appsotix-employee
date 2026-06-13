'use strict';

const { buildApp } = require('../../src/app');
const { query, closePool } = require('../../src/db/pool');

let app;

async function getTestApp() {
  if (!app) {
    app = await buildApp({ logger: false });
    await app.ready();
  }
  return app;
}

async function cleanupDb() {
  await query('DELETE FROM employees');
  await query('DELETE FROM users');
}

async function teardown() {
  if (app) {
    await app.close();
    app = null;
  }
  await closePool();
}

module.exports = { getTestApp, cleanupDb, teardown };
