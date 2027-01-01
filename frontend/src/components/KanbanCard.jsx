import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import {
  AlertTriangle,
  Calendar,
  GripVertical,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  PRIORITY_CONFIG,
  formatDueDate,
  isTaskOverdue,
} from '../utils/taskStyles';

export default function KanbanCard({
  task,
  onEdit,
  onDelete,
  onView,
  isOverlay = false,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: task._id,
    data: { task },
    disabled: isOverlay,
  });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  const overdue = isTaskOverdue(task);
  const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.Medium;

  return (
    <div
      ref={!isOverlay ? setNodeRef : undefined}
      style={style}
      className={`group rounded-xl border bg-white p-4 shadow-sm transition-all duration-150 ${
        isOverlay
          ? 'shadow-xl ring-2 ring-indigo-500/40 rotate-[1.5deg] cursor-grabbing'
          : isDragging
          ? 'opacity-40 border-dashed border-indigo-300'
          : overdue
          ? 'border-rose-200/90 hover:border-rose-300 hover:shadow-md'
          : 'border-slate-200/80 hover:border-indigo-200 hover:shadow-md'
      }`}
    >
      {/* Top row: Drag handle, Category, Priority */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            {...(!isOverlay ? listeners : {})}
            {...(!isOverlay ? attributes : {})}
            aria-label="Drag task"
            className="p-1 -ml-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-grab active:cursor-grabbing touch-none"
          >
            <GripVertical className="h-4 w-4" />
          </button>

          {task.category && (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 truncate">
              {task.category}
            </span>
          )}
        </div>

        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full border shrink-0 ${priority.badgeClass}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${priority.dotClass}`} />
          {priority.label}
        </span>
      </div>

      {/* Title & Description */}
      <button
        type="button"
        onClick={() => onView?.(task)}
        className={`mt-2.5 text-left text-sm font-semibold leading-snug hover:text-indigo-600 transition-colors line-clamp-2 cursor-pointer ${
          task.status === 'Completed'
            ? 'line-through text-slate-400'
            : 'text-slate-900'
        }`}
      >
        {task.title}
      </button>

      {task.description && (
        <p className="mt-1 text-xs text-slate-500 line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Footer: Due date & Edit/Delete */}
      <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 text-xs ${
              overdue ? 'text-rose-600 font-medium' : 'text-slate-500'
            }`}
          >
            {overdue ? (
              <AlertTriangle className="h-3.5 w-3.5 text-rose-500 shrink-0" />
            ) : (
              <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            )}
            {formatDueDate(task.dueDate)}
          </span>
          {overdue && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200/80">
              Overdue
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={() => onEdit?.(task)}
            title="Edit task"
            aria-label="Edit task"
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete?.(task._id)}
            title="Delete task"
            aria-label="Delete task"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
