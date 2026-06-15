# Database

## Overview

This directory contains the database design and implementation used by the us.in platform.

The structure is designed to support:

- Clear database organization
- Bootstrap installation from scratch
- Incremental schema evolution
- Multiple database engines
- Learning and experimentation

The current implementation targets MySQL, while allowing additional database engines to be introduced in the future.

---

## Supported Databases

| Database   | Status    |
| ---------- | --------- |
| MySQL 8.x  | Supported |
| MySQL 5.7  | Supported |
| PostgreSQL | Planned   |

---

## Directory Structure

```text
db
└─ core
   ├─ design
   │  └─ schema.dbml
   │
   └─ mysql
      ├─ init
      │  ├─ schema
      │  │  ├─ database.sql
      │  │  ├─ install.sql
      │  │  │
      │  │  ├─ tables
      │  │  │
      │  │  └─ constraints
      │  │
      │  ├─ system.sql
      │  └─ seed.sql
      │
      └─ migrations
```

### Directory Responsibilities

| Directory        | Purpose                        |
| ---------------- | ------------------------------ |
| design           | Database design artifacts      |
| mysql/init       | Bootstrap installation scripts |
| mysql/migrations | Incremental schema updates     |

---

## Database Design

Location:

```text
core/design/schema.dbml
```

The database model is maintained using DBML and is fully compatible with dbdiagram.io.

Benefits:

- Human-readable schema definition
- Visual database diagrams
- Easier schema reviews
- Documentation support
- Faster onboarding for visual learners

The DBML file can be imported directly into dbdiagram.io to generate an interactive schema diagram.

This is particularly useful for developers who prefer understanding database relationships visually rather than reading SQL definitions.

The design model should be updated whenever the database schema changes.

---

## Bootstrap Installation

Bootstrap scripts create a new database from scratch.

Typical use cases:

- Local development
- First-time installation
- Test environments
- Environment provisioning

Installation order:

```text
1. schema/install.sql
2. system.sql
3. seed.sql (optional)
```

### Schema

Location:

```text
core/mysql/init/schema/
```

Responsibilities:

- Database creation
- Table creation
- Foreign key creation

Tables and constraints are intentionally separated to avoid dependency-ordering issues.

### System Data

Location:

```text
core/mysql/init/system.sql
```

Contains application records required by the system.

Examples:

- System users
- Internal configuration
- Required reference data

### Seed Data

Location:

```text
core/mysql/init/seed.sql
```

Contains sample records used for:

- Development
- Testing
- Demonstrations

Seed data is optional and should not be required in production environments.

---

## Migration Strategy

Location:

```text
core/mysql/migrations/
```

Migrations represent incremental database changes applied after initial installation.

Example:

```text
migrations/
└─ v1_authentication
   ├─ 260315_01_create_database.sql
   ├─ 260315_02_create_users.sql
   ├─ 260315_03_create_user_credentials.sql
   └─ install.sql
```

Migration rules:

- Execute migrations in chronological order
- Do not modify committed migration files
- Introduce schema changes using new migration files

This approach provides a clear history of database evolution.

---

## Installing MySQL

### Windows

Recommended:

- MySQL Community Server
- MySQL Workbench (optional)

Verify installation:

```bash
mysql --version
```

Start the service:

```cmd
net start MySQL80
```

### Ubuntu / Debian

Install:

```bash
sudo apt update
sudo apt install mysql-server
```

Verify installation:

```bash
mysql --version
```

Start MySQL:

```bash
sudo systemctl start mysql
```

Check status:

```bash
sudo systemctl status mysql
```

### macOS

Using Homebrew:

```bash
brew install mysql
```

Start MySQL:

```bash
brew services start mysql
```

Verify installation:

```bash
mysql --version
```

---

## Initializing the Database

### Windows

Navigate to the schema directory:

```cmd
cd db\core\mysql\init\schema
```

Connect to MySQL:

```cmd
mysql -h 127.0.0.1 -u root -p
```

Run schema installation:

```sql
source install.sql;
```

Run seed data:

```sql
source ../seed.sql;
```

### Linux / macOS

Run directly from the project root:

```bash
mysql -h 127.0.0.1 -u root -p < db/core/mysql/init/schema/install.sql
mysql -h 127.0.0.1 -u root -p < db/core/mysql/init/seed.sql
```

---

## Contributor Guidelines

When modifying the database:

1. Update `design/schema.dbml`
2. Add a new migration script
3. Update the bootstrap schema if necessary
4. Verify installation from a clean database

This ensures new installations and existing environments remain consistent.

---

## Design Principles

The database structure follows several principles:

### Separation of Concerns

- design → conceptual model
- init → bootstrap installation
- migrations → schema evolution

### Dependency-Safe Installation

Tables and constraints are separated to simplify schema installation.

### Immutable Migrations

Committed migrations should never be modified.

### Human-Readable Structure

Directories and scripts are organized to make database evolution easy to understand and maintain.
