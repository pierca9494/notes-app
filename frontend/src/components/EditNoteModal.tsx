import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { FiEdit2 } from 'react-icons/fi';
import type {
  Note,
  NoteStatus,
  NoteType,
  SimpleNoteStatus,
  TodoNoteStatus,
  UpdateNotePayload,
} from '../types/note';
import {
  NOTE_TYPES,
  SIMPLE_NOTE_STATUSES,
  TODO_NOTE_STATUSES,
  getStatusLabel,
} from '../types/note';

interface EditNoteModalProps {
  note: Note | null;
  onClose: () => void;
  onSubmit: (id: string, payload: UpdateNotePayload) => Promise<void>;
  isSubmitting: boolean;
}

type EditNoteFormState = {
  title: string;
  content: string;
  type: NoteType;
  status: NoteStatus;
};

const initialState: EditNoteFormState = {
  title: '',
  content: '',
  type: 'simple',
  status: 'active',
};

export const EditNoteModal = ({
  note,
  onClose,
  onSubmit,
  isSubmitting,
}: EditNoteModalProps) => {
  const [isEditMode, setIsEditMode] = useState(false);
  const [formState, setFormState] = useState<EditNoteFormState>(initialState);
  const [originalState, setOriginalState] = useState<EditNoteFormState | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (note) {
      const state = {
        title: note.title,
        content: note.content,
        type: note.type,
        status: note.status,
      };
      setFormState(state);
      setOriginalState(state);
      setIsEditMode(false);
      setLocalError(null);
    }
  }, [note]);

  useEffect(() => {
    if (!note) {
      return;
    }

    if (formState.type === 'todo') {
      if (!TODO_NOTE_STATUSES.includes(formState.status as TodoNoteStatus)) {
        setFormState((state) => ({
          ...state,
          status: TODO_NOTE_STATUSES[0],
        }));
      }
      return;
    }

    if (!SIMPLE_NOTE_STATUSES.includes(formState.status as SimpleNoteStatus)) {
      setFormState((state) => ({
        ...state,
        status: SIMPLE_NOTE_STATUSES[0],
      }));
    }
  }, [note, formState.type, formState.status]);

  const hasChanges = useMemo(() => {
    if (!note || !originalState) return false;

    const trimmedTitle = formState.title.trim();
    const trimmedContent = formState.content.trim();

    return (
      trimmedTitle !== originalState.title ||
      trimmedContent !== originalState.content ||
      formState.type !== originalState.type ||
      formState.status !== originalState.status
    );
  }, [note, originalState, formState]);

  if (!note) {
    return null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!hasChanges) {
      return;
    }

    const trimmedTitle = formState.title.trim();
    const trimmedContent = formState.content.trim();

    if (!trimmedTitle || !trimmedContent) {
      setLocalError('Please provide both a title and content for your note.');
      return;
    }

    if (trimmedTitle.length > 120) {
      setLocalError('Title must be 120 characters or less.');
      return;
    }

    if (trimmedContent.length > 1000) {
      setLocalError('Content must be 1,000 characters or less.');
      return;
    }

    setLocalError(null);

    try {
      await onSubmit(note.id, {
        title: trimmedTitle,
        content: trimmedContent,
        type: formState.type,
        status: formState.status,
      });
      setIsEditMode(false);
      onClose();
    } catch (error) {
      setLocalError(
        error instanceof Error ? error.message : 'Unable to update your note.',
      );
    }
  };

  const handleEditClick = () => {
    setIsEditMode(true);
    setLocalError(null);
  };

  const handleCancel = () => {
    if (originalState) {
      setFormState(originalState);
    }
    setIsEditMode(false);
    setLocalError(null);
  };

  const handleTypeChange = (value: NoteType) => {
    setFormState((state) => {
      if (value === 'todo') {
        const nextStatus = (TODO_NOTE_STATUSES as readonly TodoNoteStatus[]).includes(
          state.status as TodoNoteStatus,
        )
          ? state.status
          : TODO_NOTE_STATUSES[0];

        return {
          ...state,
          type: value,
          status: nextStatus,
        };
      }

      const nextStatus = (
        SIMPLE_NOTE_STATUSES as readonly SimpleNoteStatus[]
      ).includes(state.status as SimpleNoteStatus)
        ? state.status
        : SIMPLE_NOTE_STATUSES[0];

      return {
        ...state,
        type: value,
        status: nextStatus,
      };
    });
  };

  const typeLabel = (type: NoteType) => (type === 'todo' ? 'To-do' : 'Simple');
  const formatTimestamp = (value: string) =>
    new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));

  return (
    <div className="modal" role="dialog" aria-modal="true">
      <div className="modal__backdrop" onClick={onClose} />
      <div className="modal__content" role="document">
        <header className="modal__header">
          <h2>{isEditMode ? 'Edit Note' : 'Note'}</h2>
          <div className="modal__header-actions">
            {!isEditMode && (
              <button
                type="button"
                className="button button--icon"
                onClick={handleEditClick}
                aria-label="Edit note"
              >
                <FiEdit2 />
              </button>
            )}
            <button
              type="button"
              className="modal__close"
              onClick={onClose}
              disabled={isSubmitting}
              aria-label="Close"
            >
              ×
            </button>
          </div>
        </header>

        {isEditMode ? (
          <form className="form" onSubmit={handleSubmit} aria-label="Edit note">
          <div className="form__row">
            <div className="form__label-row">
              <label className="form__label" htmlFor="edit-note-title">
                Title
              </label>
              <span className="form__counter">
                {formState.title.length}/120
              </span>
            </div>
            <input
              id="edit-note-title"
              className="form__field"
              value={formState.title}
              onChange={(event) =>
                setFormState((state) => ({
                  ...state,
                  title: event.target.value,
                }))
              }
              maxLength={120}
              required
            />
          </div>

          <div className="form__row">
            <label className="form__label" htmlFor="edit-note-type">
              Type
            </label>
            <select
              id="edit-note-type"
              className="form__field"
              value={formState.type}
              onChange={(event) =>
                handleTypeChange(event.target.value as NoteType)
              }
              disabled={isSubmitting}
            >
              {NOTE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type === 'todo' ? 'To-do' : 'Simple'}
                </option>
              ))}
            </select>
          </div>

          <div className="form__row">
            <label className="form__label" htmlFor="edit-note-status">
              Status
            </label>
            <select
              id="edit-note-status"
              className="form__field"
              value={formState.status}
              onChange={(event) =>
                setFormState((state) => ({
                  ...state,
                  status: event.target.value as NoteStatus,
                }))
              }
              disabled={isSubmitting}
            >
              {(formState.type === 'todo'
                ? TODO_NOTE_STATUSES
                : SIMPLE_NOTE_STATUSES
              ).map((status) => (
                <option key={status} value={status}>
                  {getStatusLabel(formState.type, status)}
                </option>
              ))}
            </select>
          </div>

          <div className="form__row">
            <div className="form__label-row">
              <label className="form__label" htmlFor="edit-note-content">
                Content
              </label>
              <span className="form__counter">
                {formState.content.length}/1000
              </span>
            </div>
            <textarea
              id="edit-note-content"
              className="form__field"
              value={formState.content}
              onChange={(event) =>
                setFormState((state) => ({
                  ...state,
                  content: event.target.value,
                }))
              }
              rows={5}
              maxLength={1000}
              required
            />
          </div>

            {localError && (
              <p role="alert" className="form__error">
                {localError}
              </p>
            )}

            <div className="form__actions">
              <button
                className="button button--subtle"
                type="button"
                onClick={handleCancel}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                className="button"
                type="submit"
                disabled={isSubmitting || !hasChanges}
              >
                {isSubmitting ? 'Updating…' : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          <div className="modal__view">
            <div className="modal__view-section">
              <label className="form__label">Title</label>
              <p className="modal__view-content">{note.title}</p>
            </div>

            <div className="modal__view-section">
              <label className="form__label">Type</label>
              <p className="modal__view-content">{typeLabel(note.type)}</p>
            </div>

            <div className="modal__view-section">
              <label className="form__label">Status</label>
              <p className="modal__view-content">
                {getStatusLabel(note.type, note.status)}
              </p>
            </div>

            <div className="modal__view-section">
              <label className="form__label">Content</label>
              <p className="modal__view-content modal__view-content--multiline">
                {note.content}
              </p>
            </div>

            <div className="modal__view-meta">
              <div className="modal__view-meta-item">
                <span className="modal__view-meta-label">Created:</span>
                <span className="modal__view-meta-value">
                  {formatTimestamp(note.createdAt)}
                </span>
              </div>
              {note.updatedAt !== note.createdAt && (
                <div className="modal__view-meta-item">
                  <span className="modal__view-meta-label">Last updated:</span>
                  <span className="modal__view-meta-value">
                    {formatTimestamp(note.updatedAt)}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

