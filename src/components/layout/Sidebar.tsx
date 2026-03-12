import React from 'react';
import { 
  FileText, 
  KanbanSquare, 
  CheckSquare, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  PlusCircle,
  Search,
  Plus
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useDataStore } from '../../store/useDataStore';
import { cn } from '../../lib/utils';

export function Sidebar() {
  const { sidebarOpen, toggleSidebar, activeView, setActiveView, activeNoteId, setActiveNoteId } = useAppStore();
  const { folders, notes, addFolder, addNote } = useDataStore();

  const navItems = [
    { id: 'kanban', label: 'Kanban', icon: KanbanSquare },
    { id: 'tasks', label: 'Görevlerim', icon: CheckSquare },
  ] as const;

  const handleAddFolder = () => {
    const name = window.prompt('Yeni klasör adı:');
    if (name) addFolder(name);
  };

  const handleAddNote = (folderId: string | null) => {
    const newNoteId = addNote(folderId);
    setActiveNoteId(newNoteId);
  };

  return (
    <aside 
      className={cn(
        "relative flex flex-col h-screen bg-[#F9F9F8] border-r border-black/5 transition-all duration-300 ease-in-out",
        sidebarOpen ? "w-64" : "w-0 opacity-0 overflow-hidden"
      )}
    >
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-2 font-medium text-sm text-gray-900">
          <div className="w-6 h-6 rounded bg-gray-900 text-white flex items-center justify-center text-xs font-bold">
            B
          </div>
          <span>BlockNote</span>
        </div>
      </div>

      {/* Search & Quick Actions */}
      <div className="px-3 pb-4">
        <button className="w-full flex items-center gap-2 px-2 py-1.5 text-sm text-gray-500 hover:bg-black/5 rounded-md transition-colors">
          <Search className="w-4 h-4" />
          <span>Ara...</span>
          <kbd className="ml-auto text-[10px] bg-white border border-gray-200 px-1.5 py-0.5 rounded text-gray-400">⌘K</kbd>
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        <div className="text-xs font-medium text-gray-400 px-2 py-2 uppercase tracking-wider">
          Görünümler
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={cn(
                "w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-md transition-colors",
                isActive 
                  ? "bg-black/5 text-gray-900 font-medium" 
                  : "text-gray-600 hover:bg-black/5 hover:text-gray-900"
              )}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}

        <div className="mt-6 text-xs font-medium text-gray-400 px-2 py-2 uppercase tracking-wider flex items-center justify-between group">
          <span>Klasörler</span>
          <button onClick={handleAddFolder} className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-gray-900">
            <PlusCircle className="w-3.5 h-3.5" />
          </button>
        </div>
        
        {/* Folders & Notes */}
        <div className="space-y-1">
          {folders.map(folder => (
            <div key={folder.id} className="space-y-0.5">
              <div className="px-2 py-1.5 text-sm text-gray-700 font-medium flex items-center justify-between group hover:bg-black/5 rounded-md cursor-pointer">
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 flex items-center justify-center text-xs">{folder.icon}</span>
                  {folder.name}
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleAddNote(folder.id); }}
                  className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-900"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              
              {/* Notes in folder */}
              <div className="pl-6 space-y-0.5">
                {notes.filter(n => n.folderId === folder.id).map(note => (
                  <button
                    key={note.id}
                    onClick={() => setActiveNoteId(note.id)}
                    className={cn(
                      "w-full text-left px-2 py-1 text-sm rounded-md truncate transition-colors",
                      activeView === 'notes' && activeNoteId === note.id
                        ? "bg-black/5 text-gray-900 font-medium"
                        : "text-gray-500 hover:bg-black/5 hover:text-gray-900"
                    )}
                  >
                    {note.title || 'İsimsiz Not'}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 mt-auto border-t border-black/5">
        <button className="w-full flex items-center gap-2 px-2 py-1.5 text-sm text-gray-600 hover:bg-black/5 rounded-md transition-colors">
          <Settings className="w-4 h-4" />
          <span>Ayarlar</span>
        </button>
      </div>

      {/* Toggle Button (Absolute) */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-6 w-6 h-6 bg-white border border-black/10 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-900 hover:shadow-sm transition-all z-10"
      >
        {sidebarOpen ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
      </button>
    </aside>
  );
}
