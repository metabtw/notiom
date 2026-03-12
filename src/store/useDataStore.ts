import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { db, auth } from '../lib/firebase';
import { collection, doc, setDoc, deleteDoc, onSnapshot, query, where, writeBatch } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/errorHandling';

export type Folder = {
  id: string;
  name: string;
  icon: string;
  userId: string;
};

export type Note = {
  id: string;
  folderId: string | null;
  title: string;
  content: string; // JSON stringified BlockNote content
  updatedAt: number;
  userId: string;
};

export type TaskStatus = 'todo' | 'in-progress' | 'done';

export type Task = {
  id: string;
  title: string;
  status: TaskStatus;
  createdAt: number;
  dueDate?: number;
  noteId?: string;
  userId: string;
};

export interface DataState {
  folders: Folder[];
  notes: Note[];
  tasks: Task[];
  isLoaded: boolean;
  
  // Actions
  setFolders: (folders: Folder[]) => void;
  setNotes: (notes: Note[]) => void;
  setTasks: (tasks: Task[]) => void;
  setIsLoaded: (isLoaded: boolean) => void;

  addFolder: (name: string, icon?: string) => Promise<void>;
  updateFolder: (id: string, updates: Partial<Folder>) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;
  addNote: (folderId: string | null, title?: string) => Promise<string>;
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  
  addTask: (title: string, status?: TaskStatus, dueDate?: number) => Promise<void>;
  updateTaskStatus: (id: string, status: TaskStatus) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  syncTasksFromNote: (noteId: string, editorTasks: { id: string, title: string, status: TaskStatus }[]) => Promise<void>;
}

export const useDataStore = create<DataState>((set, get) => ({
  folders: [],
  notes: [],
  tasks: [],
  isLoaded: false,

  setFolders: (folders) => set({ folders }),
  setNotes: (notes) => set({ notes }),
  setTasks: (tasks) => set({ tasks }),
  setIsLoaded: (isLoaded) => set({ isLoaded }),

  addFolder: async (name, icon = '📁') => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;
    const id = uuidv4();
    const folder: Folder = { id, name, icon, userId };
    try {
      await setDoc(doc(db, 'folders', id), folder);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'folders');
    }
  },

  updateFolder: async (id, updates) => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;
    const folder = get().folders.find(f => f.id === id);
    if (!folder) return;
    try {
      await setDoc(doc(db, 'folders', id), { ...folder, ...updates });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'folders');
    }
  },

  deleteFolder: async (id) => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;
    
    const batch = writeBatch(db);
    batch.delete(doc(db, 'folders', id));
    
    // Klasör silindiğinde içindeki notları "Klasörsüz" (null) duruma getir
    const notesToUpdate = get().notes.filter(n => n.folderId === id);
    notesToUpdate.forEach(note => {
      batch.set(doc(db, 'notes', note.id), { ...note, folderId: null });
    });
    
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'folders');
    }
  },

  addNote: async (folderId, title = 'Yeni Not') => {
    const userId = auth.currentUser?.uid;
    if (!userId) return '';
    const id = uuidv4();
    const note: Note = { id, folderId, title, content: '', updatedAt: Date.now(), userId };
    try {
      await setDoc(doc(db, 'notes', id), note);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'notes');
    }
    return id;
  },

  updateNote: async (id, updates) => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;
    const note = get().notes.find(n => n.id === id);
    if (!note) return;
    try {
      await setDoc(doc(db, 'notes', id), { ...note, ...updates, updatedAt: Date.now() });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'notes');
    }
  },

  deleteNote: async (id) => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;
    try {
      await deleteDoc(doc(db, 'notes', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'notes');
    }
  },

  addTask: async (title, status = 'todo', dueDate) => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;
    const id = uuidv4();
    const task: Task = { id, title, status, createdAt: Date.now(), userId, ...(dueDate ? { dueDate } : {}) };
    try {
      await setDoc(doc(db, 'tasks', id), task);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'tasks');
    }
  },

  updateTaskStatus: async (id, status) => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;
    const task = get().tasks.find(t => t.id === id);
    if (!task) return;
    try {
      await setDoc(doc(db, 'tasks', id), { ...task, status });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'tasks');
    }
  },

  updateTask: async (id, updates) => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;
    const task = get().tasks.find(t => t.id === id);
    if (!task) return;
    try {
      await setDoc(doc(db, 'tasks', id), { ...task, ...updates });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'tasks');
    }
  },

  deleteTask: async (id) => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;
    try {
      await deleteDoc(doc(db, 'tasks', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'tasks');
    }
  },

  syncTasksFromNote: async (noteId, editorTasks) => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;
    
    const state = get();
    const batch = writeBatch(db);
    
    // Editörden gelen görevleri işle (Varsa güncelle, yoksa yeni oluştur)
    editorTasks.forEach(et => {
      const existing = state.tasks.find(t => t.id === et.id);
      if (existing) {
        if (existing.title !== et.title || existing.status !== et.status) {
          batch.set(doc(db, 'tasks', existing.id), { ...existing, title: et.title, status: et.status });
        }
      } else {
        const newTask: Task = { id: et.id, title: et.title, status: et.status, createdAt: Date.now(), noteId, userId };
        batch.set(doc(db, 'tasks', newTask.id), newTask);
      }
    });
    
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'tasks');
    }
  }
}));
