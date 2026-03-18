# us.in

## Project Overview

**us.in** is a portfolio project for a task management platform, showcasing modular and versioned system design to support team collaboration across tasks, documentation, and workflows.

The repository evolves through clearly scoped versions so that learners and reviewers can explore the system incrementally as new capabilities are introduced.

Each version focuses on a specific architectural boundary while preserving earlier milestones for reference and experimentation.

The long-term goal of the project is to demonstrate:

- clean backend architecture
- version-based system evolution
- multi-database support
- multi-language backend implementations

## Project Scope

The overall domain of the project is **task management**.

However, development is intentionally staged through versions to avoid premature complexity.

## Structure

```
us.in
│
├─ api/
│   ├─ core/
│   │   └─ nestjs/           # core backend services
│   │
│   └─ integrations/         # external systems and 3rd-party services
│       ├─ oauth/            # future OAuth providers
│       └─ notifications/    # email, push, messaging services
│
├─ web/                      # browser-based user interfaces
│
├─ mobile/                   # mobile applications
│   └─ android/              # future Android client
│
├─ db/
│   └─ core/
│      ├─ design/            # database schema design artifacts
│      └─ mysql/             # MySQL schema and seed scripts
│
└─ docs/
    ├─ backend-architecture.md
    └─ images/
```

### Directory Responsibilities

| Directory        | Purpose                                             |
| ---------------- | --------------------------------------------------- |
| `db/design`      | Database schema design artifacts                    |
| `db/mysql`       | MySQL initialization and seed scripts               |
| `backend/nestjs` | NestJS authentication service                       |
| `docs`           | Architecture documentation and supporting materials |

## License

This project is licensed under the MIT License.

# Versions

Each major milestone is preserved in a dedicated branch so the project
can be explored version-by-version.

| Version | Branch    | Scope                     |
| ------- | --------- | ------------------------- |
| v1      | `v1-auth` | Authentication foundation |

Example:

```bash
git checkout v1-auth
```

## Authentication Foundation (v1)

The first version focuses exclusively on **identity verification**.

Scope:

- user login
- JWT cookie authentication
- MySQL database schema
- NestJS backend implementation

No domain features such as tasks or workspaces are included yet.

This version establishes the **identity layer** that future domain services
will build upon.

# Installation

The project can be run locally by setting up three components:

1. database
2. backend service
3. client application (web or mobile)

Each component may support multiple implementations as the project evolves.

## 1. Database Setup

Database engines are located under the `db/` directory.

```
db/
  design/
  mysql/
```

Currently supported:

| Engine | Directory       |
| ------ | --------------- |
| MySQL  | `db\core\mysql` |

### MySQL Setup

Database scripts are located under:

```
db/core/mysql/init/
```

Current files:

```
db/core/mysql/init/
  schema/
    install.sql
    database.sql
    tables/
    constraints/
  seed.sql
```

**Windows (Command Prompt)**

1. Navigate to the schema directory:

   ```cmd
   cd db\core\mysql\init\schema
   ```

2. Start MySQL:

   ```cmd
   mysql -h 127.0.0.1 -u root -p
   ```

3. Run schema initialization:

   ```sql
   source install.sql;
   ```

4. Run seed script:

   ```sql
   source ../seed.sql;
   ```

**Linux / macOS / WSL (bash)**

Run directly from project root:

```bash
mysql -h 127.0.0.1 -u root -p < db/core/mysql/init/schema/install.sql
mysql -h 127.0.0.1 -u root -p < db/core/mysql/init/seed.sql
```

## 2. Backend Service

Backend implementations live in:

```
api/core/
```

Current implementation:

| Language   | Framework | Directory         |
| ---------- | --------- | ----------------- |
| TypeScript | NestJS    | `api/core/nestjs` |

### Run NestJS Backend

1. **Navigate to the service directory**

   ```bash
   cd api/core/nestjs
   ```

2. **Create the environment configuration**

   ```bash
   cp .env.example .env
   ```

3. **Edit the `.env` file**

   > Adjust these values according to your local database configuration.

   Update the required credentials:

   ```
   DB_HOST
   DB_PORT
   DB_USER
   DB_PASSWORD
   DB_NAME
   JWT_SECRET
   ```

4. **Install dependencies**

   ```bash
   npm install
   ```

5. **Start the development server**

   ```bash
   npm run start:dev
   ```

   The service starts at:

   ```
   http://localhost:3000
   ```

## 3. Client Applications

User-facing applications will live under:

```
web/
mobile/
```

Examples of future implementations:

| Platform          | Directory        |
| ----------------- | ---------------- |
| Web (React / Vue) | `web/`           |
| Android           | `mobile/android` |

Client applications are **not included in v1**.

## Quick Start (v1)

For the current version, the minimum setup is:

1. initialize the MySQL database
2. start the NestJS authentication service

Once running, the backend can be accessed locally for testing.

# Documentation

Additional documentation is available in the `docs/` directory.

| Document                  | Description                           |
| ------------------------- | ------------------------------------- |
| `backend-architecture.md` | Backend layered architecture overview |

Architecture documents describe how the system is structured and how
responsibilities are separated between components.

# Roadmap

Future versions will expand the system beyond authentication.

Planned areas include:

- workspaces
- task management
- authorization models
- additional backend implementations (Python, Java)
- PostgreSQL database support

These features will be introduced incrementally in future versions.

# Purpose of the Project

This repository is intentionally designed as a **learning-oriented backend system**.

The goals are to demonstrate:

- clean architecture principles
- incremental system evolution
- versioned development workflows
- backend implementation across multiple technologies

Rather than implementing a large monolithic application immediately,
the system evolves through **small, well-defined architectural milestones**.
