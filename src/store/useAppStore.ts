import { create } from 'zustand';

interface AppState {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  activeView: 'notes' | 'kanban' | 'tasks';
  setActiveView: (view: 'notes' | 'kanban' | 'tasks') => void;
}

export const useAppStore = create<AppState>((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  activeView: 'notes',
  setActiveView: (view) => set({ activeView: view }),
}));
