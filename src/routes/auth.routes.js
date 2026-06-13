'use strict';

const authController = require('../controllers/auth.controller');
const { registerBody, loginBody, authResponse } = require('../schemas/auth.schema');

async function authRoutes(fastify) {
  fastify.post('/register', {
    schema: {
      tags: ['Auth'],
      summary: 'Register a new user',
      body: registerBody,
      response: authResponse,
    },
    handler: authController.register,
  });

  fastify.post('/login', {
    schema: {
      tags: ['Auth'],
      summary: 'Login and receive a JWT token',
      body: loginBody,
      response: authResponse,
    },
    handler: authController.login,
  });
}

module.exports = authRoutes;
