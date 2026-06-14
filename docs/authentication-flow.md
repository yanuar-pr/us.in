# Authentication Flow

## Overview

The authentication system uses a hybrid model that combines:

- Stateless access tokens
- Stateful refresh-token sessions

This approach allows authenticated requests to remain lightweight while preserving the ability to manage and revoke user sessions.

### Access Token

Characteristics:

- JWT-based
- Sent using Authorization Bearer header
- Not stored by the server
- Used for request authentication

### Refresh Token

Characteristics:

- Persisted in the database
- Sent using HTTP-only cookies
- Rotated during refresh
- Revoked during logout

### Session Storage

Refresh tokens are associated with session records.

Benefits:

- Session revocation
- Logout-all support
- Multi-device login
- Session lifecycle management

---

## Authentication Lifecycle

```text
Login
  │
  ▼
Access Token + Refresh Token
  │
  ▼
Authenticated Requests
  │
  ▼
Access Token Expires
  │
  ▼
Refresh Token Rotation
  │
  ▼
New Access Token + New Refresh Token
  │
  ▼
Logout / Logout-All
```

---

## Login Flow

Purpose:

- Verify user identity
- Create a new authenticated session

Flow:

```text
Client
  │
  │ username + password
  ▼
POST /auth/login
  │
  ▼
Verify Credentials
  │
  ▼
Create Session
  │
  ▼
Generate Tokens
  │
  ├─ Access Token
  │
  └─ Refresh Token
  │
  ▼
Return Response
```

Successful login performs:

- Password verification
- Session creation
- Access token generation
- Refresh token generation
- Refresh token persistence

Response:

```text
Access Token
+ Refresh Token Cookie
```

---

## Authenticated Request Flow

Purpose:

- Access protected resources

Flow:

```text
Client
  │
  │ Authorization: Bearer <access-token>
  ▼
Protected Endpoint
  │
  ▼
JWT Validation
  │
  ▼
Request Authorized
```

Validation includes:

- Signature validation
- Expiration validation
- Issuer validation
- Audience validation

No database lookup is required.

This keeps authenticated requests stateless and efficient.

---

## Refresh Flow

Purpose:

- Obtain a new access token without requiring user login

Flow:

```text
Client
  │
  │ Refresh Token Cookie
  ▼
POST /auth/refresh
  │
  ▼
Validate Refresh Token
  │
  ▼
Load Session
  │
  ▼
Rotate Refresh Token
  │
  ▼
Issue New Tokens
  │
  ▼
Return Response
```

Successful refresh performs:

- Refresh token validation
- Session validation
- Session update
- Refresh token rotation
- Access token regeneration

Results:

- Previous refresh token becomes invalid
- New refresh token becomes active
- Session remains active

---

## Refresh Token Rotation

The system uses refresh token rotation.

Flow:

```text
Refresh Token A
      │
      ▼
Refresh Request
      │
      ▼
Refresh Token B
```

Behavior:

- Token A becomes invalid
- Token B becomes active
- Session continues

Benefits:

- Reduced replay attack risk
- Improved session security
- Better control over token lifecycle

---

## Logout Flow

Purpose:

- Terminate the current session

Flow:

```text
Client
  │
  ▼
POST /auth/logout
  │
  ▼
Revoke Session
  │
  ▼
Clear Refresh Cookie
  │
  ▼
Success
```

Actions:

- Session revoked
- Refresh token invalidated
- Cookie removed

Only the current session is affected.

Other active sessions remain valid.

---

## Logout-All Flow

Purpose:

- Terminate all active sessions for the authenticated user

Flow:

```text
Client
  │
  ▼
POST /auth/logout-all
  │
  ▼
Find User Sessions
  │
  ▼
Revoke All Sessions
  │
  ▼
Clear Refresh Cookie
  │
  ▼
Success
```

Actions:

- All user sessions revoked
- All refresh tokens invalidated
- Current refresh cookie removed

All devices must authenticate again.

---

## GetMe Flow

Purpose:

- Return authenticated user information

Flow:

```text
Client
  │
  │ Access Token
  ▼
GET /auth/me
  │
  ▼
JWT Validation
  │
  ▼
Return Payload Data
```

Returned fields:

- id
- username
- iat
- exp

No database lookup is required.

The endpoint uses data already present in the validated JWT payload.

---

## Session Model

Current sessions represent authenticated refresh-token lifecycles.

Responsibilities:

- Track active sessions
- Support token rotation
- Support logout
- Support logout-all
- Support multi-device login

Each login creates a separate session.

Examples:

```text
User
 ├─ Session A (Laptop)
 ├─ Session B (Mobile)
 └─ Session C (Tablet)
```

Revoking one session does not affect the others.

Logout-all revokes every session belonging to the user.

---

## Security Considerations

Implemented protections:

- Argon2id password hashing
- JWT signature validation
- JWT issuer validation
- JWT audience validation
- Refresh token rotation
- Session revocation
- HTTP-only refresh cookies

Current architecture:

```text
Stateless Access Token
            +
Stateful Refresh Session
```

This balances scalability, security, and session management capabilities.
