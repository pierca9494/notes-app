import type {
  CreateNotePayload,
  Note,
  NoteStatus,
  UpdateNotePayload,
} from '../types/note';
import { httpClient } from './httpClient';

type NotesView = 'active' | 'completed' | 'archived';

interface FetchNotesParams {
  status?: NoteStatus;
  search?: string;
  view?: NotesView;
}

export const fetchNotes = (params: FetchNotesParams = {}) => {
  const query = new URLSearchParams();

  if (params.status) {
    query.append('status', params.status);
  }

  if (params.view) {
    query.append('view', params.view);
  }

  if (params.search) {
    query.append('search', params.search);
  }

  const queryString = query.toString();
  const url = queryString ? `/notes?${queryString}` : '/notes';

  return httpClient.get<Note[]>(url);
};

export const createNote = (payload: CreateNotePayload) =>
  httpClient.post<Note>('/notes', payload);

export const updateNote = (id: string, payload: UpdateNotePayload) =>
  httpClient.put<Note>(`/notes/${id}`, payload);

export const archiveNote = (id: string) =>
  httpClient.patch<Note>(`/notes/${id}/archive`);

export const deleteNote = (id: string) => httpClient.delete(`/notes/${id}`);

export const updateNoteStatus = (id: string, status: NoteStatus) =>
  updateNote(id, { status });


