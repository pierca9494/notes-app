# Notes App

Minimal notes application with a NestJS API backed by PostgreSQL, plus a Vite + React frontend styled with Sass following the 7–1 architecture.

## TL;DR - Quick Start with Docker Compose

```bash
docker compose up --build
```

That's it! The app will be available at:
- **Frontend**: http://localhost:5173
> **For details on funcionalities [frontend README](./frontend/README.md).**
- **Backend API**: http://localhost:3000/api
> **For details on funcionalities [backend README](./backend/README.md).**
- **Swagger Docs**: http://localhost:3000/api/docs

This starts PostgreSQL, runs migrations, builds and serves the frontend, and starts the API server.

## Project Structure

- `backend/` – NestJS service exposing the REST API and database migrations
- `frontend/` – Vite React client styled with modular Sass partials
- `docker-compose.yml` – One-command setup for PostgreSQL, API, and frontend
- `abs.md` – Math.abs ideation exercise (see below)

## Tech Stack

- **API**: NestJS, TypeScript, TypeORM, PostgreSQL
- **Frontend**: React 19, Vite, TypeScript, Sass (7–1 pattern)
- **Tooling**: Docker Compose, ESLint, Prettier, Jest (generated)

## Getting Started (Local)

### Backend

```bash
cd backend
npm install
cp env.example .env
npm run migration:run
npm run start:dev
```

Environment variables (see `backend/src/config/env.validation.ts` for full list):

- `PORT` – API port (default `3000`)
- `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`
The API is served at `http://localhost:3000/api`. Main endpoints:

- `GET /api/notes` – list all notes
- `POST /api/notes` – create a note (body: `{ title, content }`)
- `PUT /api/notes/:id` – update a note (body: `{ title?, content? }`)
- `DELETE /api/notes/:id` – remove a note

The backend API is fully documented using **Swagger/OpenAPI 3.0** specification, providing interactive documentation and machine-readable API schemas.

### Accessing the Documentation

When the server is running, the documentation is available at:

- **Swagger UI**: `http://localhost:3000/api/docs` - Interactive API documentation with try-it-out functionality
- **OpenAPI JSON**: `http://localhost:3000/api/docs-json` - Raw OpenAPI 3.0 specification in JSON format


### Frontend

```bash
cd frontend
npm install
cp env.example .env.local
npm run dev -- --host
```

Visit `http://localhost:5173`. Updates are hot-reloaded. The client automatically handles loading/error states and optimistic cache invalidation (refresh button triggers a refetch).

## Docker Compose

```bash
docker compose up --build
```

This spins up:

- `postgres`: PostgreSQL 16 with persisted volume `postgres-data`
- `backend`: NestJS API (runs TypeORM migrations on start)
- `frontend`: Static React build served via Nginx (available at `http://localhost:5173`)

The frontend build receives `VITE_API_URL=http://backend:3000/api` at build time so it targets the API container.

## Math.abs Exercise

See `abs.md` at the repository root for brainstorming alternate TypeScript implementations of `Math.abs`.

