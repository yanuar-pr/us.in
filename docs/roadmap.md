# Roadmap

## Overview

The project evolves through incremental milestones rather than large feature releases.

Each version introduces a specific architectural capability while preserving previous milestones for reference, experimentation, and learning.

The roadmap represents intended direction rather than a fixed commitment.

---

## Current Version

### v1.1 — Authentication & Session Lifecycle (NestJS)

Implemented:

- Login
- JWT access tokens
- Refresh token rotation
- Session persistence
- Logout
- Logout-all
- GetMe endpoint
- Unified error handling
- Multi-session support
- Automated testing platform

Architecture:

- Stateless access tokens
- Stateful refresh-token sessions
- Database-backed session management

---

## Near-Term Goals

### Frontend Authentication

Objectives:

- React + Next.js application
- Login page
- Protected routes
- Profile page
- Logout flow
- Tailwind CSS integration

Authentication model:

- Access token stored in memory
- Refresh token stored in HTTP-only cookie
- Automatic token refresh

---

## Future Platform Capabilities

### Workspace Management

Potential capabilities:

- Workspace creation
- Workspace membership
- Team collaboration

### Task Management

Potential capabilities:

- Task creation
- Task assignment
- Task status tracking
- Activity history

### Authorization

Potential capabilities:

- Role-based permissions
- Workspace access control
- Resource ownership rules

### Notifications

Potential capabilities:

- Email notifications
- In-app notifications
- External messaging integrations

---

## Multi-Backend Exploration

Additional backend implementations may be explored to compare architectural approaches across technologies.

Potential candidates:

### Python + Django

Goals:

- Explore Django architecture
- Compare authentication implementations
- Compare ORM approaches

### Java + Spring Boot

Goals:

- Explore enterprise Java architecture
- Compare dependency injection patterns
- Compare testing strategies

---

## Database Expansion

Current support:

- MySQL

Potential future support:

- PostgreSQL

Goals:

- Cross-database compatibility
- Database portability
- Schema evolution comparison

---

## Integration Services

Potential integrations:

- OAuth providers
- Email delivery services
- Notification providers
- Third-party collaboration tools

---

## Version Strategy

Major milestones are preserved through dedicated branches.

This allows the project to be explored at different stages of evolution.

Example:

```bash
git checkout v1-auth
```

Benefits:

- Historical reference
- Architectural comparison
- Incremental learning
- Safer experimentation
