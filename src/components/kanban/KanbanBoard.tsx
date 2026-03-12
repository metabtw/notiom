import React from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useDataStore, TaskStatus } from '../../store/useDataStore';
import { KanbanColumn } from './KanbanColumn';
import { Plus } from 'lucide-react';

const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: 'todo', title: 'Yapılacaklar' },
  { id: 'in-progress', title: 'Devam Edenler' },
  { id: 'done', title: 'Tamamlananlar' }
];

export function KanbanBoard() {
  const { tasks, updateTaskStatus, addTask } = useDataStore();
  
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
    const title = window.prompt('Yeni görev adı:');
    if (title) addTask(title, 'todo');
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900 dark:text-gray-100 tracking-tight">Kanban Board</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Görevlerinizi sürükleyip bırakarak yönetin.</p>
        </div>
        <button 
          onClick={handleAddTask}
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
    </div>
  );
}
