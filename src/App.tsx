/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { useAppStore } from './store/useAppStore';
import { useDataStore } from './store/useDataStore';
import { NoteEditor } from './components/editor/NoteEditor';
import { KanbanBoard } from './components/kanban/KanbanBoard';
import { TaskList } from './components/tasks/TaskList';
import { initFileSystem } from './lib/fs';

export default function App() {
  const { activeView, activeNoteId, theme } = useAppStore();
  const { loadData, isLoaded } = useDataStore();

  useEffect(() => {
    const init = async () => {
      await initFileSystem();
      await loadData();
    };
    init();
  }, [loadData]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  if (!isLoaded) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white dark:bg-gray-950">
        <div className="animate-pulse text-gray-400 dark:text-gray-500">Yükleniyor...</div>
      </div>
    );
  }

  return (
    <AppLayout>
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out h-full">
        {activeView === 'notes' && (
          <NoteEditor key={activeNoteId || 'empty'} />
        )}

        {activeView === 'kanban' && (
          <KanbanBoard />
        )}

        {activeView === 'tasks' && (
          <TaskList />
        )}
      </div>
    </AppLayout>
  );
}




