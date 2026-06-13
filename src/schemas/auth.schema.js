'use strict';

const registerBody = {
  type: 'object',
  required: ['name', 'email', 'password'],
  additionalProperties: false,
  properties: {
    name: {
      type: 'string',
      minLength: 2,
      maxLength: 100,
      description: 'Full name of the user',
    },
    email: {
      type: 'string',
      format: 'email',
      maxLength: 255,
      description: 'Valid email address',
    },
    password: {
      type: 'string',
      minLength: 6,
      maxLength: 72,
      description: 'Password (min 6 characters)',
    },
  },
};

const loginBody = {
  type: 'object',
  required: ['email', 'password'],
  additionalProperties: false,
  properties: {
    email: { type: 'string', format: 'email' },
    password: { type: 'string', minLength: 1 },
  },
};

const authResponse = {
  200: {
    description: 'Authentication successful',
    type: 'object',
    properties: {
      token: { type: 'string', description: 'JWT access token' },
      user: {
        type: 'object',
        properties: {
          id:    { type: 'integer' },
          name:  { type: 'string' },
          email: { type: 'string' },
          role:  { type: 'string' },
        },
      },
    },
  },
  400: { description: 'Validation error',    type: 'object', properties: { message: { type: 'string' } } },
  401: { description: 'Invalid credentials', type: 'object', properties: { message: { type: 'string' } } },
  409: { description: 'Email already taken', type: 'object', properties: { message: { type: 'string' } } },
};

module.exports = { registerBody, loginBody, authResponse };
