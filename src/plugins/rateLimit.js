'use strict';

const fp = require('fastify-plugin');
const rateLimit = require('@fastify/rate-limit');
const config = require('../config');

async function rateLimitPlugin(fastify) {
  await fastify.register(rateLimit, {
    max: config.rateLimit.max,
    timeWindow: config.rateLimit.timeWindow,
    errorResponseBuilder: (_req, context) => ({
      statusCode: 429,
      error: 'Too Many Requests',
      message: `Rate limit exceeded. Try again in ${Math.ceil(context.ttl / 1000)} seconds.`,
    }),
  });
}

module.exports = fp(rateLimitPlugin, { name: 'rateLimit' });
