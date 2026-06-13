'use strict';

const employeeController = require('../controllers/employee.controller');
const {
  createEmployeeBody,
  updateEmployeeBody,
  listQuerystring,
  idParam,
  employeeResponse,
  listEmployeesResponse,
} = require('../schemas/employee.schema');

async function employeeRoutes(fastify) {
  // All employee routes require a valid JWT
  fastify.addHook('onRequest', fastify.authenticate);

  /**
   * POST /employees
   */
  fastify.post('/', {
    schema: {
      tags: ['Employees'],
      summary: 'Create a new employee',
      security: [{ BearerAuth: [] }],
      body: createEmployeeBody,
      response: {
        201: { description: 'Employee created', ...employeeResponse[200] },
        400: { description: 'Validation error',  type: 'object', properties: { message: { type: 'string' } } },
        409: { description: 'Email conflict',     type: 'object', properties: { message: { type: 'string' } } },
      },
    },
    handler: employeeController.createEmployee,
  });

  /**
   * GET /employees
   */
  fastify.get('/', {
    schema: {
      tags: ['Employees'],
      summary: 'List employees with pagination and search',
      security: [{ BearerAuth: [] }],
      querystring: listQuerystring,
      response: listEmployeesResponse,
    },
    handler: employeeController.getEmployees,
  });

  /**
   * GET /employees/:id
   */
  fastify.get('/:id', {
    schema: {
      tags: ['Employees'],
      summary: 'Get a single employee by ID',
      security: [{ BearerAuth: [] }],
      params: idParam,
      response: employeeResponse,
    },
    handler: employeeController.getEmployeeById,
  });

  /**
   * PUT /employees/:id
   */
  fastify.put('/:id', {
    schema: {
      tags: ['Employees'],
      summary: 'Update an employee record',
      security: [{ BearerAuth: [] }],
      params: idParam,
      body: updateEmployeeBody,
      response: employeeResponse,
    },
    handler: employeeController.updateEmployee,
  });

  /**
   * DELETE /employees/:id
   */
  fastify.delete('/:id', {
    schema: {
      tags: ['Employees'],
      summary: 'Delete an employee',
      security: [{ BearerAuth: [] }],
      params: idParam,
      response: {
        200: {
          description: 'Deletion confirmation',
          type: 'object',
          properties: { message: { type: 'string' } },
        },
        404: { description: 'Not found', type: 'object', properties: { message: { type: 'string' } } },
      },
    },
    handler: employeeController.deleteEmployee,
  });
}

module.exports = employeeRoutes;
