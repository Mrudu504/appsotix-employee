'use strict';

/**
 * Creates a standardised error object for Fastify replies.
 * @param {number} statusCode
 * @param {string} error      - Short error name (e.g. "Not Found")
 * @param {string} message    - Human-readable message
 */
function buildError(statusCode, error, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.error = error;
  return err;
}

const Errors = {
  badRequest: (msg = 'Bad request')             => buildError(400, 'Bad Request',            msg),
  unauthorized: (msg = 'Unauthorized')          => buildError(401, 'Unauthorized',            msg),
  forbidden: (msg = 'Forbidden')                => buildError(403, 'Forbidden',               msg),
  notFound: (msg = 'Resource not found')        => buildError(404, 'Not Found',               msg),
  conflict: (msg = 'Resource already exists')   => buildError(409, 'Conflict',               msg),
  internal: (msg = 'Internal server error')     => buildError(500, 'Internal Server Error',   msg),
};

module.exports = Errors;
