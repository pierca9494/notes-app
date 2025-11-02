export const NOTE_TYPES = ['simple', 'todo'] as const;
export type NoteType = (typeof NOTE_TYPES)[number];

export const SIMPLE_NOTE_STATUSES = ['active', 'archived'] as const;
export type SimpleNoteStatus = (typeof SIMPLE_NOTE_STATUSES)[number];

export const TODO_NOTE_STATUSES = [
  'idle',
  'in_progress',
  'completed',
  'archived',
] as const;
export type TodoNoteStatus = (typeof TODO_NOTE_STATUSES)[number];

export type NoteStatus = SimpleNoteStatus | TodoNoteStatus;

export interface Note {
  id: string;
  title: string;
  content: string;
  type: NoteType;
  status: NoteStatus;
  createdAt: string;
  updatedAt: string;
}

export type CreateNotePayload = {
  title: string;
  content: string;
  type?: NoteType;
  status?: NoteStatus;
};

export type UpdateNotePayload = Partial<CreateNotePayload>;

export const TODO_ACTIVE_STATUSES = ['idle', 'in_progress', 'completed'] as const;

export const TODO_COMPLETED_STATUSES = ['completed'] as const;

export const ARCHIVED_STATUSES: ReadonlyArray<NoteStatus> = ['archived'];

export const DEFAULT_STATUS_BY_TYPE: Record<NoteType, NoteStatus> = {
  simple: 'active',
  todo: 'idle',
} as const;

export const TODO_STATUS_TO_LABEL: Record<TodoNoteStatus, string> = {
  idle: 'Idle',
  in_progress: 'In Progress',
  completed: 'Completed',
  archived: 'Archived',
};

export const SIMPLE_STATUS_TO_LABEL: Record<SimpleNoteStatus, string> = {
  active: 'Active',
  archived: 'Archived',
};

export const isTodoStatus = (status: NoteStatus): status is TodoNoteStatus =>
  (TODO_NOTE_STATUSES as readonly string[]).includes(status);

export const isSimpleStatus = (
  status: NoteStatus,
): status is SimpleNoteStatus =>
  (SIMPLE_NOTE_STATUSES as readonly string[]).includes(status);

export const getStatusLabel = (type: NoteType, status: NoteStatus): string =>
  type === 'todo'
    ? TODO_STATUS_TO_LABEL[status as TodoNoteStatus]
    : SIMPLE_STATUS_TO_LABEL[status as SimpleNoteStatus];

export const isCompletedTodoStatus = (
  status: NoteStatus,
): status is Extract<TodoNoteStatus, 'completed'> =>
  (TODO_COMPLETED_STATUSES as readonly string[]).includes(status);
