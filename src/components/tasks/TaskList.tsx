import React, { useState } from 'react';
import { useDataStore, TaskStatus, Task } from '../../store/useDataStore';
import { CheckCircle2, Circle, Clock, Plus, Trash2, Calendar, FileText } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAppStore } from '../../store/useAppStore';
import { Modal } from '../ui/Modal';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

export function TaskList() {
  const { tasks, notes, updateTaskStatus, deleteTask, addTask } = useDataStore();
  const { setActiveNoteId } = useAppStore();
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');

  const handleAddTask = () => {
    if (newTaskTitle.trim()) {
      addTask(
        newTaskTitle.trim(), 
        'todo', 
        newTaskDueDate ? new Date(newTaskDueDate).getTime() : undefined
      );
      setNewTaskTitle('');
      setNewTaskDueDate('');
      setIsAddTaskModalOpen(false);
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
            {task.dueDate && (
              <div className="flex items-center gap-1 text-[11px] text-orange-500 dark:text-orange-400 font-medium">
                <Clock className="w-3 h-3" />
                {format(task.dueDate, 'd MMM yyyy HH:mm', { locale: tr })}
              </div>
            )}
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
      <div className="mb-10 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900 dark:text-gray-100 tracking-tight">Görevlerim</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
            Tüm görevlerinizi tek bir yerden yönetin. Kanban panosu ile senkronize çalışır.
          </p>
        </div>
        <button 
          onClick={() => setIsAddTaskModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors shadow-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Yeni Görev
        </button>
      </div>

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

      <Modal
        isOpen={isAddTaskModalOpen}
        onClose={() => setIsAddTaskModalOpen(false)}
        title="Yeni Görev"
      >
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Görev Adı
            </label>
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Görev adı..."
              className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-gray-100 text-gray-900 dark:text-gray-100"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddTask();
              }}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Bitiş Tarihi ve Saati (İsteğe Bağlı)
            </label>
            <input
              type="datetime-local"
              value={newTaskDueDate}
              onChange={(e) => setNewTaskDueDate(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-gray-100 text-gray-900 dark:text-gray-100"
            />
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <button
              onClick={() => setIsAddTaskModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              İptal
            </button>
            <button
              onClick={handleAddTask}
              disabled={!newTaskTitle.trim()}
              className="px-4 py-2 text-sm font-medium bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Ekle
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

