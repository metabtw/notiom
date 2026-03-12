import { create } from 'zustand';

interface AppState {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  activeView: 'notes' | 'kanban' | 'tasks';
  setActiveView: (view: 'notes' | 'kanban' | 'tasks') => void;
  activeNoteId: string | null;
  setActiveNoteId: (id: string | null) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  activeView: 'notes',
  setActiveView: (view) => set({ activeView: view }),
  activeNoteId: 'n1',
  setActiveNoteId: (id) => set({ activeNoteId: id, activeView: 'notes' }),
  theme: (typeof window !== 'undefined' && localStorage.getItem('theme') as 'light' | 'dark') || 'light',
  toggleTheme: () => set((state) => {
    const newTheme = state.theme === 'light' ? 'dark' : 'light';
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', newTheme);
      if (newTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
    return { theme: newTheme };
  })
}));


