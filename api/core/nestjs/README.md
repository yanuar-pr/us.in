# Auth Service — v1

A focused authentication foundation built with **NestJS**.

This project implements a minimal but production-conscious login system designed to establish **identity as the first architectural boundary of a backend system**.

The scope is intentionally restricted to authentication only, ensuring clarity of design and avoiding premature feature expansion.

## Objective

The purpose of this project is to build a clean authentication layer that:

- Verifies user identity securely
- Issues JWT access tokens
- Maintains backward compatibility for password hashing
- Demonstrates clean architectural separation
- Avoids feature creep beyond defined scope

This repository intentionally implements **login authentication only**.

Authorization and domain features are intentionally postponed to future versions.

## Scope Definition

Version 1 focuses exclusively on **identity verification**.

### Included

- Username + password login endpoint
- JWT access token issuance
- Access token delivered via secure cookie
- Password verification
- Multiple password hashing algorithms:
  - `bcrypt` (legacy compatibility)
  - `argon2id` (modern recommended variant)

- Repository layer separation for:
  - `users`
  - `user_credentials`

- Automated tests:
  - unit tests
  - integration tests
  - e2e tests

### Explicitly Excluded

The following features are intentionally **not implemented in v1**:

- User registration
- User profile management
- Password reset or rotation
- Role-based authorization
- OAuth / SSO
- Multi-factor authentication
- Session storage
- Refresh tokens

These exclusions keep the project focused on **authentication fundamentals only**.

## Authentication Flow

1. Client submits `username` and `password`
2. System retrieves the corresponding credential record
3. Password is verified against the stored hash
4. On successful verification:
   - JWT access token is generated
   - Token is returned via an **HTTP-only cookie**
   - Response body returns minimal identity data:
     - `user.id`
     - `user.display_name`

No session storage is used.

Authentication is **stateless**.

## Password Strategy

Passwords are stored as **self-describing hashes**.

Supported formats:

- `$2b$...` → bcrypt
- `$argon2id$...` → argon2id

During login, the system detects the algorithm automatically based on the hash prefix.

This design provides several benefits:

- Backward compatibility for legacy systems
- Safe algorithm upgrades over time
- No database coupling to specific hashing implementations

## Cookie Access Token

JWT access tokens are returned via **HTTP-only cookies**.

Security considerations:

- `HttpOnly` enabled to prevent JavaScript access
- `Secure` flag enabled automatically in production environments
- Cookie behavior determined by runtime environment configuration

This design reduces token exposure compared to storing tokens in browser storage.

## Database Design

Core tables used in this version:

- `users`
- `user_credentials`

Responsibilities are separated:

| Table            | Responsibility       |
| ---------------- | -------------------- |
| users            | identity information |
| user_credentials | authentication data  |

Passwords are never stored in plain text.

Hash length supports modern algorithms such as **argon2id**.

## Database Strategy (MVP Scope)

This project is intentionally scoped as an **early MVP / portfolio demonstration**.

To keep the focus on authentication architecture and testing structure, the following simplifications are applied:

- No migration framework is implemented
- No automatic schema reset occurs during tests
- Tests assume a controlled development database with predefined records
- Schema evolution is managed manually during early development

This decision intentionally reduces infrastructure complexity at the current stage.

## Future Improvements

In a production-ready version, the database layer would likely include:

- migration-based schema management
- isolated test databases
- automated schema reset for test runs
- seed scripts for system records
- containerized database environments (e.g., Docker)

## Project Structure

Example high-level structure:

```
api/core/nestjs/
  src/
    modules/
      auth/
        controllers/
        services/
        dto/
    common/
      security/
  test/
  tests/

db/
  design/
  engines/
```

The `db` directory contains schema design artifacts and database-specific implementations.

# Tech Stack

- NestJS
- TypeScript
- MySQL
- JWT
- bcrypt
- argon2 (argon2id variant)

# Running Locally

## Environment configuration

Create a local environment file from the example configuration:

```bash
cp .env.example .env
```

Adjust values if necessary for your local database environment.

## Install dependencies

```bash
npm install
```

## Run development server

```bash
npm run start:dev
```

## Health check

The service exposes a lightweight health endpoint used to verify that the application is running.

```
GET /health
```

Example request:

```
http://localhost:3000/health
```

Example response:

```json
{
  "data": {
    "status": "ok"
  }
}
```

This endpoint is intentionally simple and is commonly used by:

- local development checks
- CI pipelines
- load balancers
- monitoring systems

## Build

```bash
npm run build
```

# Testing

The project uses three testing layers:

- **Unit tests** – validate isolated business logic.
- **Integration tests** – verify service interaction with infrastructure such as the database.
- **End-to-End (E2E) tests** – validate HTTP endpoints through the running NestJS application.

## Unit Testing Approach

Unit tests focus on **isolated service logic**.
External dependencies such as repositories, JWT services, or cryptographic utilities are **mocked using Jest**.

This ensures:

- No database connections
- Fast execution
- Deterministic behavior
- Clear verification of business logic

Example dependencies typically mocked:

- `UsersRepository`
- `UserCredentialsRepository`
- `JwtService`
- `PasswordHasherService`

Mocks are created using `jest.fn()` and injected through the **NestJS TestingModule**.

## Run unit tests

```bash
npm run test
```

## Run integration tests

```bash
npm run test:integration
```

## Run end-to-end tests

```bash
npm run test:e2e
```

## Generate test coverage (optional)

```bash
npm run test:cov
```

## Testing Structure

```text
src/
├─ modules/
│  └─ auth/
│     └─ services/
│        ├─ auth.service.ts
│        └─ auth.service.spec.ts   # unit test (mocked dependencies)
│
tests/
├─ e2e/            # HTTP endpoint tests
├─ integration/    # service + database tests
└─ helpers/        # shared test bootstrap utilities
```

**Note**

- **Unit tests** (`*.spec.ts`) are placed next to the source files they test inside `src/`.
- **Integration tests** live in `tests/integration/`.
- **End-to-end (E2E) tests** live in `tests/e2e/`.

# Versioning

This repository currently represents **v1 — Authentication Foundation**.

Future versions will introduce:

- domain services
- authorization
- workspace-based access control
- API expansion

while preserving the authentication architecture established here.
