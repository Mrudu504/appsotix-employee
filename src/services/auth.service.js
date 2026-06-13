'use strict';

const bcrypt = require('bcryptjs');
const { query } = require('../db/pool');
const Errors = require('../utils/errors');

const SALT_ROUNDS = 10;

/**
 * Register a new user.
 * @param {{ name: string, email: string, password: string }} data
 */
async function register(data) {
  const { name, email, password } = data;

  // Check for duplicate email
  const existing = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
  if (existing.rowCount > 0) {
    throw Errors.conflict('An account with this email already exists.');
  }

  const hash = await bcrypt.hash(password, SALT_ROUNDS);

  const result = await query(
    `INSERT INTO users (name, email, password)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, role, created_at`,
    [name, email.toLowerCase(), hash],
  );

  return result.rows[0];
}

/**
 * Validate credentials and return the user row.
 * @param {{ email: string, password: string }} data
 */
async function login(data) {
  const { email, password } = data;

  const result = await query(
    'SELECT id, name, email, password, role FROM users WHERE email = $1',
    [email.toLowerCase()],
  );

  if (result.rowCount === 0) {
    throw Errors.unauthorized('Invalid email or password.');
  }

  const user = result.rows[0];
  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    throw Errors.unauthorized('Invalid email or password.');
  }

  // Never expose the hash downstream
  const { password: _pw, ...safeUser } = user;
  return safeUser;
}

module.exports = { register, login };
