# Backend Architecture

## Overview

The backend is designed around a layered architecture that emphasizes:

- Separation of concerns
- Testability
- Incremental evolution
- Clear ownership of responsibilities

The goal is to keep HTTP concerns, business rules, and persistence concerns independent from one another.

This approach allows features to evolve without tightly coupling application logic to infrastructure details.

---

## Architectural Principles

### Thin Controllers

Controllers should remain lightweight.

Responsibilities:

- Receive HTTP requests
- Validate incoming data
- Delegate execution
- Return HTTP responses

Controllers should not contain business logic.

### Business Logic in Services

Services contain application behavior and orchestration.

Responsibilities:

- Authentication workflows
- Session lifecycle management
- Validation of business rules
- Coordination between repositories and supporting services

Services define how the application behaves.

### Persistence Isolation

Repositories encapsulate database interaction.

Responsibilities:

- Read data
- Write data
- Execute queries
- Hide persistence implementation details

Business logic should not depend on SQL or ORM-specific behavior.

### Infrastructure Independence

Application behavior should remain independent from infrastructure concerns such as:

- Database engines
- JWT libraries
- Hashing implementations
- External integrations

This improves maintainability and testing flexibility.

---

## Request Flow

A typical request follows the flow below:

```text
Client
  │
  ▼
Controller
  │
  ▼
Service
  │
  ├─ Repository
  │
  ├─ JWT Provider
  │
  ├─ Password Hasher
  │
  └─ Supporting Services
  │
  ▼
Response
```

Example:

```text
Login Request
  │
  ▼
AuthController
  │
  ▼
AuthService
  │
  ├─ UsersRepository
  ├─ UserCredentialsRepository
  ├─ PasswordHasherService
  └─ JwtService
  │
  ▼
Access Token
Refresh Token
Session Record
```

---

## Layer Responsibilities

### Controller Layer

Purpose:

- HTTP request handling
- Request validation
- Response formatting

Examples:

- Login endpoint
- Refresh endpoint
- Logout endpoint
- Logout-all endpoint
- GetMe endpoint

Controllers translate HTTP requests into application actions.

---

### Service Layer

Purpose:

- Application behavior
- Authentication workflows
- Session lifecycle management
- Business rule enforcement

Examples:

- Login authentication
- Refresh token rotation
- Session revocation
- Logout-all processing

Services coordinate the work required to complete a use case.

---

### Repository Layer

Purpose:

- Database access
- Persistence abstraction
- Query execution

Examples:

- UsersRepository
- UserCredentialsRepository
- SessionsRepository

Repositories expose data operations without exposing database implementation details.

---

### Domain Models

Domain models represent the application's core business data.

Examples:

- User
- UserCredential
- Session

Models provide a consistent representation of business entities across the application.

---

## Authentication Architecture

Current authentication uses a hybrid model:

- Stateless access tokens
- Stateful refresh-token sessions

### Access Tokens

Characteristics:

- JWT-based
- Sent using Authorization Bearer header
- Not persisted by the server
- Used for request authentication

Benefits:

- Fast validation
- Reduced database lookups
- Scalable request processing

### Refresh Tokens

Characteristics:

- Stored in database
- Sent using HTTP-only cookies
- Rotated during refresh
- Revoked during logout

Benefits:

- Session revocation
- Multi-device support
- Improved security controls

---

## Error Handling

The application uses centralized error handling.

Goals:

- Consistent API responses
- Predictable client behavior
- Reduced duplication
- Clear mapping of infrastructure errors

Database-specific failures are translated into application-level errors before reaching clients.

---

## Testing Strategy

The architecture is designed to support multiple testing layers.

### Unit Tests

Focus:

- Business logic
- Service behavior

Dependencies are mocked to isolate behavior.

### Integration Tests

Focus:

- Service and database interaction

Used to verify repository and persistence behavior.

### End-to-End Tests

Focus:

- Complete HTTP request lifecycle

Used to verify real application behavior through public endpoints.

---

## Evolution Strategy

The backend is intentionally developed through versioned milestones.

Examples:

- v1.0 — Authentication Foundation
- v1.1 — Authentication & Session Lifecycle

Future versions may introduce additional domains while preserving the architectural boundaries established by earlier versions.

This approach keeps growth manageable while maintaining a clean and testable codebase.
