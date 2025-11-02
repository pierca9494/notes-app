# Notes API - Backend

RESTful API for a notes application built with NestJS, TypeORM, and PostgreSQL. This document explains the architecture, design decisions, and functionality of the backend service.

> **For setup and running instructions, see the [main README](../README.md).**

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Note Domain Model](#note-domain-model)
- [API Design](#api-design)
- [Query Filtering System](#query-filtering-system)
- [Database Design](#database-design)
- [Validation Strategy](#validation-strategy)
- [Logging Strategy](#logging-strategy)
- [Configuration Management](#configuration-management)

## Architecture Overview

This backend follows **NestJS**'s modular architecture pattern, organized around feature modules. Key architectural decisions:

- **TypeORM** for database access with migrations (no `synchronize: true`) to ensure version-controlled schema changes
- **Class-based validation** with `class-validator` and `class-transformer` for type-safe DTOs
- **Configuration module** (`@nestjs/config`) for environment-based settings with runtime validation
- **Structured logging** via Pino for production-ready observability
- **Global validation pipe** with whitelisting to prevent injection of unexpected properties

The application exposes a RESTful API under the `/api` prefix with CORS enabled for frontend integration.

## Note Domain Model

### Note Types

Notes support two types with different lifecycle states:

- **`simple`**: Basic notes that can be active or archived. Intended for quick notes, reminders, or general information.
- **`todo`**: Task-oriented notes with a workflow: `idle` → `in_progress` → `completed` → `archived`. Supports tracking task progress.

### Status System

The status system enforces business rules based on note type:

**Simple Notes:**
- `active` - Default state for new simple notes
- `archived` - Archived simple notes (Soft-deletion)

**Todo Notes:**
- `idle` - Default state for new todos (not started)
- `in_progress` - Active work on the todo
- `completed` - Finished todos
- `archived` - Archived todos (Soft-deletion)

### Design Rationale

This two-tier system (type + status) provides:

1. **Type safety**: Invalid status/type combinations are rejected at the service layer
2. **Clear defaults**: New notes get appropriate default statuses (`simple` → `active`, `todo` → `idle`)
3. **Explicit workflows**: Todos have a natural progression, while simple notes stay minimal
4. **Backward compatibility**: Type defaults to `simple` if not specified, maintaining API flexibility

The validation logic in `NotesService.ensureStatusMatchesType()` prevents invalid combinations (e.g., a `simple` note cannot be `in_progress`).

## API Design

### Endpoints

All endpoints are under `/api/notes`:

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/notes` | List notes with optional filtering (see [Query Filtering](#query-filtering-system)) |
| `POST` | `/api/notes` | Create a new note |
| `PUT` | `/api/notes/:id` | Fully update a note (all fields optional but validated) |
| `PATCH` | `/api/notes/:id/archive` | Convenience endpoint to archive a note |
| `DELETE` | `/api/notes/:id` | Permanently delete a note (only if archived) |

### Design Decisions

1. **UUID primary keys**: Using UUIDs instead of auto-incrementing integers prevents enumeration attacks and simplifies distributed systems.

2. **PUT vs PATCH**: We use `PUT` for updates (though all fields are optional) to be explicit about full resource replacement semantics. The separate `PATCH /archive` endpoint provides a clear, discoverable way to archive notes.

3. **Deletion restrictions**: Only archived notes can be permanently deleted (`DELETE`). This implements a soft-delete pattern where archiving is the reversible action, and deletion is permanent. This prevents accidental data loss.

4. **HTTP status codes**:
   - `200 OK` - Successful GET/POST/PUT/PATCH
   - `204 No Content` - Successful DELETE
   - `400 Bad Request` - Validation errors or invalid status/type combinations
   - `404 Not Found` - Note not found
   - `409 Conflict` - Business rule violation (e.g., trying to delete non-archived note)

## Query Filtering System

The `GET /api/notes` endpoint supports flexible filtering through query parameters:

### Parameters

- **`status`**: Filter by exact status (e.g., `?status=completed`)
- **`view`**: Filter by semantic view (e.g., `?view=active`, `?view=completed`, `?view=archived`)
- **`search`**: Full-text search across `title` and `content` fields (case-insensitive, partial match)

### View System

The `view` parameter maps to status groups:

- **`active`**: Notes with status `active`, `idle`, or `in_progress` (all non-completed, non-archived notes)
- **`completed`**: Notes with status `completed`
- **`archived`**: Notes with status `archived`

**Why views?** This abstraction allows the frontend to query semantically meaningful categories without knowing the underlying status values. For example, "show me active todos" doesn't require knowing whether they're `idle` or `in_progress`.

### Filtering Logic

Filters are combined with AND logic and applied via TypeORM's query builder:

1. **Status/view filtering**: If `status` is provided, it takes precedence. Otherwise, `view` maps to multiple statuses using an `IN` clause.
2. **Search**: Uses SQL `LIKE` with lowercase matching on both `title` and `content`. The search term is trimmed and wrapped with `%` for partial matching.
3. **Ordering**: Results are always ordered by `createdAt DESC` (newest first).

**Example query:**
```
GET /api/notes?view=active&search=meeting
```
Returns all active/idle/in_progress notes containing "meeting" in title or content, ordered newest first.

## Database Design

### Schema

The `notes` table uses:

- **UUID primary key** (`id`) with `uuid_generate_v4()` default
- **PostgreSQL ENUMs** for `type` and `status` to enforce domain constraints at the database level
- **Timestamps**: `created_at` and `updated_at` managed automatically by TypeORM
- **Index**: `created_at DESC` index for efficient ordering

### Migration Strategy

We use **TypeORM migrations** instead of `synchronize: true` because:

1. **Version control**: Schema changes are tracked in git
2. **Production safety**: No risk of accidental schema modifications
3. **Rollback capability**: Migrations can be reverted
4. **Team collaboration**: Everyone applies the same migrations in order

The migration creates:
- PostgreSQL extension `uuid-ossp` for UUID generation
- Two ENUM types (`notes_type_enum`, `notes_status_enum`)
- The `notes` table with constraints
- Index on `created_at` for query performance

## Validation Strategy

### Request Validation

All incoming data is validated through **NestJS validation pipes** configured globally:

```typescript
new ValidationPipe({
  whitelist: true,           // Strip unknown properties
  transform: true,           // Auto-transform to DTO types
  forbidUnknownValues: true, // Reject unknown properties
})
```

### DTO Validation

DTOs use `class-validator` decorators:

- **CreateNoteDto**: `title` and `content` are required; `type` and `status` are optional (defaults applied in service)
- **UpdateNoteDto**: All fields are optional for partial updates
- **Constraints**: `@MaxLength(120)` on title, `@IsEnum()` for type/status, `@IsString()` and `@IsNotEmpty()` for text fields

### Business Logic Validation

Beyond DTO validation, the service layer enforces:

1. **Status/type compatibility**: Ensures statuses match their note type (validated via `VALID_STATUSES_BY_TYPE`)
2. **Deletion restrictions**: Only archived notes can be deleted
3. **Default resolution**: When type changes, status defaults to the new type's default if not explicitly provided

### Error Handling

Exceptions follow NestJS conventions:
- `NotFoundException` - Resource not found (404)
- `BadRequestException` - Validation/business rule violations (400)
- `ConflictException` - State conflicts (409, e.g., deleting non-archived note)

## Logging Strategy

We use **Pino** for structured logging, chosen for:

1. **Performance**: One of the fastest Node.js loggers
2. **Structured output**: JSON logs in production, readable format in development
3. **NestJS integration**: `nestjs-pino` provides HTTP request/response logging out of the box

### Configuration

Logging behavior adapts to environment:

- **Development**: Pretty-printed, colorized logs via `pino-pretty`
- **Production**: JSON logs for machine parsing and log aggregation tools
- **Auto-detection**: `LOG_PRETTY=auto` (default) enables pretty printing outside production

The logger captures:
- All HTTP requests/responses automatically
- Error stack traces via `LoggerErrorInterceptor`
- Custom context (`HTTP`) for filtering in log aggregation systems

### Log Levels

Controlled via `LOG_LEVEL` environment variable (default: `debug`). Supported levels: `trace`, `debug`, `info`, `warn`, `error`, `fatal`.

## Configuration Management

Configuration is managed through `@nestjs/config` with:

### Environment Validation

All environment variables are validated at startup via `env.validation.ts` using `class-validator`. This ensures:
- Required variables are present
- Types are correct (e.g., `PORT` must be a positive integer)
- The application fails fast with clear error messages if configuration is invalid

### Configuration Structure

Settings are grouped into logical namespaces:

- **`app`**: Application settings (port)
- **`database`**: PostgreSQL connection details
- **`logging`**: Logger configuration (level, pretty printing)

Configuration is type-safe through TypeScript inference from the factory function return type.

### Environment Files

The config module loads from (in order):
1. `.env.local` (local overrides, typically gitignored)
2. `.env` (default environment file)

See `env.example` for the complete list of required and optional variables.

---

## Getting Started

For setup instructions, environment configuration, and how to run the application locally or with Docker, see the [main project README](../README.md).
