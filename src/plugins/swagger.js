'use strict';

const fp = require('fastify-plugin');
const swagger = require('@fastify/swagger');
const swaggerUi = require('@fastify/swagger-ui');

async function swaggerPlugin(fastify) {
  await fastify.register(swagger, {
    openapi: {
      info: {
        title: 'Employee Management API',
        description: 'RESTful API for managing employees with JWT authentication.',
        version: '1.0.0',
      },
      servers: [{ url: 'http://localhost:3000', description: 'Development server' }],
      components: {
        securitySchemes: {
          BearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
      tags: [
        { name: 'Auth',      description: 'Authentication endpoints' },
        { name: 'Employees', description: 'Employee CRUD endpoints' },
      ],
    },
  });

  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: { docExpansion: 'list', deepLinking: true },
  });
}

module.exports = fp(swaggerPlugin, { name: 'swagger' });
