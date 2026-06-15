# NestJS Authentication & Session Management

## Overview

A production-conscious authentication service built with NestJS and TypeScript.

This project focuses on identity verification, token lifecycle management, session handling, and automated testing. The goal is to demonstrate a clean authentication architecture that can evolve from a simple login system into a session-aware authentication platform.

The authentication model combines stateless access tokens with stateful refresh tokens. Access tokens carry user identity and authorization data without requiring server-side storage, while refresh tokens are persisted and managed through session records to support token rotation, session revocation, and multi-device login.

The implementation emphasizes:

- Secure authentication flows
- JWT-based access control
- Refresh token lifecycle management
- Session revocation
- Consistent error handling
- Automated testing across multiple layers
- Maintainable architecture and test infrastructure

---

## Current Capabilities (v1.1)

### Authentication

- Username and password login
- Password verification
- JWT access token issuance
- Refresh token issuance
- GetMe endpoint

### Session Lifecycle

- Refresh token persistence
- Refresh token rotation
- Session storage
- Multi-session support
- Logout current session
- Logout all active sessions

### Security

- JWT access tokens via Authorization Bearer header
- Refresh tokens via HTTP-only cookie
- JWT issuer validation
- JWT audience validation
- Argon2id password hashing
- bcrypt compatibility support
- Config-driven token expiration enforcement

### Error Handling

- Unified API response structure
- Centralized error handling
- Database error mapping for expected and actionable failures

### Testing Platform

- Shared test bootstrap utilities
- Login helpers
- Multi-user test support
- Multi-session test support
- User seed records
- Consistent API response assertions

### Test Coverage

Authentication flows:

- Login
- Refresh
- Logout
- Logout-all
- GetMe

JWT behavior:

- JWT creation
- Payload mapping
- Access token validation
- Auth guard validation
- TTL correctness
- Configuration enforcement

Infrastructure:

- Health endpoint
- Database integration
- Session persistence

---

## Authentication Architecture

### Architecture Summary

The system uses a hybrid authentication model:

- Stateless access tokens
- Stateful refresh tokens
- Database-backed session management

Benefits:

- Fast authorization checks
- Reduced database lookups for authenticated requests
- Session revocation support
- Refresh token rotation
- Multi-device session management

### Login Flow

1. Client submits username and password
2. Password hash is verified
3. Access token is generated
4. Refresh token is generated
5. Session record is created
6. Tokens are returned to the client

### Access Token

Access tokens are transmitted using:

- Authorization Bearer header

JWT payload includes:

- sub
- username
- iat
- exp
- iss
- aud

Access tokens are intended for API authorization and user identity propagation.

### Refresh Token

Refresh tokens are transmitted using:

- HTTP-only cookie

Refresh tokens are:

- Stored in database
- Rotated on refresh
- Revoked on logout
- Revoked on logout-all

### Session Storage

Sessions are persisted to support:

- Refresh token lifecycle management
- Multi-device login
- Session revocation
- Authentication auditing

### Password Strategy

Passwords are stored as self-describing hashes.

Supported algorithms:

- bcrypt
- argon2id

Hash type is automatically detected from the stored value, allowing safe migration between hashing algorithms without schema changes.

---

## Testing Strategy

The project uses three testing layers.

### Unit Tests

Unit tests focus on isolated business logic.

Characteristics:

- Dependencies mocked using Jest
- No database access
- Fast execution
- Deterministic results

Examples:

- JWT creation
- Payload mapping
- Token expiration calculations
- Service behavior validation

### Integration Tests

Integration tests validate service interaction with infrastructure.

Examples:

- Login flow
- Refresh flow
- Session persistence
- Logout behavior
- Repository integration

### End-to-End (E2E) Tests

E2E tests validate complete HTTP request lifecycles.

Examples:

- Login endpoint
- Refresh endpoint
- Logout endpoint
- Logout-all endpoint
- GetMe endpoint
- Health endpoint

### Test Infrastructure

Shared test utilities provide:

- User seed management
- Login bootstrap helpers
- Multi-user scenarios
- Multi-session scenarios
- Standardized API assertions

This reduces duplication while improving test readability and maintainability.

---

## Version History

### v1.1 — Authentication & Session Lifecycle

New capabilities introduced:

- Unified error handling
- Database error mapping
- Refresh token issuance
- Refresh token persistence
- Refresh token rotation
- Session storage
- Logout endpoint
- Logout-all endpoint
- GetMe endpoint
- Multi-session support
- Enhanced test platform
- Expanded unit, integration, and E2E coverage

Authentication evolved from a stateless access-token model into a hybrid architecture that combines stateless access tokens with stateful refresh-token sessions.

### v1.0 — Authentication Foundation

Initial capabilities:

- Username and password login
- JWT access token issuance
- Password verification
- bcrypt support
- argon2id support
- Repository layer separation
- Unit tests
- Integration tests
- E2E tests

Authentication was intentionally limited to identity verification and access token generation.

---

## Running Locally

### Environment Configuration

Create a local environment file:

```bash
cp .env.example .env
```

Adjust values as needed for your local environment.

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run start:dev
```

### Build

```bash
npm run build
```

### Health Check

```http
GET /health
```

Example response:

```json
{
  "data": {
    "status": "ok"
  }
}
```

### Test Commands

Run unit tests:

```bash
npm run test
```

Run integration tests:

```bash
npm run test:integration
```

Run end-to-end tests:

```bash
npm run test:e2e
```

Generate coverage:

```bash
npm run test:cov
```

## Tech Stack

- NestJS
- TypeScript
- MySQL
- JWT
- Argon2id
- bcrypt
- Jest
