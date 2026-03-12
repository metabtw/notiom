import React, { useState } from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useDataStore, TaskStatus } from '../../store/useDataStore';
import { KanbanColumn } from './KanbanColumn';
import { Plus } from 'lucide-react';
import { Modal } from '../ui/Modal';

const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: 'todo', title: 'Yapılacaklar' },
  { id: 'in-progress', title: 'Devam Edenler' },
  { id: 'done', title: 'Tamamlananlar' }
];

export function KanbanBoard() {
  const { tasks, updateTaskStatus, addTask } = useDataStore();
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    const overId = over.id as string;

    const activeTask = tasks.find(t => t.id === taskId);
    if (!activeTask) return;

    // Sütun üzerine bırakıldıysa
    const isOverColumn = COLUMNS.some(col => col.id === overId);
    if (isOverColumn) {
      if (activeTask.status !== overId) {
        updateTaskStatus(taskId, overId as TaskStatus);
      }
      return;
    }

    // Başka bir kartın üzerine bırakıldıysa (aynı sütuna veya farklı sütuna)
    const overTask = tasks.find(t => t.id === overId);
    if (overTask && activeTask.status !== overTask.status) {
      updateTaskStatus(taskId, overTask.status);
    }
  };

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

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900 dark:text-gray-100 tracking-tight">Kanban Board</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Görevlerinizi sürükleyip bırakarak yönetin.</p>
        </div>
        <button 
          onClick={() => setIsAddTaskModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-md hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors text-sm font-medium shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Yeni Görev
        </button>
      </div>

      <div className="flex-1 flex gap-6 overflow-x-auto pb-4">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          {COLUMNS.map(col => (
            <KanbanColumn 
              key={col.id} 
              id={col.id} 
              title={col.title} 
              tasks={tasks.filter(t => t.status === col.id)} 
            />
          ))}
        </DndContext>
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
