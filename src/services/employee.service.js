'use strict';

const { query } = require('../db/pool');
const Errors = require('../utils/errors');
const { parsePagination, paginatedResponse } = require('../utils/pagination');

/**
 * Create a new employee.
 */
async function createEmployee(data) {
  const { name, email, department, salary } = data;

  // Unique email guard
  const duplicate = await query('SELECT id FROM employees WHERE email = $1', [email.toLowerCase()]);
  if (duplicate.rowCount > 0) {
    throw Errors.conflict('An employee with this email already exists.');
  }

  const result = await query(
    `INSERT INTO employees (name, email, department, salary)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [name, email.toLowerCase(), department, salary],
  );

  return result.rows[0];
}

/**
 * Return a paginated + optionally filtered list of employees.
 * @param {object} queryParams - { page, limit, search }
 */
async function getEmployees(queryParams) {
  const { page, limit, offset } = parsePagination(queryParams);
  const { search } = queryParams;

  const values = [];
  let whereClause = '';

  if (search && search.trim()) {
    values.push(`%${search.trim()}%`);
    whereClause = `WHERE name ILIKE $${values.length}`;
  }

  // Total count query
  const countResult = await query(
    `SELECT COUNT(*) AS total FROM employees ${whereClause}`,
    values,
  );
  const total = parseInt(countResult.rows[0].total, 10);

  // Data query
  values.push(limit, offset);
  const dataResult = await query(
    `SELECT * FROM employees
     ${whereClause}
     ORDER BY created_at DESC
     LIMIT $${values.length - 1} OFFSET $${values.length}`,
    values,
  );

  return paginatedResponse({ data: dataResult.rows, total, page, limit });
}

/**
 * Fetch a single employee by ID.
 */
async function getEmployeeById(id) {
  const result = await query('SELECT * FROM employees WHERE id = $1', [id]);
  if (result.rowCount === 0) {
    throw Errors.notFound(`Employee with ID ${id} not found.`);
  }
  return result.rows[0];
}

/**
 * Update an employee record (partial update supported).
 */
async function updateEmployee(id, updates) {
  // Ensure the record exists first
  await getEmployeeById(id);

  // If email is being changed, check uniqueness
  if (updates.email) {
    const duplicate = await query(
      'SELECT id FROM employees WHERE email = $1 AND id <> $2',
      [updates.email.toLowerCase(), id],
    );
    if (duplicate.rowCount > 0) {
      throw Errors.conflict('Another employee with this email already exists.');
    }
    updates.email = updates.email.toLowerCase();
  }

  // Build dynamic SET clause
  const fields = Object.keys(updates);
  const setClauses = fields.map((key, i) => `${key} = $${i + 1}`).join(', ');
  const values = [...Object.values(updates), id];

  const result = await query(
    `UPDATE employees
     SET ${setClauses}, updated_at = NOW()
     WHERE id = $${values.length}
     RETURNING *`,
    values,
  );

  return result.rows[0];
}

/**
 * Delete an employee by ID.
 */
async function deleteEmployee(id) {
  const result = await query(
    'DELETE FROM employees WHERE id = $1 RETURNING id',
    [id],
  );
  if (result.rowCount === 0) {
    throw Errors.notFound(`Employee with ID ${id} not found.`);
  }
  return { message: `Employee ${id} deleted successfully.` };
}

module.exports = {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
};
