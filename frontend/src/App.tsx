import { useEffect, useMemo, useState } from 'react';
import { AddNoteForm } from './components/AddNoteForm';
import { EditNoteModal } from './components/EditNoteModal';
import { NoteList } from './components/NoteList';
import { useNotes } from './hooks/useNotes';
import type { SearchScope } from './hooks/useNotes';
import type { Note } from './types/note';

function App() {
  const {
    activeNotes,
    archivedNotes,
    completedNotes,
    loading,
    addNote,
    editNote,
    archiveNote,
    restoreNote,
    removeNote,
    changeStatus,
    archivingIds,
    deletingIds,
    updatingIds,
    isCreating,
    searching,
    searchNotes,
    clearSearch,
  } = useNotes();
  const [noteBeingEdited, setNoteBeingEdited] = useState<Note | null>(null);
  const [selectedView, setSelectedView] = useState<'active' | 'completed' | 'archived'>('active');
  const [activeSubView, setActiveSubView] = useState<'simple' | 'todo'>('simple');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchScope, setSearchScope] = useState<SearchScope>('current');

  useEffect(() => {
    let isMounted = true;
    const handler = setTimeout(() => {
      if (!isMounted) {
        return;
      }

      void searchNotes({
        query: searchQuery,
        scope: searchScope,
        view: selectedView,
      });
    }, 250);

    return () => {
      isMounted = false;
      clearTimeout(handler);
    };
  }, [searchNotes, searchQuery, searchScope, selectedView]);

  useEffect(() => {
    if (selectedView !== 'active') {
      setActiveSubView('simple');
    }
  }, [selectedView]);

  const handleScopeChange = (scope: SearchScope) => {
    setSearchScope(scope);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    clearSearch();
  };

  const viewConfig = useMemo(() => ({
    active: {
      id: 'active-notes-heading',
      label: 'Active Notes',
      hint: 'Archive notes to move them out of the main view.',
      notes: activeNotes,
      variant: 'active' as const,
      empty: 'No notes yet. Add your first one above ✍️',
      onArchive: archiveNote,
      onEdit: (note: Note) => setNoteBeingEdited(note),
      onRestore: undefined,
      onDelete: undefined,
      onStatusChange: changeStatus,
    },
    completed: {
      id: 'completed-notes-heading',
      label: 'Completed Tasks',
      hint: 'Review recently finished todos or restore them to keep working.',
      notes: completedNotes,
      variant: 'completed' as const,
      empty: 'No completed tasks yet.',
      onArchive: archiveNote,
      onEdit: undefined,
      onRestore: restoreNote,
      onDelete: undefined,
      onStatusChange: undefined,
    },
    archived: {
      id: 'archived-notes-heading',
      label: 'Archive',
      hint: 'Permanently delete or restore notes from here.',
      notes: archivedNotes,
      variant: 'archived' as const,
      empty: 'Archive is empty.',
      onArchive: undefined,
      onEdit: undefined,
      onRestore: restoreNote,
      onDelete: removeNote,
      onStatusChange: undefined,
    },
  }), [
    activeNotes,
    archivedNotes,
    completedNotes,
    archiveNote,
    changeStatus,
    removeNote,
    restoreNote,
    setNoteBeingEdited,
  ]);

  const currentView = viewConfig[selectedView];
  const isSearchActive = searchQuery.trim().length > 0;
  const showInitialLoading = loading && !searching;
  const showSearchSpinner = searching && isSearchActive;
  const isAllScopeSearch = isSearchActive && searchScope === 'all';

  const activeSimpleNotes = selectedView === 'active'
    ? currentView.notes.filter((note) => note.type === 'simple')
    : [];

  const activeTodoNotes = selectedView === 'active'
    ? currentView.notes.filter((note) => note.type === 'todo')
    : [];

  const activeNotesForDisplay = activeSubView === 'simple' ? activeSimpleNotes : activeTodoNotes;
  const activeEmptyState = activeSubView === 'simple'
    ? (isSearchActive ? 'No matching simple notes.' : 'No simple notes yet.')
    : (isSearchActive ? 'No matching to-dos.' : 'No to-dos yet.');

  const aggregatedResults = useMemo(() => (
    [
      'active',
      'completed',
      'archived',
    ] as const
  ).map((key) => {
    const config = viewConfig[key];
    const emptyState = isSearchActive
      ? `No matches in ${config.label}.`
      : config.empty;

    return {
      key,
      config,
      emptyState,
    };
  }), [viewConfig, isSearchActive]);

  const panelLabelId = isAllScopeSearch ? 'search-results-heading' : currentView.id;

  return (
    <div className="app">
      <main className="app__container notes-page">
        <header className="notes-page__header">
          <h1>Notes</h1>
        </header>

        <div className="notes-page__body">
          <section className="notes-page__form" aria-label="Create a new note">
            <AddNoteForm onSubmit={addNote} isSubmitting={isCreating} />
          </section>

          <section className="notes-page__content" aria-live="polite">
            {showInitialLoading ? (
              <div className="notes-page__loading" role="status">
                <p>Loading notes…</p>
              </div>
            ) : (
              <div className="notes-page__panel" role="region" aria-labelledby={panelLabelId}>
                <div className="notes-page__controls">
                  <div className="notes-page__search" role="search">
                    <div className="notes-page__search-input">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder="Search notes..."
                        aria-label="Search notes"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          className="notes-page__search-clear"
                          onClick={handleClearSearch}
                          aria-label="Clear search"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="notes-page__scope" role="group" aria-label="Search scope">
                    <span className="notes-page__scope-label">Scope:</span>
                    <div className="notes-page__scope-toggle">
                      {(
                        [
                          { id: 'current' as SearchScope, label: 'Current View' },
                          { id: 'all' as SearchScope, label: 'All Notes' },
                        ]
                      ).map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          className={`notes-page__scope-button${searchScope === option.id ? ' notes-page__scope-button--active' : ''}`}
                          aria-pressed={searchScope === option.id}
                          onClick={() => handleScopeChange(option.id)}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {showSearchSpinner && (
                  <div className="notes-page__search-status" role="status" aria-live="polite">
                    Searching…
                  </div>
                )}

                {isAllScopeSearch ? (
                  <div className="notes-page__search-results" aria-live="polite">
                    <header className="notes-page__search-results-header">
                      <h2 id="search-results-heading">Search Results</h2>
                      <p className="notes-page__search-results-hint">
                        Showing matches across Active, Completed, and Archive.
                      </p>
                    </header>

                    <div className="notes-page__search-results-grid">
                      {aggregatedResults.map(({ key, config, emptyState }) => (
                        <section
                          key={key}
                          className="notes-page__search-section"
                          aria-labelledby={`${config.id}-search`}
                        >
                          <header className="notes-page__search-section-header">
                            <h3 id={`${config.id}-search`}>{config.label}</h3>
                            <span className="notes-page__search-section-count">{config.notes.length}</span>
                          </header>

                          <NoteList
                            notes={config.notes}
                            variant={config.variant}
                            archivingIds={archivingIds}
                            deletingIds={deletingIds}
                            updatingIds={updatingIds}
                            onArchive={config.onArchive}
                            onDelete={config.onDelete}
                            onEdit={config.onEdit}
                            onRestore={config.onRestore}
                            onStatusChange={config.onStatusChange}
                            emptyState={emptyState}
                          />
                        </section>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="notes-page__view-toggle" role="tablist" aria-label="Notes sections">
                      {(
                        [
                          { id: 'active', label: 'Active' },
                          { id: 'completed', label: 'Completed Tasks' },
                          { id: 'archived', label: 'Archive' },
                        ] as const
                      ).map((option) => (
                        <button
                          key={option.id}
                          role="tab"
                          type="button"
                          className={`notes-page__toggle-button${selectedView === option.id ? ' notes-page__toggle-button--active' : ''}`}
                          aria-selected={selectedView === option.id}
                          onClick={() => setSelectedView(option.id)}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>

                    <section
                      className="notes-page__section"
                      aria-labelledby={currentView.id}
                      role="tabpanel"
                    >
                      <header className="notes-page__section-header">
                        <h2 id={currentView.id}>{currentView.label}</h2>
                        <p className="notes-page__section-hint">{currentView.hint}</p>
                      </header>

                      {selectedView === 'active' ? (
                        <>
                          <div className="notes-page__active-toggle" role="tablist" aria-label="Active note types">
                            {(
                              [
                                { id: 'simple' as const, label: 'Simple Notes' },
                                { id: 'todo' as const, label: 'To-do Tasks' },
                              ]
                            ).map((option) => (
                              <button
                                key={option.id}
                                role="tab"
                                type="button"
                                className={`notes-page__active-button${activeSubView === option.id ? ' notes-page__active-button--active' : ''}`}
                                aria-selected={activeSubView === option.id}
                                onClick={() => setActiveSubView(option.id)}
                              >
                                {option.label}
                              </button>
                            ))}
                          </div>

                          <NoteList
                            notes={activeNotesForDisplay}
                            variant={currentView.variant}
                            archivingIds={archivingIds}
                            deletingIds={deletingIds}
                            updatingIds={updatingIds}
                            onArchive={currentView.onArchive}
                            onDelete={currentView.onDelete}
                            onEdit={currentView.onEdit}
                            onRestore={currentView.onRestore}
                            onStatusChange={currentView.onStatusChange}
                            emptyState={activeEmptyState}
                          />
                        </>
                      ) : (
                        <NoteList
                          notes={currentView.notes}
                          variant={currentView.variant}
                          archivingIds={archivingIds}
                          deletingIds={deletingIds}
                          updatingIds={updatingIds}
                          onArchive={currentView.onArchive}
                          onDelete={currentView.onDelete}
                          onEdit={currentView.onEdit}
                          onRestore={currentView.onRestore}
                          onStatusChange={currentView.onStatusChange}
                          emptyState={currentView.empty}
                        />
                      )}
                    </section>
                  </>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      <EditNoteModal
        note={noteBeingEdited}
        onClose={() => setNoteBeingEdited(null)}
        onSubmit={editNote}
        isSubmitting={noteBeingEdited ? updatingIds.has(noteBeingEdited.id) : false}
      />
    </div>
  );
}

export default App;
