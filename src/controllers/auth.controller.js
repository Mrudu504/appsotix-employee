'use strict';

const authService = require('../services/auth.service');

/**
 * POST /register
 */
async function register(request, reply) {
  const user = await authService.register(request.body);
  const token = await reply.jwtSign({ id: user.id, email: user.email, role: user.role });

  return reply.code(201).send({ token, user });
}

/**
 * POST /login
 */
async function login(request, reply) {
  const user = await authService.login(request.body);
  const token = await reply.jwtSign({ id: user.id, email: user.email, role: user.role });

  return reply.send({ token, user });
}

module.exports = { register, login };
