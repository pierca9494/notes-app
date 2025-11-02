import type { Note, NoteStatus } from '../types/note';
import { NoteCard } from './NoteCard';

type NoteListVariant = 'active' | 'archived' | 'completed';

interface NoteListProps {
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

export const NoteList = ({
  notes,
  variant,
  archivingIds,
  deletingIds,
  updatingIds,
  onArchive,
  onDelete,
  onEdit,
  onRestore,
  onStatusChange,
  emptyState,
}: NoteListProps) => {
  if (notes.length === 0) {
    return (
      <div className="notes-page__empty" role="status" aria-live="polite">
        <p>{emptyState ?? 'No notes to display.'}</p>
      </div>
    );
  }

  return (
    <div className="notes-page__list" role="list" aria-live="polite">
      {notes.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          variant={variant}
          onArchive={onArchive}
          onDelete={onDelete}
          onEdit={onEdit}
          onRestore={onRestore}
          onStatusChange={onStatusChange}
          isArchiving={archivingIds.has(note.id)}
          isDeleting={deletingIds.has(note.id)}
          isUpdating={updatingIds.has(note.id)}
        />
      ))}
    </div>
  );
};


