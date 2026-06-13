'use strict';

const fp = require('fastify-plugin');
const jwt = require('@fastify/jwt');
const config = require('../config');

async function authPlugin(fastify) {
  fastify.register(jwt, {
    secret: config.jwt.secret,
    sign: { expiresIn: config.jwt.expiresIn },
  });

  /**
   * Decorator: authenticate
   * Verifies the Bearer JWT on protected routes.
   */
  fastify.decorate('authenticate', async function (request, reply) {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.code(401).send({ statusCode: 401, error: 'Unauthorized', message: 'Invalid or expired token.' });
    }
  });
}

module.exports = fp(authPlugin, { name: 'auth' });
