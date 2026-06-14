# us.in

## Overview

**us.in** is a portfolio project for a collaborative task management platform.

The project is intentionally developed as a collection of independent but related applications, allowing each architectural boundary to evolve separately while remaining part of a larger ecosystem.

The long-term vision includes:

- Backend services
- Web applications
- Mobile applications
- External integrations
- Shared database design
- Multi-version system evolution

Rather than building a large monolithic application from the beginning, the platform evolves through small and well-defined milestones.

Each version focuses on a specific architectural objective while preserving previous milestones for learning, experimentation, and comparison.

---

## Current Status

### Available Components

| Area               | Technology            | Status    |
| ------------------ | --------------------- | --------- |
| Backend API        | NestJS                | Available |
| Web Application    | Next.js               | Planned   |
| Mobile Application | Android               | Planned   |
| Integrations       | OAuth / Notifications | Planned   |
| Database           | MySQL                 | Available |

### Current Focus

The current implementation establishes the platform's authentication and session-management foundation through the NestJS backend service.

Implemented capabilities include:

- Login
- JWT authentication
- Refresh token rotation
- Session persistence
- Logout
- Logout-all
- Multi-session support
- Automated testing

---

## Repository Structure

```text
us.in
│
├─ api/
│   ├─ core/
│   │   └─ nestjs/
│   │
│   └─ integrations/
│       ├─ oauth/
│       └─ notifications/
│
├─ web/
│
├─ mobile/
│
├─ db/
│   └─ core/
│      ├─ design/
│      └─ mysql/
│
└─ docs/
```

### Directory Responsibilities

| Directory        | Purpose                                   |
| ---------------- | ----------------------------------------- |
| api/core         | Core backend services                     |
| api/integrations | External system integrations              |
| web              | Browser-based applications                |
| mobile           | Mobile applications                       |
| db/design        | Database design artifacts                 |
| db/mysql         | MySQL schema and seed scripts             |
| docs             | Architecture and supporting documentation |

---

## Architecture Principles

The project is designed around several principles:

### Incremental Evolution

Features are introduced through versioned milestones rather than large releases.

Benefits:

- Easier architectural review
- Smaller implementation scope
- Clear progression between versions

### Modular Applications

Each application type can evolve independently.

Examples:

- Backend APIs
- Frontend applications
- Mobile clients
- Integration services

### Technology Exploration

The repository is designed to support multiple implementations over time.

Potential future additions may include:

- Additional backend frameworks
- Additional databases
- Alternative client applications
- Integration providers

---

## Components

### Backend Services

Location:

```text
api/core/
```

Current implementation:

| Framework | Language   |
| --------- | ---------- |
| NestJS    | TypeScript |

Primary responsibilities:

- Authentication
- Session lifecycle management
- User identity
- API foundation

For detailed backend documentation, see:

```text
api/core/nestjs/README.md
```

### Web Applications

Location:

```text
web/
```

Planned responsibilities:

- User authentication
- Task management UI
- Workspace management
- Collaboration workflows

### Mobile Applications

Location:

```text
mobile/
```

Planned responsibilities:

- Mobile task management
- Push notifications
- Mobile collaboration workflows

### Integrations

Location:

```text
api/integrations/
```

Examples:

- OAuth providers
- Email delivery
- Notification services
- Messaging platforms

### Database

Location:

```text
db/core/
```

Current support:

| Database |
| -------- |
| MySQL    |

Contains:

- Schema design artifacts
- Initialization scripts
- Seed data

---

## Version History

### v1.1 — Authentication & Session Lifecycle

Scope:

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

### v1.0 — Authentication Foundation

Scope:

- User login
- Password verification
- JWT access token issuance
- bcrypt support
- argon2id support
- Automated testing

Architecture:

- Stateless authentication
- Access-token-based identity verification

---

## Getting Started

### Database

Initialize the MySQL database using scripts located under:

```text
db/core/mysql/
```

### Backend

Run the NestJS service:

```bash
cd api/core/nestjs
npm install
npm run start:dev
```

Additional setup instructions are available in:

```text
api/core/nestjs/README.md
```

---

## Documentation

Additional architecture and design documents are available under:

```text
docs/
```

Examples:

- Architecture documentation
- Database design notes
- System diagrams

---

## Purpose

This repository serves as a long-term engineering portfolio focused on:

- Backend architecture
- Authentication systems
- Session management
- Testing strategies
- System evolution
- Full-stack application development

The goal is not simply to build a task management application, but to demonstrate how a software platform can evolve through deliberate architectural milestones while maintaining clarity, testability, and maintainability.
