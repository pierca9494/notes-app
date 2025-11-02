import { FiArchive, FiRotateCcw, FiTrash2 } from 'react-icons/fi';
import type { ChangeEvent } from 'react';
import type { Note, NoteStatus, NoteType } from '../types/note';
import { TODO_ACTIVE_STATUSES, getStatusLabel } from '../types/note';

type NoteCardVariant = 'active' | 'archived' | 'completed';

interface NoteCardProps {
  note: Note;
  variant: NoteCardVariant;
  onEdit?: (note: Note) => void;
  onArchive?: (id: string) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onRestore?: (id: string) => Promise<void>;
  onStatusChange?: (id: string, status: NoteStatus) => Promise<void>;
  isArchiving?: boolean;
  isDeleting?: boolean;
  isUpdating?: boolean;
}

const formatTimestamp = (value: string) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));

const typeLabel = (type: NoteType) => (type === 'todo' ? 'To-do' : 'Simple');

const selectableStatusesForType = (type: NoteType): ReadonlyArray<NoteStatus> =>
  type === 'todo'
    ? (TODO_ACTIVE_STATUSES as ReadonlyArray<NoteStatus>)
    : [];

export const NoteCard = ({
  note,
  variant,
  onEdit,
  onArchive,
  onDelete,
  onRestore,
  onStatusChange,
  isArchiving = false,
  isDeleting = false,
  isUpdating = false,
}: NoteCardProps) => {
  const cardClasses = [
    'card',
    note.type === 'todo' ? 'card--todo' : 'card--simple',
    `card--variant-${variant}`,
    `card--status-${note.status}`,
  ].join(' ');

  const handleStatusChange = async (event: ChangeEvent<HTMLSelectElement>) => {
    const nextStatus = event.target.value as NoteStatus;
    if (nextStatus === note.status || !onStatusChange) {
      return;
    }

    await onStatusChange(note.id, nextStatus);
  };

  const handleCardClick = () => {
    if (onEdit && variant === 'active') {
      onEdit(note);
    }
  };

  return (
    <article 
      className={cardClasses} 
      aria-label={`Note titled ${note.title}`} 
      role="listitem"
      onClick={onEdit && variant === 'active' ? handleCardClick : undefined}
      style={onEdit && variant === 'active' ? { cursor: 'pointer' } : undefined}
    >
      <div className="card__main">
        <div className="card__title-row">
          <h3 className="card__title">{note.title}</h3>
          <div className="card__badges" aria-label="Note metadata">
            <span className="card__badge card__badge--type">{typeLabel(note.type)}</span>
            <span className="card__badge card__badge--status">
              {getStatusLabel(note.type, note.status)}
            </span>
          </div>
        </div>
        <p className="card__preview">{note.content}</p>
      </div>

      <div className="card__meta" onClick={(e) => e.stopPropagation()}>
        <div className="card__timestamps">
          <span className="card__timestamp">Created {formatTimestamp(note.createdAt)}</span>
          {note.updatedAt !== note.createdAt && (
            <span className="card__timestamp">
              Last updated {formatTimestamp(note.updatedAt)}
            </span>
          )}
        </div>

        {onStatusChange && variant === 'active' && note.type === 'todo' && (
          <div className="card__status-control">
            <select
              id={`note-status-${note.id}`}
              className="card__status-select form__field"
              value={note.status}
              onChange={handleStatusChange}
              disabled={isUpdating || isArchiving || isDeleting}
              aria-label={`Update status for note ${note.title}`}
            >
              {selectableStatusesForType(note.type).map((status) => (
                <option key={status} value={status}>
                  {getStatusLabel(note.type, status)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="card__actions" onClick={(e) => e.stopPropagation()}>
        {variant === 'active' && onArchive && (
          <button
            className="button button--icon"
            type="button"
            onClick={() => void onArchive(note.id)}
            disabled={isArchiving || isUpdating || isDeleting}
            aria-label="Archive"
          >
            {isArchiving ? <span className="button__spinner" /> : <FiArchive />}
          </button>
        )}

        {(variant === 'archived' || variant === 'completed') && onRestore && (
          <button
            className="button button--icon"
            type="button"
            onClick={() => void onRestore(note.id)}
            disabled={isUpdating || isArchiving || isDeleting}
            aria-label="Restore"
          >
            {isUpdating ? <span className="button__spinner" /> : <FiRotateCcw />}
          </button>
        )}

        {variant === 'completed' && onArchive && (
          <button
            className="button button--icon"
            type="button"
            onClick={() => void onArchive(note.id)}
            disabled={isArchiving || isUpdating || isDeleting}
            aria-label="Archive"
          >
            {isArchiving ? <span className="button__spinner" /> : <FiArchive />}
          </button>
        )}

        {variant === 'archived' && onDelete && (
          <button
            className="button button--icon button--danger"
            type="button"
            onClick={() => void onDelete(note.id)}
            disabled={isDeleting}
            aria-label="Delete"
          >
            {isDeleting ? <span className="button__spinner" /> : <FiTrash2 />}
          </button>
        )}
      </div>
    </article>
  );
};

