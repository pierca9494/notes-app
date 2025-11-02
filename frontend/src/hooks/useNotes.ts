import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  archiveNote as archiveNoteRequest,
  createNote,
  deleteNote,
  fetchNotes,
  updateNote,
} from '../api/notes';
import type {
  CreateNotePayload,
  Note,
  NoteStatus,
  UpdateNotePayload,
} from '../types/note';
import {
  ARCHIVED_STATUSES,
  DEFAULT_STATUS_BY_TYPE,
  isCompletedTodoStatus,
} from '../types/note';

type NotesView = 'active' | 'completed' | 'archived';
type SearchScope = 'current' | 'all';

interface SearchOptions {
  query: string;
  view: NotesView;
  scope: SearchScope;
}

interface UseNotesResult {
  /** Active notes (non-archived/non-completed). */
  notes: Note[];
  activeNotes: Note[];
  archivedNotes: Note[];
  completedNotes: Note[];
  loading: boolean;
  searching: boolean;
  error: string | null;
  isCreating: boolean;
  archivingIds: Set<string>;
  deletingIds: Set<string>;
  updatingIds: Set<string>;
  addNote: (payload: CreateNotePayload) => Promise<void>;
  editNote: (id: string, payload: UpdateNotePayload) => Promise<void>;
  archiveNote: (id: string) => Promise<void>;
  changeStatus: (id: string, status: NoteStatus) => Promise<void>;
  restoreNote: (id: string) => Promise<void>;
  removeNote: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
  searchNotes: (options: SearchOptions) => Promise<void>;
  clearSearch: () => void;
}

const cloneSet = (ids: Iterable<string>) => new Set(ids);

const isArchivedStatus = (status: NoteStatus) =>
  ARCHIVED_STATUSES.includes(status);

const isCompletedTodoNote = (note: Note) =>
  note.type === 'todo' && isCompletedTodoStatus(note.status);

export const useNotes = (): UseNotesResult => {
  const [allNotes, setAllNotes] = useState<Note[]>([]);
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [archivingIds, setArchivingIds] = useState<Set<string>>(new Set());
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [updatingIds, setUpdatingIds] = useState<Set<string>>(new Set());
  const searchRef = useRef<SearchOptions | null>(null);

  const executeSearch = useCallback(
    async (options: SearchOptions) => {
      const trimmedQuery = options.query.trim();
      if (!trimmedQuery) {
        searchRef.current = null;
        setFilteredNotes([]);
        return;
      }

      setSearching(true);
      setError(null);
      setFilteredNotes([]);

      try {
        const data = await fetchNotes({
          search: trimmedQuery,
          view: options.scope === 'current' ? options.view : undefined,
        });
        setFilteredNotes(data);
        searchRef.current = { ...options, query: trimmedQuery };
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to search notes');
      } finally {
        setSearching(false);
      }
    },
    [],
  );

  const clearSearch = useCallback(() => {
    searchRef.current = null;
    setFilteredNotes([]);
    setSearching(false);
  }, []);

  const searchNotes = useCallback(
    async (options: SearchOptions) => {
      const trimmedQuery = options.query.trim();

      if (!trimmedQuery) {
        clearSearch();
        return;
      }

      await executeSearch({ ...options, query: trimmedQuery });
    },
    [clearSearch, executeSearch],
  );

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchNotes();
      setAllNotes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch notes');
    } finally {
      setLoading(false);
    }

    if (searchRef.current) {
      await executeSearch(searchRef.current);
    }
  }, [executeSearch]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addNote = useCallback(async (payload: CreateNotePayload) => {
    setIsCreating(true);
    setError(null);

    try {
      const note = await createNote(payload);
      setAllNotes((current) => [note, ...current]);
      if (searchRef.current) {
        await executeSearch(searchRef.current);
      }
      toast.success('Note created successfully');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create note';
      toast.error(errorMessage);
      setError(errorMessage);
      throw err;
    } finally {
      setIsCreating(false);
    }
  }, [executeSearch]);

  const updateLocalNote = useCallback((updated: Note) => {
    setAllNotes((current) =>
      current.map((note) => (note.id === updated.id ? updated : note)),
    );
  }, []);

  const archiveNote = useCallback(async (id: string) => {
    setArchivingIds((state) => {
      const next = cloneSet(state);
      next.add(id);
      return next;
    });

    setError(null);

    try {
      const updated = await archiveNoteRequest(id);
      updateLocalNote(updated);
      if (searchRef.current) {
        await executeSearch(searchRef.current);
      }
      toast.success('Note archived');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to archive note';
      toast.error(errorMessage);
      setError(errorMessage);
      throw err;
    } finally {
      setArchivingIds((state) => {
        const next = cloneSet(state);
        next.delete(id);
        return next;
      });
    }
  }, [updateLocalNote, executeSearch]);

  const changeStatus = useCallback(
    async (id: string, status: NoteStatus) => {
      setUpdatingIds((state) => {
        const next = cloneSet(state);
        next.add(id);
        return next;
      });

      setError(null);

      try {
        const updated = await updateNote(id, { status });
        updateLocalNote(updated);
        if (searchRef.current) {
          await executeSearch(searchRef.current);
        }
        toast.success('Status updated');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to update status';
        toast.error(errorMessage);
        setError(errorMessage);
        throw err;
      } finally {
        setUpdatingIds((state) => {
          const next = cloneSet(state);
          next.delete(id);
          return next;
        });
      }
    },
    [updateLocalNote, executeSearch],
  );

  const restoreNote = useCallback(
    async (id: string) => {
      const note = allNotes.find((item) => item.id === id);
      if (!note) {
        return;
      }

      const nextStatus = DEFAULT_STATUS_BY_TYPE[note.type];

      if (note.status === nextStatus) {
        return;
      }

      setUpdatingIds((state) => {
        const next = cloneSet(state);
        next.add(id);
        return next;
      });

      setError(null);

      try {
        const updated = await updateNote(id, { status: nextStatus });
        updateLocalNote(updated);
        if (searchRef.current) {
          await executeSearch(searchRef.current);
        }
        toast.success('Note restored');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to restore note';
        toast.error(errorMessage);
        setError(errorMessage);
      } finally {
        setUpdatingIds((state) => {
          const next = cloneSet(state);
          next.delete(id);
          return next;
        });
      }
    },
    [allNotes, updateLocalNote, executeSearch],
  );

  const editNote = useCallback(
    async (id: string, payload: UpdateNotePayload) => {
      setUpdatingIds((state) => {
        const next = cloneSet(state);
        next.add(id);
        return next;
      });

      setError(null);

      try {
        const updated = await updateNote(id, payload);
        updateLocalNote(updated);
        toast.success('Note updated successfully');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to update note';
        toast.error(errorMessage);
        setError(errorMessage);
        throw err;
      } finally {
        setUpdatingIds((state) => {
          const next = cloneSet(state);
          next.delete(id);
          return next;
        });
      }
    },
    [updateLocalNote],
  );

  const removeNote = useCallback(async (id: string) => {
    setDeletingIds((state) => {
      const next = cloneSet(state);
      next.add(id);
      return next;
    });

    setError(null);

    try {
      await deleteNote(id);
      setAllNotes((current) => current.filter((note) => note.id !== id));
      if (searchRef.current) {
        await executeSearch(searchRef.current);
      }
      toast.success('Note deleted');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete note';
      toast.error(errorMessage);
      setError(errorMessage);
      throw err;
    } finally {
      setDeletingIds((state) => {
        const next = cloneSet(state);
        next.delete(id);
        return next;
      });
    }
  }, [executeSearch]);

  const sourceNotes = searchRef.current ? filteredNotes : allNotes;

  const completedNotes = useMemo(
    () => sourceNotes.filter((note) => isCompletedTodoNote(note)),
    [sourceNotes],
  );

  const activeNotes = useMemo(
    () =>
      sourceNotes.filter(
        (note) => !isArchivedStatus(note.status) && !isCompletedTodoNote(note),
      ),
    [sourceNotes],
  );

  const archivedNotes = useMemo(
    () => sourceNotes.filter((note) => isArchivedStatus(note.status)),
    [sourceNotes],
  );

  return {
    notes: activeNotes,
    activeNotes,
    archivedNotes,
    completedNotes,
    loading,
    searching,
    error,
    isCreating,
    archivingIds,
    deletingIds,
    updatingIds,
    addNote,
    editNote,
    archiveNote,
    changeStatus,
    restoreNote,
    removeNote,
    refresh,
    searchNotes,
    clearSearch,
  };
};

export type { SearchOptions, SearchScope, NotesView };

