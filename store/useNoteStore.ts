import { create } from 'zustand';
import { offlineStorage } from '../services/offlineStorage';
import { syncService } from '../services/syncService';
import { Note } from '../types';

interface NotesState {
  notes: Note[];
  isLoading: boolean;
  isSyncing: boolean;
  isOnline: boolean;
  masterKey: string | null;
  userId: string | null;
  
  setIsOnline: (online: boolean) => void;
  setMasterKey: (key: string | null) => void;
  setUserId: (id: string | null) => void;
  loadNotes: () => Promise<void>;
  addNote: (title: string, content: string) => Promise<void>;
  updateNote: (id: string, title: string, content: string) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  sync: () => Promise<void>;
}

export const useNoteStore = create<NotesState>((set, get) => ({
  notes: [],
  isLoading: false,
  isSyncing: false,
  isOnline: true,
  masterKey: null,
  userId: null,

  setIsOnline: (online) => set({ isOnline: online }),
  setMasterKey: (key) => set({ masterKey: key }),
  setUserId: (id) => set({ userId: id }),

  loadNotes: async () => {
    const { userId } = get();
    if (!userId) return;
    
    set({ isLoading: true });
    try {
      const notes = await offlineStorage.getAllNotes(userId);
      set({ notes, isLoading: false });
    } catch (error) {
      console.error(error);
      set({ isLoading: false });
    }
  },

  addNote: async (title, content) => {
    const { userId, notes } = get();
    if (!userId) return;

    const newNote: Note = {
      id: Math.random().toString(36).substring(2, 15),
      title,
      content,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false,
      version: 1,
      userId,
    };

    await offlineStorage.saveNote(newNote);
    set({ notes: [newNote, ...notes] });
    
    // Background sync
    get().sync().catch(console.error);
  },

  updateNote: async (id, title, content) => {
    const { notes, userId } = get();
    if (!userId) return;

    const note = notes.find(n => n.id === id);
    if (!note) return;

    const updatedNote: Note = {
      ...note,
      title,
      content,
      updatedAt: new Date().toISOString(),
      version: note.version + 1,
    };

    await offlineStorage.saveNote(updatedNote);
    set({ notes: notes.map(n => n.id === id ? updatedNote : n) });

    // Background sync
    get().sync().catch(console.error);
  },

  deleteNote: async (id) => {
    const { notes } = get();
    await offlineStorage.deleteNote(id);
    set({ notes: notes.filter(n => n.id !== id) });
    
    // Background sync
    get().sync().catch(console.error);
  },

  sync: async () => {
    const { userId, masterKey, isSyncing, isOnline } = get();
    if (!userId || !masterKey || isSyncing || !isOnline) {
      console.log('[Sync] Skipped - offline or already syncing');
      return;
    }

    set({ isSyncing: true });
    try {
      await syncService.sync(userId, masterKey);
      const notes = await offlineStorage.getAllNotes(userId);
      set({ notes, isSyncing: false });
    } catch (error) {
      console.error("Sync failed", error);
      set({ isSyncing: false });
    }
  }
}));
