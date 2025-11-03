# Notes App – Frontend (Condensed)

React 19 + TypeScript + Vite UI powered by a small design system and modular Sass. This document condenses the original README to ~250 lines while preserving the same information.

> For installation and run commands, see the main project guide: [../README.md](../README.md)

## Contents

- Architecture Overview
- Domain Model & Types
- State Management (`useNotes`)
- API Integration
- Component Architecture
- Search & Views
- Styling Architecture
- Accessibility
- Error Handling

## Architecture Overview

Layered structure with strict separation of concerns and strong typing.

```
App.tsx (orchestrates pages & state wiring)
  ↓
Components (UI logic)
  ↓
Hooks (business logic & composition)
  ↓
API layer (fetch helpers)
  ↓
Backend API
```

Key technologies:
- React 19, TypeScript, Vite
- Sass (7-1 architecture)
- Custom hooks
- Fetch API
- react-hot-toast

Design principles:
- Type safety and clear contracts
- Separation of concerns and composability
- Accessibility-first semantics
- Performance: optimistic updates, debounced search, minimal re-renders

## Domain Model & Types

Two note types, each with its lifecycle.

Simple Notes
- `active` (default)
- `archived`

Todo Notes
- `idle` (default)
- `in_progress`
- `completed`
- `archived`

Core type shape (see `src/types/note.ts`):

```ts
interface Note {
  id: string;
  title: string;   // ≤120 chars
  content: string; // ≤1000 chars
  type: NoteType;
  status: NoteStatus;
  createdAt: string;
  updatedAt: string;
}

type CreateNotePayload = {
  title: string;
  content: string;
  type?: NoteType;
  status?: NoteStatus;
};

type UpdateNotePayload = Partial<CreateNotePayload>;
```

Helpers (selected):
- `getStatusLabel(type, status)` – human-readable labels
- `isCompletedTodoStatus(status)` – guard for completed todos
- `TODO_ACTIVE_STATUSES` – allowed active todo states
- `DEFAULT_STATUS_BY_TYPE` – default status per type

## State Management (`useNotes`)

Centralized hook located in `src/hooks/useNotes.ts`.

State:
- `allNotes: Note[]` – master list
- `filteredNotes: Note[]` – search results
- `loading: boolean` – initial load
- `searching: boolean` – search request in-flight
- `error: string | null`
- `isCreating: boolean`
- `archivingIds`, `deletingIds`, `updatingIds`: `Set<string>` per operation

View segmentation:
1. Active – simple `active` + todos `idle|in_progress`
2. Completed – todos `completed`
3. Archived – any `archived`

Operations:
- `addNote(payload)` – optimistic create
- `editNote(id, payload)` – update
- `archiveNote(id)` / `restoreNote(id)` / `removeNote(id)`
- `changeStatus(id, status)`
- `searchNotes({ query, scope, view })` / `clearSearch()` / `refresh()`

Optimistic update flow:
1) mark item loading → 2) request → 3) update local → 4) refetch if searching → 5) clear loading. Failures set error without crashing.

## API Integration

HTTP client (`src/api/httpClient.ts`):
- Type-safe wrapper around fetch
- Base URL from `VITE_API_URL`
- JSON (de)serialization and DELETE handling
- Consistent error mapping

Notes API (`src/api/notes.ts`):
- `fetchNotes(params)` – GET with `status`, `view`, `search`
- `createNote(payload)` – POST
- `updateNote(id, payload)` – PUT
- `archiveNote(id)` – PATCH
- `deleteNote(id)` – DELETE
- `updateNoteStatus(id, status)` – convenience

## Component Architecture

### AddNoteForm
Create new notes with validation, character counters, and two-column layout. Props:

```ts
{
  onSubmit: (payload: CreateNotePayload) => Promise<void>;
  isSubmitting: boolean;
}
```

### EditNoteModal
Read-only view with inline switch to edit mode; type-aware status validation; counters; loading and error handling. Props:

```ts
{
  note: Note | null;
  onClose: () => void;
  onSubmit: (id: string, payload: UpdateNotePayload) => Promise<void>;
  isSubmitting: boolean;
}
```

### NoteCard
Displays title, content preview, timestamps, type/status badges, and context-aware actions. Responsive grid and per-operation loading. Props:

```ts
{
  note: Note;
  variant: 'active' | 'archived' | 'completed';
  onEdit?: (note: Note) => void;
  onArchive?: (id: string) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onRestore?: (id: string) => Promise<void>;
  onStatusChange?: (id: string, status: NoteStatus) => Promise<void>;
  isArchiving?: boolean;
  isDeleting?: boolean;
  isUpdating?: boolean;
}
```

### NoteList
Simple renderer for lists of `NoteCard` with empty state forwarding and handlers. Props mirror `NoteCard` collections.

## Search & Views

Search features:
1. 250ms debounce
2. Scope: `current` (active view) or `all` (aggregate)
3. Aggregated results when scope is `all` (grouped by view with counts)
4. Results stay fresh after mutations
5. Distinct loading indicators for initial load vs search

Search UI highlights:
- Rounded input with clear button
- Scope toggle pills
- Status indicator when searching
- Grid layout for aggregated results (3→2→1 responsive)

Views (tabs):
1. Active (with sub-tabs Simple Notes / To‑do Tasks)
2. Completed
3. Archive

Rendering (in `App.tsx`):
- Builds view configuration via `useMemo`
- Conditionally renders loader, aggregated search, or view-specific lists and empty states

## Styling Architecture

7-1 Sass pattern (`src/styles`):

```
abstracts/  # variables, functions, mixins
base/       # reset, typography
components/ # button, card, form, modal
layout/     # app container
pages/      # notes page
themes/     # light theme tokens
vendors/    # third‑party overrides
main.scss   # entry point
```

Design tokens (from `abstracts/_variables.scss`):
- Colors: surface, border, text, accent, danger, success
- Spacing: xs 0.5rem, sm 0.75rem, md 1rem, lg 1.5rem, xl 2rem
- Radius: sm, md, lg, full
- Shadows: small card shadow
- Transitions: fast 150ms, base 250ms
- Typography: Inter (UI), JetBrains Mono (code)
- Container width: 720px

Helpers:
- `spacing($size)` and `shadow($level)` functions
- Mixins: `flex-stack`, `focus-ring`, `surface`

Responsive:
- ≥960px → 3-column cards; below → 2 then 1
- ≤900px → form stacks
- ≤720px → scope controls stack
- ≤640px → card actions full-width

Notes page layout specifics:
- Page scrolls until the notes panel hits top padding; thereafter only the notes list scrolls
- In All-view search, the results grid scrolls inside the panel
- Search area and view tabs remain visible within the panel

## Accessibility

Semantic structure:
- `<article>` for note cards
- `<nav>` for tab controls
- `<section>` for grouped content
- `<form>` with labeled inputs
- `<button>` for all interactions

ARIA & interaction:
- `aria-label` on icon buttons
- `aria-live="polite"` for dynamic updates
- `aria-selected` for tabs, `aria-pressed` for toggles
- `aria-labelledby` on sections
- Modal uses `role="dialog"` + `aria-modal="true"`

Keyboard:
- Predictable tab order
- Enter activates controls; Esc closes modal
- Focus rings appear only on keyboard navigation (via mixin)

Screen reader support:
- Announces loading, empty states, and status updates
- Action labels are descriptive and contextual

## Error Handling

User feedback via `react-hot-toast`:
- Success: created, updated, archived, restored, deleted, status changed
- Errors: server validation, network, and operation failures

Operation-level handling:
1. Try/catch per operation
2. Toasts for success and failure
3. Graceful fallbacks without UI crashes
4. Field-specific messages surfaced from backend where available

Network errors:
1. Check `response.ok`
2. Attempt to parse structured error JSON
3. Fallback to status text
4. Throw `Error` with meaningful message consumed by UI/toasts

Validation:
- Client-side: empty fields, length limits (title ≤120, content ≤1000), live counters
- Server-side: detailed messages surfaced to users

---

## Getting Started

See the [main project README](../README.md) for environment variables, commands, and Docker usage.
