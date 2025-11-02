import { useState } from 'react';
import type { FormEvent } from 'react';
import type { CreateNotePayload, NoteType } from '../types/note';
import { NOTE_TYPES } from '../types/note';

interface AddNoteFormProps {
  onSubmit: (payload: CreateNotePayload) => Promise<void>;
  isSubmitting: boolean;
}

type AddNoteFormState = {
  title: string;
  content: string;
  type: NoteType;
};

const initialState: AddNoteFormState = {
  title: '',
  content: '',
  type: 'simple',
};

export const AddNoteForm = ({ onSubmit, isSubmitting }: AddNoteFormProps) => {
  const [formState, setFormState] = useState<AddNoteFormState>(initialState);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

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
      await onSubmit({
        title: trimmedTitle,
        content: trimmedContent,
        type: formState.type,
      });
      setFormState(initialState);
    } catch (error) {
      setLocalError(
        error instanceof Error ? error.message : 'Unable to save your note.',
      );
    }
  };

  return (
    <form className="form form--split" onSubmit={handleSubmit} aria-label="Add note">
      <div className="form__grid">
        <div className="form__column form__column--meta">
          <div className="form__row">
            <div className="form__label-row">
              <label className="form__label" htmlFor="note-title">
                Title
              </label>
              <span className="form__counter">
                {formState.title.length}/120
              </span>
            </div>
            <input
              id="note-title"
              className="form__field"
              value={formState.title}
              onChange={(event) =>
                setFormState((state) => ({
                  ...state,
                  title: event.target.value,
                }))
              }
              placeholder="Note title"
              maxLength={120}
              required
            />
          </div>

          <div className="form__row">
            <label className="form__label" htmlFor="note-type">
              Type
            </label>
            <select
              id="note-type"
              className="form__field"
              value={formState.type}
              onChange={(event) =>
                setFormState((state) => ({
                  ...state,
                  type: event.target.value as NoteType,
                }))
              }
            >
              {NOTE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type === 'todo' ? 'To-do' : 'Simple'}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form__column form__column--content">
          <div className="form__row form__row--stretch">
            <div className="form__label-row">
              <label className="form__label" htmlFor="note-content">
                Content
              </label>
              <span className="form__counter">
                {formState.content.length}/1000
              </span>
            </div>
            <textarea
              id="note-content"
              className="form__field form__field--multiline"
              value={formState.content}
              onChange={(event) =>
                setFormState((state) => ({
                  ...state,
                  content: event.target.value,
                }))
              }
              placeholder="Capture the key details..."
              rows={5}
              maxLength={1000}
              required
            />
          </div>
        </div>
      </div>

      {localError && (
        <p role="alert" className="form__error">
          {localError}
        </p>
      )}

      <div className="form__actions">
        <button className="button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Add Note'}
        </button>
      </div>
    </form>
  );
};

