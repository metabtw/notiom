import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Task } from '../../store/useDataStore';
import { TaskCard } from './TaskCard';

interface Props {
  id: string;
  title: string;
  tasks: Task[];
}

export function KanbanColumn({ id, title, tasks }: Props) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div className="flex flex-col w-80 bg-gray-50/50 dark:bg-gray-900/50 rounded-xl border border-gray-200/60 dark:border-gray-800/60 p-4 shrink-0">
      <div className="flex items-center justify-between mb-4 px-1">
        <h3 className="font-medium text-gray-700 dark:text-gray-300 text-sm">{title}</h3>
        <span className="text-xs font-medium text-gray-400 dark:text-gray-500 bg-gray-200/50 dark:bg-gray-800/50 px-2 py-0.5 rounded-full">
          {tasks.length}
        </span>
      </div>
      
      <div ref={setNodeRef} className="flex-1 flex flex-col gap-3 min-h-[150px]">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map(task => (
            <TaskCard key={task.id} task={task} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}

