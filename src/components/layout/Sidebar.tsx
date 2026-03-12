import React, { useState } from 'react';
import { 
  FileText, 
  KanbanSquare, 
  CheckSquare, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  PlusCircle,
  Search,
  Plus,
  Trash2,
  Edit2,
  Moon,
  Sun
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useDataStore } from '../../store/useDataStore';
import { cn } from '../../lib/utils';

export function Sidebar() {
  const { sidebarOpen, toggleSidebar, activeView, setActiveView, activeNoteId, setActiveNoteId, theme, toggleTheme } = useAppStore();
  const { folders, notes, addFolder, updateFolder, deleteFolder, addNote, updateNote, deleteNote } = useDataStore();

  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [editingFolderName, setEditingFolderName] = useState('');
  
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteTitle, setEditingNoteTitle] = useState('');

  const navItems = [
    { id: 'kanban', label: 'Kanban', icon: KanbanSquare },
    { id: 'tasks', label: 'Görevlerim', icon: CheckSquare },
  ] as const;

  const handleAddFolder = () => {
    const name = window.prompt('Yeni klasör adı:');
    if (name) addFolder(name);
  };

  const handleEditFolderStart = (e: React.MouseEvent, id: string, currentName: string) => {
    e.stopPropagation();
    setEditingFolderId(id);
    setEditingFolderName(currentName);
  };

  const handleEditFolderSave = (id: string) => {
    if (editingFolderName.trim()) {
      updateFolder(id, { name: editingFolderName.trim() });
    }
    setEditingFolderId(null);
  };

  const handleDeleteFolder = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('Bu klasörü silmek istediğinize emin misiniz? İçindeki notlar "Klasörsüz" olarak kalacaktır.')) {
      deleteFolder(id);
    }
  };

  const handleAddNote = (folderId: string | null) => {
    const newNoteId = addNote(folderId);
    setActiveNoteId(newNoteId);
  };

  const handleEditNoteStart = (e: React.MouseEvent, id: string, currentTitle: string) => {
    e.stopPropagation();
    setEditingNoteId(id);
    setEditingNoteTitle(currentTitle || 'İsimsiz Not');
  };

  const handleEditNoteSave = (id: string) => {
    if (editingNoteTitle.trim()) {
      updateNote(id, { title: editingNoteTitle.trim() });
    }
    setEditingNoteId(null);
  };

  const handleDeleteNote = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('Bu notu silmek istediğinize emin misiniz?')) {
      deleteNote(id);
      if (activeNoteId === id) setActiveNoteId(null);
    }
  };

  return (
    <aside 
      className={cn(
        "relative flex flex-col h-screen bg-[#F9F9F8] dark:bg-gray-900 border-r border-black/5 dark:border-white/5 transition-all duration-300 ease-in-out",
        sidebarOpen ? "w-64" : "w-0 opacity-0 overflow-hidden"
      )}
    >
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-2 font-medium text-sm text-gray-900 dark:text-gray-100">
          <div className="w-6 h-6 rounded bg-gray-900 dark:bg-white text-white dark:text-gray-900 flex items-center justify-center text-xs font-bold">
            B
          </div>
          <span>BlockNote</span>
        </div>
      </div>

      {/* Search & Quick Actions */}
      <div className="px-3 pb-4">
        <button className="w-full flex items-center gap-2 px-2 py-1.5 text-sm text-gray-500 dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/5 rounded-md transition-colors">
          <Search className="w-4 h-4" />
          <span>Ara...</span>
          <kbd className="ml-auto text-[10px] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-1.5 py-0.5 rounded text-gray-400 dark:text-gray-500">⌘K</kbd>
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        <div className="text-xs font-medium text-gray-400 dark:text-gray-500 px-2 py-2 uppercase tracking-wider">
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
                  ? "bg-black/5 dark:bg-white/10 text-gray-900 dark:text-gray-100 font-medium" 
                  : "text-gray-600 dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-gray-100"
              )}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}

        <div className="mt-6 text-xs font-medium text-gray-400 dark:text-gray-500 px-2 py-2 uppercase tracking-wider flex items-center justify-between group">
          <span>Klasörler</span>
          <button onClick={handleAddFolder} className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-gray-900 dark:hover:text-gray-100">
            <PlusCircle className="w-3.5 h-3.5" />
          </button>
        </div>
        
        {/* Folders & Notes */}
        <div className="space-y-1">
          {folders.map(folder => (
            <div key={folder.id} className="space-y-0.5">
              <div className="px-2 py-1.5 text-sm text-gray-700 dark:text-gray-300 font-medium flex items-center justify-between group hover:bg-black/5 dark:hover:bg-white/5 rounded-md cursor-pointer">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <span className="w-4 h-4 flex items-center justify-center text-xs flex-shrink-0">{folder.icon}</span>
                  {editingFolderId === folder.id ? (
                    <input
                      type="text"
                      value={editingFolderName}
                      onChange={(e) => setEditingFolderName(e.target.value)}
                      onBlur={() => handleEditFolderSave(folder.id)}
                      onKeyDown={(e) => e.key === 'Enter' && handleEditFolderSave(folder.id)}
                      autoFocus
                      className="flex-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-1 text-sm outline-none w-full text-gray-900 dark:text-gray-100"
                    />
                  ) : (
                    <span className="truncate">{folder.name}</span>
                  )}
                </div>
                <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 flex-shrink-0 ml-2">
                  <button 
                    onClick={(e) => handleEditFolderStart(e, folder.id, folder.name)}
                    className="text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 p-0.5"
                    title="Düzenle"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={(e) => handleDeleteFolder(e, folder.id)}
                    className="text-gray-400 hover:text-red-500 p-0.5"
                    title="Sil"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleAddNote(folder.id); }}
                    className="text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 p-0.5"
                    title="Not Ekle"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              
              {/* Notes in folder */}
              <div className="pl-6 space-y-0.5">
                {notes.filter(n => n.folderId === folder.id).map(note => (
                  <div
                    key={note.id}
                    onClick={() => setActiveNoteId(note.id)}
                    className={cn(
                      "group flex items-center justify-between w-full text-left px-2 py-1 text-sm rounded-md transition-colors cursor-pointer",
                      activeView === 'notes' && activeNoteId === note.id
                        ? "bg-black/5 dark:bg-white/10 text-gray-900 dark:text-gray-100 font-medium"
                        : "text-gray-500 dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-gray-100"
                    )}
                  >
                    {editingNoteId === note.id ? (
                      <input
                        type="text"
                        value={editingNoteTitle}
                        onChange={(e) => setEditingNoteTitle(e.target.value)}
                        onBlur={() => handleEditNoteSave(note.id)}
                        onKeyDown={(e) => e.key === 'Enter' && handleEditNoteSave(note.id)}
                        onClick={(e) => e.stopPropagation()}
                        autoFocus
                        className="flex-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-1 text-sm outline-none w-full min-w-0 text-gray-900 dark:text-gray-100"
                      />
                    ) : (
                      <span className="truncate flex-1">{note.title || 'İsimsiz Not'}</span>
                    )}
                    <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 flex-shrink-0 ml-2">
                      <button 
                        onClick={(e) => handleEditNoteStart(e, note.id, note.title)}
                        className="text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 p-0.5"
                        title="Notu Düzenle"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={(e) => handleDeleteNote(e, note.id)}
                        className="text-gray-400 hover:text-red-500 p-0.5"
                        title="Notu Sil"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Klasörsüz Notlar */}
          {notes.filter(n => n.folderId === null).length > 0 && (
            <div className="mt-4 space-y-0.5">
              <div className="text-xs font-medium text-gray-400 dark:text-gray-500 px-2 py-2 uppercase tracking-wider">
                Klasörsüz Notlar
              </div>
              <div className="pl-2 space-y-0.5">
                {notes.filter(n => n.folderId === null).map(note => (
                  <div
                    key={note.id}
                    onClick={() => setActiveNoteId(note.id)}
                    className={cn(
                      "group flex items-center justify-between w-full text-left px-2 py-1 text-sm rounded-md transition-colors cursor-pointer",
                      activeView === 'notes' && activeNoteId === note.id
                        ? "bg-black/5 dark:bg-white/10 text-gray-900 dark:text-gray-100 font-medium"
                        : "text-gray-500 dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-gray-100"
                    )}
                  >
                    {editingNoteId === note.id ? (
                      <input
                        type="text"
                        value={editingNoteTitle}
                        onChange={(e) => setEditingNoteTitle(e.target.value)}
                        onBlur={() => handleEditNoteSave(note.id)}
                        onKeyDown={(e) => e.key === 'Enter' && handleEditNoteSave(note.id)}
                        onClick={(e) => e.stopPropagation()}
                        autoFocus
                        className="flex-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-1 text-sm outline-none w-full min-w-0 text-gray-900 dark:text-gray-100"
                      />
                    ) : (
                      <span className="truncate flex-1">{note.title || 'İsimsiz Not'}</span>
                    )}
                    <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 flex-shrink-0 ml-2">
                      <button 
                        onClick={(e) => handleEditNoteStart(e, note.id, note.title)}
                        className="text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 p-0.5"
                        title="Notu Düzenle"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={(e) => handleDeleteNote(e, note.id)}
                        className="text-gray-400 hover:text-red-500 p-0.5"
                        title="Notu Sil"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 mt-auto border-t border-black/5 dark:border-white/5 flex items-center gap-1">
        <button className="flex-1 flex items-center gap-2 px-2 py-1.5 text-sm text-gray-600 dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/5 rounded-md transition-colors">
          <Settings className="w-4 h-4" />
          <span>Ayarlar</span>
        </button>
        <button 
          onClick={toggleTheme}
          className="p-1.5 text-gray-600 dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/5 rounded-md transition-colors"
          title={theme === 'dark' ? 'Açık Tema' : 'Koyu Tema'}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      {/* Toggle Button (Absolute) */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-6 w-6 h-6 bg-white dark:bg-gray-800 border border-black/10 dark:border-white/10 rounded-full flex items-center justify-center text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 hover:shadow-sm transition-all z-10"
      >
        {sidebarOpen ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
      </button>
    </aside>
  );
}

