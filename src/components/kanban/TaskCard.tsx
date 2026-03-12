import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task, useDataStore } from '../../store/useDataStore';
import { GripVertical, Trash2 } from 'lucide-react';

export function TaskCard({ task }: { task: Task }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const { deleteTask } = useDataStore();

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 100 : 1,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group relative bg-white p-3 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex items-start gap-2"
    >
      <div {...attributes} {...listeners} className="mt-0.5 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing outline-none">
        <GripVertical className="w-4 h-4" />
      </div>
      <div className="flex-1">
        <p className="text-sm text-gray-700 font-medium leading-snug">{task.title}</p>
      </div>
      <button 
        onClick={() => deleteTask(task.id)}
        className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity p-1"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
