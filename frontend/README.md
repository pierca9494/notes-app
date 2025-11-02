# Notes App - Frontend

React 19 frontend application with TypeScript, Vite, and modular Sass. This document explains the architecture, functionality, design decisions, and code organization.

> **For setup and running instructions, see the [main README](../README.md).**

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Type System and Domain Model](#type-system-and-domain-model)
- [State Management](#state-management)
- [API Integration](#api-integration)
- [Component Architecture](#component-architecture)
- [Search System](#search-system)
- [View Management](#view-management)
- [Styling Architecture](#styling-architecture)
- [Accessibility](#accessibility)
- [Error Handling](#error-handling)

## Architecture Overview

The frontend follows a **layered architecture** with clear separation of concerns:

```
App.tsx (Orchestration)
    ↓
Components (UI Logic)
    ↓
Hooks (Business Logic)
    ↓
API Layer (Data Fetching)
    ↓
Backend API
```

**Key Technologies:**
- **React 19** with TypeScript for UI components
- **Vite** for fast development and optimized builds
- **Sass 7-1 Architecture** for maintainable stylesheets
- **Custom Hooks** for state management and business logic
- **Fetch API** for HTTP requests
- **react-hot-toast** for user notifications

**Design Principles:**
1. **Type Safety**: Full TypeScript coverage with strict types
2. **Separation of Concerns**: UI, logic, and data fetching are isolated
3. **Reusability**: Components and utilities are generic and composable
4. **Accessibility**: ARIA labels, semantic HTML, keyboard navigation
5. **Performance**: Optimistic updates, debounced search, efficient re-renders

## Type System and Domain Model

### Note Types and Status System

The application supports two note types with distinct status workflows:

**Simple Notes:**
- `active` - Default state for new simple notes
- `archived` - Soft-deletion state

**Todo Notes:**
- `idle` - Default state (not started)
- `in_progress` - Active work on the task
- `completed` - Finished task
- `archived` - Soft-deletion state

### Type Definitions

All types are defined in `src/types/note.ts`:

```typescript
interface Note {
  id: string;
  title: string;        // Max 120 characters
  content: string;      // Max 1000 characters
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

### Helper Functions

- `getStatusLabel(type, status)` - Returns human-readable status labels
- `isCompletedTodoStatus(status)` - Type guard for completed todos
- `TODO_ACTIVE_STATUSES` - Statuses available for active todos
- `DEFAULT_STATUS_BY_TYPE` - Default status for each type

## State Management

### useNotes Hook

The `useNotes` custom hook (`src/hooks/useNotes.ts`) centralizes all note-related state and operations.

**State Structure:**
- `allNotes: Note[]` - Master list of all notes
- `filteredNotes: Note[]` - Search results
- `loading: boolean` - Initial loading state
- `searching: boolean` - Search operation state
- `error: string | null` - Error messages
- `isCreating: boolean` - Create operation state
- `archivingIds: Set<string>` - Notes being archived
- `deletingIds: Set<string>` - Notes being deleted
- `updatingIds: Set<string>` - Notes being updated

**View Segmentation:**

Notes are categorized into three views:

1. **Active Notes**: Non-archived, non-completed notes
   - Includes: Simple notes (status: `active`) + Todos (status: `idle`, `in_progress`)
2. **Completed Notes**: Completed todos only
   - Includes: Todos with status `completed`
3. **Archived Notes**: All archived notes
   - Includes: Notes with status `archived` (both types)

**Operations:**

- `addNote(payload)` - Create a new note with optimistic updates
- `editNote(id, payload)` - Update note with loading tracking
- `archiveNote(id)` - Archive a note
- `restoreNote(id)` - Restore by resetting to default status for type
- `removeNote(id)` - Permanently delete archived note
- `changeStatus(id, status)` - Update todo status
- `searchNotes({ query, scope, view })` - Search with scope awareness
- `clearSearch()` - Reset search state
- `refresh()` - Refetch all notes

### Optimistic Updates

Operations update local state immediately for instant UI feedback:
1. Set loading state for the specific item
2. Perform API call
3. Update local state with server response
4. Refetch search results if search is active
5. Clear loading state

If an error occurs, the error state is set and the operation fails gracefully.

## API Integration

### HTTP Client

The generic HTTP client (`src/api/httpClient.ts`) provides:
- Type-safe request/response handling
- Environment-aware API URL (`VITE_API_URL`)
- Automatic JSON serialization
- Unified error handling with meaningful messages
- Proper handling of DELETE requests (no JSON parse)

### Notes API

All note endpoints are defined in `src/api/notes.ts`:

- `fetchNotes(params)` - GET with optional filtering (status, view, search)
- `createNote(payload)` - POST new note
- `updateNote(id, payload)` - PUT update note
- `archiveNote(id)` - PATCH archive note
- `deleteNote(id)` - DELETE permanent deletion
- `updateNoteStatus(id, status)` - Convenience wrapper

**Query Parameters:**
- `status` - Exact status filter
- `view` - Semantic view (`active`, `completed`, `archived`)
- `search` - Full-text search across title and content

## Component Architecture

### AddNoteForm

**Purpose**: Create new notes

**Features:**
- Two-column layout (meta fields + content)
- Type selector (Simple/To-do)
- Character counters for title (120 max) and content (1000 max)
- Client-side validation for empty fields and length limits
- Loading state during submission
- Form reset after successful creation
- Local error handling with toast notifications for API errors

**Props:**
```typescript
{
  onSubmit: (payload: CreateNotePayload) => Promise<void>;
  isSubmitting: boolean;
}
```

### EditNoteModal

**Purpose**: View and edit existing notes

**Features:**
- **View Mode** (default):
  - Read-only display of note details
  - Shows title, type, status, content
  - Displays created and last updated timestamps
  - Edit button (pen icon) to enter edit mode
- **Edit Mode**:
  - Editable form with pre-populated data
  - Character counters for title (120 max) and content (1000 max)
  - Type-aware status validation
  - Automatic status adjustment when type changes
  - Save Changes button only enabled when actual changes are detected
  - Cancel button restores original state
- Modal dialog with backdrop
- Loading state and error handling
- Focus trap and keyboard handling

**Props:**
```typescript
{
  note: Note | null;
  onClose: () => void;
  onSubmit: (id: string, payload: UpdateNotePayload) => Promise<void>;
  isSubmitting: boolean;
}
```

### NoteCard

**Purpose**: Display individual notes with actions

**Features:**
- Note title, content preview, and metadata
- Type and status badges
- Formatted timestamps using `Intl.DateTimeFormat`
- Shows "Created" timestamp for all notes
- Shows "Last updated" timestamp when note has been modified (when `updatedAt` differs from `createdAt`)
- Inline status selector for active todos
- Context-aware action buttons:
  - **Active**: Edit, Archive
  - **Completed**: Archive, Restore
  - **Archived**: Restore, Delete
- Loading indicators per operation
- Accessibility labels and ARIA attributes
- Responsive grid layout (3-column → 2-column → 1-column)

**Props:**
```typescript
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

**Purpose**: Container for displaying lists of notes

**Features:**
- Renders list of `NoteCard` components
- Empty state messaging
- Propagates variant and handlers to cards
- Loading state propagation

**Props:**
```typescript
{
  notes: Note[];
  variant: NoteListVariant;
  archivingIds: Set<string>;
  deletingIds: Set<string>;
  updatingIds: Set<string>;
  onArchive?: (id: string) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onEdit?: (note: Note) => void;
  onRestore?: (id: string) => Promise<void>;
  onStatusChange?: (id: string, status: NoteStatus) => Promise<void>;
  emptyState?: string;
}
```

## Search System

### Search Features

1. **Debounced Input**: 250ms delay to reduce API calls
2. **Scope Options**:
   - `current` - Search within the active view only
   - `all` - Search across all views simultaneously
3. **Aggregated Results**: When scope is "all", displays results grouped by view with match counts
4. **Search Persistence**: Search results are refetched after mutations (create, update, archive, delete)
5. **Loading States**: Separate spinner for search operations vs initial load

### Search UI

- Rounded pill input with clear button (single X icon - uses `type="text"` to avoid browser native clear button)
- Scope toggle buttons with active state styling
- Search status indicator during operation
- Aggregated results grid (3 columns on desktop, stacked on mobile)
- Empty state messages per search section

## View Management

### View System

The application has three main views accessible via tabs:

1. **Active** - Shows active and in-progress items
   - Sub-tabs for Simple Notes and To-do Tasks
2. **Completed** - Shows completed todos
3. **Archive** - Shows all archived items

### View Configuration

Each view has a configuration object defining:
- Display label and hint text
- Notes array for the view
- Variant for styling
- Empty state message
- Available actions (Edit, Archive, Restore, Delete)
- Status change capability

### Dynamic Rendering

The `App` component uses `useMemo` to build view configurations and conditionally renders:
- Loading spinner
- Search results (aggregated or filtered)
- View-specific note lists
- Empty states

## Styling Architecture

### 7-1 Sass Pattern

The styles are organized using the **7-1 Sass architecture**:

```
styles/
├── abstracts/      # Variables, functions, mixins
├── base/           # Reset, typography
├── components/     # Reusable components (button, card, form, modal)
├── layout/         # Layout primitives (app container)
├── pages/          # Page-specific styles (notes)
├── themes/         # Theme tokens (light baseline)
├── vendors/        # Third-party overrides
└── main.scss       # Orchestrator
```

### Design System

**Tokens** (from `abstracts/_variables.scss`):
- Colors: surface, border, text, accent, danger, success
- Spacing: xs (0.5rem), sm (0.75rem), md (1rem), lg (1.5rem), xl (2rem)
- Radius: sm, md, lg, full
- Shadows: sm (standard card shadow)
- Transitions: fast (150ms), base (250ms)
- Typography: Inter for base, JetBrains Mono for code
- Container: 720px max-width

**Functions** (from `abstracts/_functions.scss`):
- `spacing($size)` - Get spacing value from scale
- `shadow($level)` - Get shadow value

**Mixins** (from `abstracts/_mixins.scss`):
- `flex-stack($direction, $gap)` - Flex layout helper
- `focus-ring($color)` - Accessible focus outline
- `surface` - Card/layer styling

### Component Styles

Each component has its own partial file with BEM naming:
- `.button`, `.button--subtle`, `.button--icon`, `.button--danger`
- `.card`, `.card--todo`, `.card--status-*`, `.card__title`, etc.
- `.form`, `.form--split`, `.form__grid`, `.form__field`, etc.
- `.modal`, `.modal__backdrop`, `.modal__content`, etc.

### Responsive Design

Breakpoints:
- **960px**: Card layout switches from 3-column to 2-column
- **900px**: Form grid stacks from 2-column to 1-column
- **720px**: Scope controls stack vertically
- **640px**: Card actions switch to full-width

Mobile-first approach with progressive enhancement for larger screens.

## Accessibility

### Semantic HTML

- `<article>` for note cards
- `<nav>` for view toggles
- `<section>` for page sections
- `<button>` for all interactive elements
- `<form>` with proper labeling

### ARIA Attributes

- `aria-label` on icon buttons
- `aria-live="polite"` for dynamic content updates
- `aria-selected` on tab buttons
- `aria-pressed` on toggle buttons
- `aria-labelledby` for sections
- `role="dialog"` and `aria-modal="true"` for modal

### Keyboard Navigation

- Tab order follows visual flow
- Enter activates buttons
- Escape closes modal
- Focus rings on all interactive elements (visible on keyboard navigation only)

### Screen Reader Support

- Status update announcements via `aria-live`
- Loading and empty states announced
- Error messages in `role="alert"` regions
- Descriptive labels for all actions

## Error Handling

### Toast Notifications

The application uses **react-hot-toast** for user feedback:
- Success toasts for completed operations:
  - "Note created successfully"
  - "Note updated successfully"
  - "Note archived"
  - "Note restored"
  - "Note deleted"
  - "Status updated"
- Error toasts for failed operations with specific error messages from the backend
- Toasts appear in the top-right corner with appropriate styling

### Operation Errors

Each operation (`addNote`, `editNote`, `archiveNote`, etc.) has:
1. Try-catch error handling
2. Toast notifications for both success and error states
3. Graceful degradation (operations fail without breaking the app)
4. Specific error messages from backend (field validation, character limits, etc.)

### Network Errors

The HTTP client:
1. Checks `response.ok`
2. Attempts to parse JSON error response with detailed error messages
3. Falls back to status text if JSON parsing fails
4. Throws meaningful `Error` objects that are displayed in toast notifications

### Validation Errors

- **Client-side validation**:
  - Empty field validation in forms
  - Character limit validation (title: 120, content: 1000)
  - Real-time character counters to show remaining characters
  - Local error state prevents form submission
- **Server-side validation**:
  - Validation errors from backend displayed in toast notifications
  - Detailed messages for field-level errors (e.g., "Content exceeds maximum length of 1,000 characters")
- Clear, actionable error messages in both local form errors and toast notifications

---

## Getting Started

For setup instructions, environment configuration, and how to run the application locally or with Docker, see the [main project README](../README.md).
