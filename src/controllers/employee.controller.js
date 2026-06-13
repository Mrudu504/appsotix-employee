'use strict';

const employeeService = require('../services/employee.service');

/**
 * POST /employees
 */
async function createEmployee(request, reply) {
  const employee = await employeeService.createEmployee(request.body);
  return reply.code(201).send(employee);
}

/**
 * GET /employees
 */
async function getEmployees(request, reply) {
  const result = await employeeService.getEmployees(request.query);
  return reply.send(result);
}

/**
 * GET /employees/:id
 */
async function getEmployeeById(request, reply) {
  const employee = await employeeService.getEmployeeById(parseInt(request.params.id, 10));
  return reply.send(employee);
}

/**
 * PUT /employees/:id
 */
async function updateEmployee(request, reply) {
  const employee = await employeeService.updateEmployee(
    parseInt(request.params.id, 10),
    request.body,
  );
  return reply.send(employee);
}

/**
 * DELETE /employees/:id
 */
async function deleteEmployee(request, reply) {
  const result = await employeeService.deleteEmployee(parseInt(request.params.id, 10));
  return reply.send(result);
}

module.exports = {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
};
