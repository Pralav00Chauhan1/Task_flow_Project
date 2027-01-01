import { AlertTriangle, Calendar, Check, Pencil, Trash2 } from 'lucide-react';
import {
  PRIORITY_CONFIG,
  STATUS_CONFIG,
  formatDueDate,
  isTaskOverdue,
} from '../utils/taskStyles';

export default function TaskCard({
  task,
  onToggleComplete,
  onStatusChange,
  onEdit,
  onDelete,
  onView,
}) {
  const isCompleted = task.status === 'Completed';
  const overdue = isTaskOverdue(task);
  const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.Medium;
  const status = STATUS_CONFIG[task.status] || STATUS_CONFIG.Pending;

  return (
    <div
      className={`group flex flex-col justify-between rounded-xl border bg-white p-5 shadow-sm hover:shadow-md transition-all duration-200 ${
        overdue
          ? 'border-rose-200/90 hover:border-rose-300'
          : 'border-slate-200/80 hover:border-indigo-200'
      }`}
    >
      <div>
        {/* Top Row: Checkbox, Category & Overdue */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleComplete(task)}
              title={isCompleted ? 'Mark as Pending' : 'Mark as Completed'}
              aria-label={isCompleted ? 'Mark as Pending' : 'Mark as Completed'}
              className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                isCompleted
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'border-slate-300 hover:border-indigo-500 bg-white'
              }`}
            >
              {isCompleted && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
            </button>
            {task.category && (
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600">
                {task.category}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {overdue && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200/80">
                <AlertTriangle className="h-3 w-3" />
                Overdue
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${priority.badgeClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${priority.dotClass}`} />
              {priority.label}
            </span>
          </div>
        </div>

        {/* Title & Description */}
        <button
          type="button"
          onClick={() => onView?.(task)}
          className={`mt-3.5 text-left text-base font-semibold leading-snug hover:text-indigo-600 transition-colors line-clamp-2 cursor-pointer ${
            isCompleted ? 'line-through text-slate-400' : 'text-slate-900'
          }`}
        >
          {task.title}
        </button>

        <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 min-h-[32px]">
          {task.description || 'No description provided.'}
        </p>
      </div>

      {/* Footer: Status, Due Date & Actions */}
      <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task._id, e.target.value)}
            aria-label="Task status"
            className={`text-xs font-medium px-2.5 py-1 rounded-full border cursor-pointer focus:outline-none ${status.badgeClass}`}
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <span
            className={`inline-flex items-center gap-1 text-xs truncate ${
              overdue ? 'text-rose-600 font-medium' : 'text-slate-500'
            }`}
          >
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            {formatDueDate(task.dueDate)}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(task)}
            title="Edit task"
            aria-label="Edit task"
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task._id)}
            title="Delete task"
            aria-label="Delete task"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
