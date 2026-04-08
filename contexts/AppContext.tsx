import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Note, NoteIndex, Folder, Tag, SearchResult } from '../lib/types';
import * as Storage from '../lib/storage';
import { searchNotes } from '../lib/search';


interface AppState {
  notes: Note[];
  noteIndex: NoteIndex[];
  folders: Folder[];
  tags: Tag[];
  loading: boolean;
  searchQuery: string;
  searchResults: SearchResult[];
}

interface AppContextType extends AppState {
  refreshData: () => Promise<void>;
  setSearchQuery: (q: string) => void;
  createNote: (data: { title: string; content: string; folderId?: string | null; tags?: string[]; sourceFile?: string }) => Promise<Note>;
  updateNote: (id: string, data: Partial<Pick<Note, 'title' | 'content' | 'folderId' | 'tags'>>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  createFolder: (name: string, color: string) => Promise<Folder>;
  updateFolder: (id: string, data: Partial<Pick<Folder, 'name' | 'color'>>) => Promise<Folder | null>;
  deleteFolder: (id: string) => Promise<void>;
  createTag: (name: string, color: string) => Promise<Tag>;
  deleteTag: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [noteIndex, setNoteIndex] = useState<NoteIndex[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const [allNotes, allFolders, allTags, idx] = await Promise.all([
        Storage.getAllNotes(),
        Storage.getFolders(),
        Storage.getTags(),
        Storage.getNoteIndex(),
      ]);
      setNotes(allNotes);
      setFolders(allFolders);
      setTags(allTags);
      setNoteIndex(idx);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Search effect with debounce
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      const results = searchNotes(notes, searchQuery);
      setSearchResults(results);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, notes]);

  const handleCreateNote = useCallback(async (data: Parameters<typeof Storage.createNote>[0]) => {
    const note = await Storage.createNote(data);
    await refreshData();
    return note;
  }, [refreshData]);

  const handleUpdateNote = useCallback(async (id: string, data: Partial<Pick<Note, 'title' | 'content' | 'folderId' | 'tags'>>) => {
    await Storage.updateNote(id, data);
    await refreshData();
  }, [refreshData]);

  const handleDeleteNote = useCallback(async (id: string) => {
    await Storage.deleteNote(id);
    await refreshData();
  }, [refreshData]);

  const handleCreateFolder = useCallback(async (name: string, color: string) => {
    const folder = await Storage.createFolder(name, color);
    await refreshData();
    return folder;
  }, [refreshData]);

  const handleUpdateFolder = useCallback(async (id: string, data: Partial<Pick<Folder, 'name' | 'color'>>) => {
    const result = await Storage.updateFolder(id, data);
    await refreshData();
    return result;
  }, [refreshData]);

  const handleDeleteFolder = useCallback(async (id: string) => {
    await Storage.deleteFolder(id);
    await refreshData();
  }, [refreshData]);

  const handleCreateTag = useCallback(async (name: string, color: string) => {
    const tag = await Storage.createTag(name, color);
    await refreshData();
    return tag;
  }, [refreshData]);

  const handleDeleteTag = useCallback(async (id: string) => {
    await Storage.deleteTag(id);
    await refreshData();
  }, [refreshData]);

  return (
    <AppContext.Provider
      value={{
        notes,
        noteIndex,
        folders,
        tags,
        loading,
        searchQuery,
        searchResults,
        refreshData,
        setSearchQuery,
        createNote: handleCreateNote,
        updateNote: handleUpdateNote,
        deleteNote: handleDeleteNote,
        createFolder: handleCreateFolder,
        updateFolder: handleUpdateFolder,
        deleteFolder: handleDeleteFolder,
        createTag: handleCreateTag,
        deleteTag: handleDeleteTag,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
