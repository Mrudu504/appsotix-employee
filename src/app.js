'use strict';

const Fastify = require('fastify');
const cors = require('@fastify/cors');
const helmet = require('@fastify/helmet');
const config = require('./config');

// Plugins
const swaggerPlugin  = require('./plugins/swagger');
const authPlugin     = require('./plugins/auth');
const rateLimitPlugin = require('./plugins/rateLimit');

// Routes
const authRoutes     = require('./routes/auth.routes');
const employeeRoutes = require('./routes/employee.routes');

/**
 * Build and return the Fastify application instance.
 * Keeping build logic separate from server startup makes testing straightforward.
 */
async function buildApp(opts = {}) {
  const fastify = Fastify({
    logger: opts.logger ?? (config.server.nodeEnv !== 'test'),
    ajv: {
      customOptions: {
        // Enables "format" keyword validation (email, date-time, etc.)
        allErrors: true,
        coerceTypes: true,
        useDefaults: true,
      },
    },
  });

  // ── Security headers ────────────────────────────────────────────────────────
  await fastify.register(helmet, { global: true });

  // ── CORS ────────────────────────────────────────────────────────────────────
  await fastify.register(cors, { origin: true });

  // ── Rate limiting ───────────────────────────────────────────────────────────
  await fastify.register(rateLimitPlugin);

  // ── Swagger (before routes so schemas are picked up) ────────────────────────
  await fastify.register(swaggerPlugin);

  // ── JWT authentication decorator ────────────────────────────────────────────
  await fastify.register(authPlugin);

  // ── Routes ──────────────────────────────────────────────────────────────────
  await fastify.register(authRoutes,     { prefix: '/api/v1' });
  await fastify.register(employeeRoutes, { prefix: '/api/v1/employees' });

  // ── Health check ────────────────────────────────────────────────────────────
  fastify.get('/health', {
    schema: {
      tags: ['Health'],
      summary: 'Health check endpoint',
      response: {
        200: {
          type: 'object',
          properties: {
            status:    { type: 'string' },
            timestamp: { type: 'string' },
          },
        },
      },
    },
  }, async () => ({ status: 'ok', timestamp: new Date().toISOString() }));

  // ── Global error handler ────────────────────────────────────────────────────
  fastify.setErrorHandler((err, request, reply) => {
    const statusCode = err.statusCode || 500;

    // Fastify validation errors
    if (err.validation) {
      return reply.code(400).send({
        statusCode: 400,
        error: 'Validation Error',
        message: err.message,
        details: err.validation,
      });
    }

    if (config.server.nodeEnv !== 'test') {
      request.log.error(err);
    }

    return reply.code(statusCode).send({
      statusCode,
      error: err.error || 'Internal Server Error',
      message: statusCode < 500 ? err.message : 'An unexpected error occurred.',
    });
  });

  // ── 404 handler ─────────────────────────────────────────────────────────────
  fastify.setNotFoundHandler((request, reply) => {
    reply.code(404).send({
      statusCode: 404,
      error: 'Not Found',
      message: `Route ${request.method} ${request.url} not found.`,
    });
  });

  return fastify;
}

module.exports = { buildApp };
