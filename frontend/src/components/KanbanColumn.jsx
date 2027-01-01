import { useDroppable } from '@dnd-kit/core';
import { Plus } from 'lucide-react';
import KanbanCard from './KanbanCard';

export default function KanbanColumn({
  id,
  title,
  dotClass,
  badgeClass,
  tasks,
  onAddTask,
  onEdit,
  onDelete,
  onView,
}) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-2xl border p-4 min-h-[460px] transition-colors duration-150 ${
        isOver
          ? 'bg-indigo-50/60 border-indigo-300 ring-2 ring-indigo-500/20'
          : 'bg-slate-100/70 border-slate-200/80'
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200/80">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${dotClass}`} />
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badgeClass}`}
          >
            {tasks.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onAddTask(id)}
          title={`Add task to ${title}`}
          aria-label={`Add task to ${title}`}
          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-white transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Cards Container */}
      <div className="flex-1 space-y-3">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <KanbanCard
              key={task._id}
              task={task}
              onEdit={onEdit}
              onDelete={onDelete}
              onView={onView}
            />
          ))
        ) : (
          <div className="h-32 rounded-xl border border-dashed border-slate-300/80 flex items-center justify-center text-xs text-slate-400 px-4 text-center">
            Drop a task here or click + to add one
          </div>
        )}
      </div>
    </div>
  );
}
