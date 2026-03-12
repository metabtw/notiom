/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppLayout } from './components/layout/AppLayout';
import { useAppStore } from './store/useAppStore';

export default function App() {
  const { activeView } = useAppStore();

  return (
    <AppLayout>
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
        {activeView === 'notes' && (
          <div className="space-y-4">
            <h1 className="text-4xl font-semibold tracking-tight text-gray-900">Hoş Geldiniz</h1>
            <p className="text-gray-500 text-lg">
              Burası sizin yeni, yerel ve güvenli çalışma alanınız. Sol menüden görünümler arasında geçiş yapabilirsiniz.
            </p>
            <div className="h-64 mt-8 rounded-xl border border-dashed border-gray-300 flex items-center justify-center text-gray-400 bg-gray-50/50">
              Editör alanı buraya gelecek...
            </div>
          </div>
        )}

        {activeView === 'kanban' && (
          <div className="space-y-4">
            <h1 className="text-4xl font-semibold tracking-tight text-gray-900">Kanban Board</h1>
            <p className="text-gray-500 text-lg">Projelerinizi ve görevlerinizi görsel olarak yönetin.</p>
            <div className="h-64 mt-8 rounded-xl border border-dashed border-gray-300 flex items-center justify-center text-gray-400 bg-gray-50/50">
              Sürükle-bırak Kanban panosu buraya gelecek...
            </div>
          </div>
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

