export enum NoteType {
  SIMPLE = 'simple',
  TODO = 'todo',
}

export enum NoteStatus {
  ACTIVE = 'active',
  ARCHIVED = 'archived',
  IDLE = 'idle',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
}

export const DEFAULT_STATUS_BY_TYPE: Record<NoteType, NoteStatus> = {
  [NoteType.SIMPLE]: NoteStatus.ACTIVE,
  [NoteType.TODO]: NoteStatus.IDLE,
};

export const VALID_STATUSES_BY_TYPE: Record<NoteType, readonly NoteStatus[]> = {
  [NoteType.SIMPLE]: [NoteStatus.ACTIVE, NoteStatus.ARCHIVED],
  [NoteType.TODO]: [
    NoteStatus.IDLE,
    NoteStatus.IN_PROGRESS,
    NoteStatus.COMPLETED,
    NoteStatus.ARCHIVED,
  ],
};

