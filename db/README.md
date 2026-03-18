# Database

This directory contains the **database design and implementation** for the project.

The goal of this structure is to keep the database **clear, maintainable, and easy to bootstrap**, while also supporting **incremental schema evolution**.

It is designed to be understandable by both:

- developers working on the application
- people learning how database-driven systems are structured

# Structure

Directory layout:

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
      │  │  │  ├─ users.sql
      │  │  │  └─ user_credentials.sql
      │  │  │
      │  │  └─ constraints
      │  │     └─ fk_user_credentials_user.sql
      │  │
      │  ├─ system.sql
      │  └─ seed.sql
      │
      └─ migrations
         └─ v1_authentication
            ├─ 260315_01_create_database.sql
            ├─ 260315_02_create_users.sql
            ├─ 260315_03_create_user_credentials.sql
            └─ install.sql
```

The database directory is organized into two main parts:

- Design
- Instance

## Design

Contains the **database design model** used for documentation and visualization.

These files describe the **conceptual structure of the database** and can be used with tools such as **dbdiagram.io** to generate visual diagrams.

## Instance

Contains the **database implementation**.

Currently the project provides an implementation for **MySQL**, but the structure allows additional database engines to be added later (for example PostgreSQL).

The implementation is separated into two main purposes:

- bootstrap installation (`init/`)
- incremental updates (`migrations/`)

# Bootstrap Installation

The `init` directory contains scripts required to **create a new database from scratch**.

Typical usage:

- first-time installation
- local development setup
- automated environment provisioning

Structure example:

```
init/
  schema/
    database.sql
    install.sql

    tables/
    constraints/

  system.sql
  seed.sql
```

## `schema/`

Defines the **database structure**.

Tables and foreign key constraints are separated to avoid dependency ordering problems.

Example:

```
schema/
  database.sql
  install.sql

  tables/
    users.sql
    user_credentials.sql

  constraints/
    fk_user_credentials_user.sql
```

Tables are created first, followed by constraints.

`install.sql` runs the schema scripts in the correct order.

## `system.sql`

Contains **system-level records** required for the application to operate.

Examples may include:

- system users
- internal configuration
- mandatory reference records

## `seed.sql`

Contains **sample or demo data**.

This data is primarily used for:

- development environments
- testing
- demonstrations

Seed data should **not be required for production systems**.

## Idempotent Scripts

Data initialization scripts in this repository are written to be **idempotent**, meaning they can be executed multiple times without causing errors or duplicate records.

### MySQL Compatibility

Database scripts are written to work with both **MySQL 5.7 and MySQL 8.x**.

Some scripts use the `VALUES()` function in `ON DUPLICATE KEY UPDATE`.
This syntax is **deprecated in MySQL 8.0.20+**, which may produce a warning when the script runs.

The warning is expected and can be safely ignored.
The syntax is intentionally kept to maintain compatibility with older MySQL versions.

MySQL pattern:

```sql
INSERT ... ON DUPLICATE KEY UPDATE
```

# Incremental Updates

The `migrations` directory contains **versioned schema changes** applied after the initial installation.

Examples:

```
migrations/
  v1_authentication/
    260315_01_create_database.sql
    260315_02_create_users.sql
    260315_03_create_user_credentials.sql
    install.sql
```

Migration scripts are executed **in chronological order**.

Rules for migrations:

- migrations should **never be modified after being committed**
- new schema changes must always be introduced via a new migration file

# Installation Flow

A typical installation process follows this order:

```
1. schema/install.sql
2. system.sql
3. seed.sql (optional)
```

This ensures that:

1. the database structure exists
2. required system records are present
3. optional development data can be added

# Design Principles

This database structure follows several principles:

## Clear separation of concerns

- **design** → conceptual schema
- **init** → bootstrap installation
- **migrations** → schema evolution

## Dependency-safe schema installation

Tables and constraints are separated to avoid foreign key ordering issues.

## Immutable migrations

Once committed, migration files should never be changed.

## Human-readable structure

Files are organized so that both engineers and learners can understand the database layout.

# Notes for Contributors

When modifying the database:

1. Update the design model (`design/schema.dbml`) if the schema changes.
2. Add a new migration script under `migrations/`.
3. Update the bootstrap schema in `init/schema/` to reflect the latest structure.

This ensures that both **new installations** and **existing systems** remain consistent.

# Learning Purpose

This repository intentionally uses a **clear and explicit structure** so that people learning backend or database development can see:

- how database schemas are organized
- how migrations work
- how bootstrap installation differs from incremental updates
