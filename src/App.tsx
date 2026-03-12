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
import { initFileSystem } from './lib/fs';

export default function App() {
  const { activeView, activeNoteId } = useAppStore();
  const { loadData, isLoaded } = useDataStore();

  useEffect(() => {
    const init = async () => {
      await initFileSystem();
      await loadData();
    };
    init();
  }, [loadData]);

  if (!isLoaded) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white">
        <div className="animate-pulse text-gray-400">Yükleniyor...</div>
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
          <div className="space-y-4">
            <h1 className="text-4xl font-semibold tracking-tight text-gray-900">Görevlerim</h1>
            <p className="text-gray-500 text-lg">Tüm notlarınızdaki görevlerin merkezi görünümü.</p>
            <div className="h-64 mt-8 rounded-xl border border-dashed border-gray-300 flex items-center justify-center text-gray-400 bg-gray-50/50">
              Görev listesi buraya gelecek...
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}



