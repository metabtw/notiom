import { create } from 'zustand';

interface AppState {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  activeView: 'notes' | 'kanban' | 'tasks';
  setActiveView: (view: 'notes' | 'kanban' | 'tasks') => void;
  activeNoteId: string | null;
  setActiveNoteId: (id: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  activeView: 'notes',
  setActiveView: (view) => set({ activeView: view }),
  activeNoteId: 'n1',
  setActiveNoteId: (id) => set({ activeNoteId: id, activeView: 'notes' }),
}));

