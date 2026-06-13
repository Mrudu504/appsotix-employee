'use strict';

/**
 * Parse pagination query params with safe defaults.
 * @param {object} query  - Request query object
 * @returns {{ page: number, limit: number, offset: number }}
 */
function parsePagination(query) {
  const page  = Math.max(1, parseInt(query.page,  10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  const offset = (page - 1) * limit;

  return { page, limit, offset };
}

/**
 * Build a paginated response envelope.
 */
function paginatedResponse({ data, total, page, limit }) {
  const totalPages = Math.ceil(total / limit);
  return {
    data,
    meta: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

module.exports = { parsePagination, paginatedResponse };
