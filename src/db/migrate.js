'use strict';

require('dotenv').config();

const { query, closePool } = require('./pool');

const UP_SQL = `
  CREATE TABLE IF NOT EXISTS users (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(255) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    role        VARCHAR(20)  NOT NULL DEFAULT 'user',
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS employees (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100)   NOT NULL,
    email       VARCHAR(255)   NOT NULL UNIQUE,
    department  VARCHAR(100)   NOT NULL,
    salary      NUMERIC(12, 2) NOT NULL CHECK (salary > 0),
    created_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW()
  );

  CREATE INDEX IF NOT EXISTS idx_employees_name       ON employees (name);
  CREATE INDEX IF NOT EXISTS idx_employees_department ON employees (department);
`;

const DOWN_SQL = `
  DROP TABLE IF EXISTS employees;
  DROP TABLE IF EXISTS users;
`;

async function migrate(direction = 'up') {
  console.log(`Running migration: ${direction}`);
  try {
    await query(direction === 'up' ? UP_SQL : DOWN_SQL);
    console.log('Migration completed successfully.');
  } catch (err) {
    console.error('Migration failed:', err.message);
    process.exit(1);
  } finally {
    await closePool();
  }
}

// Allow running directly: node src/db/migrate.js [rollback]
const direction = process.argv[2] === 'rollback' ? 'down' : 'up';
migrate(direction);
