import React, { useState } from 'react';
import { useDataStore, TaskStatus, Task } from '../../store/useDataStore';
import { CheckCircle2, Circle, Clock, Plus, Trash2, Calendar, FileText } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAppStore } from '../../store/useAppStore';

export function TaskList() {
  const { tasks, notes, updateTaskStatus, deleteTask, addTask } = useDataStore();
  const { setActiveNoteId } = useAppStore();
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskTitle.trim()) {
      addTask(newTaskTitle.trim(), 'todo');
      setNewTaskTitle('');
    }
  };

  const toggleTaskStatus = (task: Task) => {
    const newStatus: TaskStatus = task.status === 'done' ? 'todo' : 'done';
    updateTaskStatus(task.id, newStatus);
  };

  // Görevleri durumlarına göre grupla
  const todoTasks = tasks.filter(t => t.status === 'todo');
  const inProgressTasks = tasks.filter(t => t.status === 'in-progress');
  const doneTasks = tasks.filter(t => t.status === 'done');

  const TaskItem = ({ task }: { task: Task }) => {
    const note = task.noteId ? notes.find(n => n.id === task.noteId) : null;

    return (
      <div className="group flex items-center gap-3 py-3 px-2 hover:bg-gray-50/80 dark:hover:bg-gray-800/50 rounded-lg transition-colors border-b border-gray-100 dark:border-gray-800 last:border-0">
        <button 
          onClick={() => toggleTaskStatus(task)}
          className={cn(
            "flex-shrink-0 transition-colors",
            task.status === 'done' ? "text-emerald-500 hover:text-emerald-600" : "text-gray-300 dark:text-gray-600 hover:text-gray-400 dark:hover:text-gray-500"
          )}
        >
          {task.status === 'done' ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : (
            <Circle className="w-5 h-5" />
          )}
        </button>
        
        <div className="flex-1 min-w-0">
          <p className={cn(
            "text-sm font-medium truncate transition-all duration-200",
            task.status === 'done' ? "text-gray-400 dark:text-gray-500 line-through" : "text-gray-700 dark:text-gray-200"
          )}>
            {task.title}
          </p>
          <div className="flex items-center gap-3 mt-1">
            <div className="flex items-center gap-1 text-[11px] text-gray-400 dark:text-gray-500">
              <Calendar className="w-3 h-3" />
              {new Date(task.createdAt).toLocaleDateString('tr-TR', { month: 'short', day: 'numeric' })}
            </div>
            {task.status === 'in-progress' && (
              <div className="flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-500/10 px-1.5 py-0.5 rounded-sm font-medium">
                <Clock className="w-3 h-3" />
                Devam Ediyor
              </div>
            )}
            {note && (
              <button 
                onClick={() => setActiveNoteId(note.id)}
                className="flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 px-1.5 py-0.5 rounded-sm font-medium transition-colors cursor-pointer"
                title="Nota Git"
              >
                <FileText className="w-3 h-3" />
                {note.title || 'İsimsiz Not'}
              </button>
            )}
          </div>
        </div>

        <button 
          onClick={() => deleteTask(task.id)}
          className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md transition-all"
          title="Görevi Sil"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    );
  };

  return (
    <div className="max-w-3xl mx-auto pb-20">
      <div className="mb-10">
        <h1 className="text-3xl font-semibold text-gray-900 dark:text-gray-100 tracking-tight">Görevlerim</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
          Tüm görevlerinizi tek bir yerden yönetin. Kanban panosu ile senkronize çalışır.
        </p>
      </div>

      {/* Yeni Görev Ekleme Formu */}
      <form onSubmit={handleAddTask} className="mb-10 relative">
        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
          <Plus className="w-5 h-5 text-gray-400 dark:text-gray-500" />
        </div>
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="Yeni bir görev ekle... (Enter'a bas)"
          className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/10 dark:focus:ring-white/10 focus:border-gray-300 dark:focus:border-gray-700 transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500 text-gray-900 dark:text-gray-100"
        />
      </form>

      <div className="space-y-10">
        {/* Devam Edenler */}
        {inProgressTasks.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-amber-600 dark:text-amber-500 uppercase tracking-wider mb-3 flex items-center gap-2 px-2">
              <Clock className="w-3.5 h-3.5" />
              Devam Edenler ({inProgressTasks.length})
            </h2>
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl shadow-sm">
              {inProgressTasks.map(task => <TaskItem key={task.id} task={task} />)}
            </div>
          </section>
        )}

        {/* Yapılacaklar */}
        <section>
          <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2 px-2">
            <Circle className="w-3.5 h-3.5" />
            Yapılacaklar ({todoTasks.length})
          </h2>
          {todoTasks.length > 0 ? (
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl shadow-sm">
              {todoTasks.map(task => <TaskItem key={task.id} task={task} />)}
            </div>
          ) : (
            <div className="text-sm text-gray-400 dark:text-gray-500 italic px-2">Bekleyen görev bulunmuyor.</div>
          )}
        </section>

        {/* Tamamlananlar */}
        {doneTasks.length > 0 && (
          <section className="opacity-70">
            <h2 className="text-xs font-semibold text-emerald-600 dark:text-emerald-500 uppercase tracking-wider mb-3 flex items-center gap-2 px-2">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Tamamlananlar ({doneTasks.length})
            </h2>
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl shadow-sm">
              {doneTasks.map(task => <TaskItem key={task.id} task={task} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );

}

