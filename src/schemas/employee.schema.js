'use strict';

// ── Reusable employee shape ───────────────────────────────────────────────────
const employeeObject = {
  type: 'object',
  properties: {
    id:         { type: 'integer' },
    name:       { type: 'string' },
    email:      { type: 'string', format: 'email' },
    department: { type: 'string' },
    salary:     { type: 'number' },
    created_at: { type: 'string', format: 'date-time' },
    updated_at: { type: 'string', format: 'date-time' },
  },
};

// ── Request bodies ────────────────────────────────────────────────────────────
const createEmployeeBody = {
  type: 'object',
  required: ['name', 'email', 'department', 'salary'],
  additionalProperties: false,
  properties: {
    name:       { type: 'string', minLength: 2, maxLength: 100,  description: 'Employee full name' },
    email:      { type: 'string', format: 'email', maxLength: 255, description: 'Unique email address' },
    department: { type: 'string', minLength: 1, maxLength: 100,  description: 'Department name' },
    salary:     { type: 'number', exclusiveMinimum: 0,            description: 'Salary (must be > 0)' },
  },
};

const updateEmployeeBody = {
  type: 'object',
  minProperties: 1,
  additionalProperties: false,
  properties: {
    name:       { type: 'string', minLength: 2, maxLength: 100 },
    email:      { type: 'string', format: 'email', maxLength: 255 },
    department: { type: 'string', minLength: 1, maxLength: 100 },
    salary:     { type: 'number', exclusiveMinimum: 0 },
  },
};

// ── Query params ──────────────────────────────────────────────────────────────
const listQuerystring = {
  type: 'object',
  properties: {
    page:   { type: 'integer', minimum: 1, default: 1,  description: 'Page number' },
    limit:  { type: 'integer', minimum: 1, maximum: 100, default: 10, description: 'Items per page' },
    search: { type: 'string', maxLength: 100, description: 'Search by employee name (partial match)' },
  },
};

const idParam = {
  type: 'object',
  properties: {
    id: { type: 'integer', minimum: 1 },
  },
};

// ── Responses ─────────────────────────────────────────────────────────────────
const employeeResponse = {
  200: {
    description: 'Employee record',
    ...employeeObject,
  },
};

const listEmployeesResponse = {
  200: {
    description: 'Paginated list of employees',
    type: 'object',
    properties: {
      data: { type: 'array', items: employeeObject },
      meta: {
        type: 'object',
        properties: {
          total:       { type: 'integer' },
          page:        { type: 'integer' },
          limit:       { type: 'integer' },
          totalPages:  { type: 'integer' },
          hasNextPage: { type: 'boolean' },
          hasPrevPage: { type: 'boolean' },
        },
      },
    },
  },
};

module.exports = {
  createEmployeeBody,
  updateEmployeeBody,
  listQuerystring,
  idParam,
  employeeResponse,
  listEmployeesResponse,
};
