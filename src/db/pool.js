'use strict';

const { Pool } = require('pg');
const config = require('../config');

let pool;

/**
 * Get or create the singleton DB connection pool.
 */
function getPool() {
  if (!pool) {
    pool = new Pool(config.database);

    pool.on('error', (err) => {
      console.error('Unexpected database pool error:', err.message);
    });
  }

  return pool;
}

/**
 * Execute a parameterized query.
 * @param {string} text  - SQL query string
 * @param {Array}  params - Query parameters
 */
async function query(text, params) {
  const db = getPool();
  const start = Date.now();

  const result = await db.query(text, params);

  if (config.server.nodeEnv === 'development') {
    console.debug(`[DB] query executed in ${Date.now() - start}ms — rows: ${result.rowCount}`);
  }

  return result;
}

/**
 * Close all pool connections (useful for graceful shutdown / tests).
 */
async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

module.exports = { query, getPool, closePool };
