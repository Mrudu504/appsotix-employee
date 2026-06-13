# Employee Management API

A production-ready RESTful API built with **Node.js**, **Fastify**, **PostgreSQL**, and **JWT Authentication**.

## Features

- JWT-based authentication (register / login)
- Full Employee CRUD with validation
- Pagination & name search
- Fastify schema validation (AJV)
- Swagger / OpenAPI documentation
- Rate limiting
- Docker & Docker Compose support
- Unit tests with Jest

---

## Project Structure

```
src/
├── config/         # Environment configuration
├── controllers/    # Request handlers (thin layer)
├── db/             # Pool setup & migrations
├── plugins/        # Fastify plugins (auth, swagger, rate-limit)
├── routes/         # Route definitions with schemas
├── schemas/        # AJV/Fastify schema objects
├── services/       # Business logic
├── utils/          # Shared helpers (errors, pagination)
├── app.js          # Application factory
└── server.js       # Entry point
tests/
├── helpers/        # Test utilities
├── auth.test.js
└── employee.test.js
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 14+ (or Docker)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env with your DB credentials and JWT secret
```

### 3. Run database migrations

```bash
npm run migrate
```

### 4. Start the server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server starts at `http://localhost:3000`
Swagger docs at `http://localhost:3000/docs`

---

## Docker

```bash
# Start everything (Postgres + API + auto-migrate)
docker-compose up --build

# Stop
docker-compose down

# Remove volumes too
docker-compose down -v
```

---

## API Reference

### Authentication

| Method | Endpoint           | Description         | Auth Required |
|--------|--------------------|---------------------|---------------|
| POST   | /api/v1/register   | Register new user   | No            |
| POST   | /api/v1/login      | Login, get JWT      | No            |

### Employees

| Method | Endpoint                | Description              | Auth Required |
|--------|-------------------------|--------------------------|---------------|
| POST   | /api/v1/employees       | Create employee          | Yes           |
| GET    | /api/v1/employees       | List employees (paged)   | Yes           |
| GET    | /api/v1/employees/:id   | Get employee by ID       | Yes           |
| PUT    | /api/v1/employees/:id   | Update employee          | Yes           |
| DELETE | /api/v1/employees/:id   | Delete employee          | Yes           |

### Query Parameters (GET /employees)

| Param  | Type    | Default | Description                    |
|--------|---------|---------|--------------------------------|
| page   | integer | 1       | Page number                    |
| limit  | integer | 10      | Items per page (max 100)       |
| search | string  | -       | Partial match on employee name |

---

## Example Requests

### Register

```bash
curl -X POST http://localhost:3000/api/v1/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com","password":"secret123"}'
```

### Login

```bash
curl -X POST http://localhost:3000/api/v1/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"secret123"}'
```

### Create Employee

```bash
curl -X POST http://localhost:3000/api/v1/employees \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"name":"John Doe","email":"john@example.com","department":"IT","salary":50000}'
```

### List with pagination & search

```bash
curl "http://localhost:3000/api/v1/employees?page=1&limit=5&search=John" \
  -H "Authorization: Bearer <token>"
```

---

## Testing

```bash
# Run all tests
npm test

# With coverage report
npm run test:coverage
```

> Tests require a running PostgreSQL instance. Configure test DB in `.env`.

---

## Validation Rules

- `email` — must be a valid email format
- `salary` — must be greater than 0
- `name`, `department` — required, non-empty strings
- All body fields unknown to the schema are rejected (`additionalProperties: false`)
