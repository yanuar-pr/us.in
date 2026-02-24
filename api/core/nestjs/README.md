# Auth Service — v1

A focused authentication foundation built with NestJS.

This project implements a minimal but production-conscious login system designed to establish identity as the first architectural boundary of a backend system.

---

## Objective

To build a clean, stable authentication layer that:

- Verifies user identity securely
- Issues JWT tokens
- Maintains backward compatibility for password hashing
- Avoids feature creep beyond defined scope

This repository intentionally limits behavior to **login authentication only**.

---

## Architectural Scope

### Included

- Username + password login endpoint
- JWT-based authentication
- Secure password verification
- Support for multiple hashing algorithms:
  - `bcrypt` (legacy compatibility)
  - `argon2id` (modern recommended variant)
- Repository layer separation:
  - `users`
  - `user_credentials`

### Explicitly Excluded

- User registration
- Password reset / rotation
- Role-based authorization
- OAuth / SSO
- Multi-factor authentication

The exclusions are intentional to preserve clarity and architectural focus in v1.

---

## Password Strategy

Passwords are stored as self-describing hashes.

Supported formats:

- `$2b$...` → bcrypt
- `$argon2id$...` → argon2id

The system automatically selects the correct verification algorithm based on the hash prefix.

This design:

- Avoids database coupling to hashing algorithms
- Supports safe algorithm migration
- Preserves backward compatibility

---

## Authentication Flow

1. Client submits `username` and `password`
2. System retrieves credential record
3. Password is verified against stored hash
4. On success:
   - JWT issued
   - JWT returned in cookies
   - Response includes:
     - `user.id`
     - `user.display_name`

No session storage is used.

---

## 🗄 Database Design

Core tables:

- `users`
- `user_credentials`

Passwords are never stored in plain text.

Hash length supports modern algorithms (e.g., argon2id).

---

# Tech Stack

- NestJS
- TypeScript
- MySQL
- JWT
- bcrypt
- argon2 (argon2id variant)

---

# Running Locally

## Install dependencies

```bash
npm install
```

## Run development server

```bash
npm run start:dev
```

## Build

```bash
npm run build
```

## Run tests

```bash
npm run test
```
