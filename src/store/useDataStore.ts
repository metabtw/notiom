import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { saveToLocalDisk, loadFromLocalDisk } from '../lib/fs';

export type Folder = {
  id: string;
  name: string;
  icon: string;
};

export type Note = {
  id: string;
  folderId: string | null;
  title: string;
  content: string; // JSON stringified BlockNote content
  updatedAt: number;
};

export type TaskStatus = 'todo' | 'in-progress' | 'done';

export type Task = {
  id: string;
  title: string;
  status: TaskStatus;
  createdAt: number;
  noteId?: string;
};

export interface DataState {
  folders: Folder[];
  notes: Note[];
  tasks: Task[];
  isLoaded: boolean;
  
  // Actions
  loadData: () => Promise<void>;
  addFolder: (name: string, icon?: string) => void;
  updateFolder: (id: string, updates: Partial<Folder>) => void;
  deleteFolder: (id: string) => void;
  addNote: (folderId: string | null, title?: string) => string;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  
  addTask: (title: string, status?: TaskStatus) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;
  deleteTask: (id: string) => void;
  syncTasksFromNote: (noteId: string, editorTasks: { id: string, title: string, status: TaskStatus }[]) => void;
}

export const useDataStore = create<DataState>((set, get) => ({
  folders: [],
  notes: [],
  tasks: [],
  isLoaded: false,

  loadData: async () => {
    const savedData = await loadFromLocalDisk();
    if (savedData) {
      set({
        folders: savedData.folders || [],
        notes: savedData.notes || [],
        tasks: savedData.tasks || [],
        isLoaded: true
      });
    } else {
      // İlk açılış için varsayılan veriler
      const defaultFolders = [
        { id: 'f1', name: 'Kişisel Notlar', icon: '📄' },
        { id: 'f2', name: 'İş Projeleri', icon: '💼' }
      ];
      const defaultNotes = [
        { id: 'n1', folderId: 'f1', title: 'Hoş Geldiniz', content: '', updatedAt: Date.now() }
      ];
      const defaultTasks = [
        { id: 't1', title: 'BlockNote entegrasyonunu tamamla', status: 'done' as TaskStatus, createdAt: Date.now() },
        { id: 't2', title: 'Kanban panosunu test et', status: 'in-progress' as TaskStatus, createdAt: Date.now() },
        { id: 't3', title: 'Tauri dosya sistemini bağla', status: 'todo' as TaskStatus, createdAt: Date.now() }
      ];
      
      set({ folders: defaultFolders, notes: defaultNotes, tasks: defaultTasks, isLoaded: true });
      saveToLocalDisk({ folders: defaultFolders, notes: defaultNotes, tasks: defaultTasks });
    }
  },

  addFolder: (name, icon = '📁') => {
    const newFolders = [...get().folders, { id: uuidv4(), name, icon }];
    set({ folders: newFolders });
    saveToLocalDisk({ folders: newFolders, notes: get().notes, tasks: get().tasks });
  },

  updateFolder: (id, updates) => {
    const newFolders = get().folders.map(f => f.id === id ? { ...f, ...updates } : f);
    set({ folders: newFolders });
    saveToLocalDisk({ folders: newFolders, notes: get().notes, tasks: get().tasks });
  },

  deleteFolder: (id) => {
    const newFolders = get().folders.filter(f => f.id !== id);
    // Klasör silindiğinde içindeki notları "Klasörsüz" (null) duruma getir
    const newNotes = get().notes.map(n => n.folderId === id ? { ...n, folderId: null } : n);
    set({ folders: newFolders, notes: newNotes });
    saveToLocalDisk({ folders: newFolders, notes: newNotes, tasks: get().tasks });
  },

  addNote: (folderId, title = 'Yeni Not') => {
    const newNoteId = uuidv4();
    const newNotes = [...get().notes, { id: newNoteId, folderId, title, content: '', updatedAt: Date.now() }];
    set({ notes: newNotes });
    saveToLocalDisk({ folders: get().folders, notes: newNotes, tasks: get().tasks });
    return newNoteId;
  },

  updateNote: (id, updates) => {
    const newNotes = get().notes.map(note => note.id === id ? { ...note, ...updates, updatedAt: Date.now() } : note);
    set({ notes: newNotes });
    saveToLocalDisk({ folders: get().folders, notes: newNotes, tasks: get().tasks });
  },

  deleteNote: (id) => {
    const newNotes = get().notes.filter(note => note.id !== id);
    set({ notes: newNotes });
    saveToLocalDisk({ folders: get().folders, notes: newNotes, tasks: get().tasks });
  },

  addTask: (title, status = 'todo') => {
    const newTasks = [...get().tasks, { id: uuidv4(), title, status, createdAt: Date.now() }];
    set({ tasks: newTasks });
    saveToLocalDisk({ folders: get().folders, notes: get().notes, tasks: newTasks });
  },

  updateTaskStatus: (id, status) => {
    const newTasks = get().tasks.map(task => task.id === id ? { ...task, status } : task);
    set({ tasks: newTasks });
    saveToLocalDisk({ folders: get().folders, notes: get().notes, tasks: newTasks });
  },

  deleteTask: (id) => {
    const newTasks = get().tasks.filter(task => task.id !== id);
    set({ tasks: newTasks });
    saveToLocalDisk({ folders: get().folders, notes: get().notes, tasks: newTasks });
  },

  syncTasksFromNote: (noteId, editorTasks) => {
    const state = get();
    // Bu nota ait olmayan diğer tüm görevleri tut
    const otherTasks = state.tasks.filter(t => t.noteId !== noteId);
    
    // Editörden gelen görevleri işle (Varsa güncelle, yoksa yeni oluştur)
    const newTasks = editorTasks.map(et => {
      const existing = state.tasks.find(t => t.id === et.id);
      if (existing) {
        return { ...existing, title: et.title, status: et.status };
      }
      return { id: et.id, title: et.title, status: et.status, createdAt: Date.now(), noteId };
    });
    
    const updatedTasks = [...otherTasks, ...newTasks];
    set({ tasks: updatedTasks });
    saveToLocalDisk({ folders: state.folders, notes: state.notes, tasks: updatedTasks });
  }
}));

