import { Calendar, CheckCircle2, Pencil, Tag, Trash2, X } from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import {
  PRIORITY_CONFIG,
  STATUS_CONFIG,
  formatDueDate,
} from '../utils/taskStyles';

export default function TaskDetailModal() {
  const {
    viewingTask,
    setViewingTask,
    openEditModal,
    deleteTask,
    toggleTaskComplete,
  } = useTasks();

  if (!viewingTask) return null;

  const priority = PRIORITY_CONFIG[viewingTask.priority] || PRIORITY_CONFIG.Medium;
  const status = STATUS_CONFIG[viewingTask.status] || STATUS_CONFIG.Pending;
  const isCompleted = viewingTask.status === 'Completed';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${priority.badgeClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${priority.dotClass}`} />
              {priority.label} Priority
            </span>
            <span
              className={`text-xs font-medium px-2.5 py-1 rounded-full border ${status.badgeClass}`}
            >
              {status.label}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setViewingTask(null)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <h2 className="text-xl font-semibold text-slate-900">
            {viewingTask.title}
          </h2>
          <p className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">
            {viewingTask.description || 'No description provided for this task.'}
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-slate-600">
            <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 border border-slate-100">
              <Calendar className="h-4 w-4 text-slate-400" />
              <div>
                <p className="text-slate-400">Due Date</p>
                <p className="font-medium text-slate-800">
                  {formatDueDate(viewingTask.dueDate)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 border border-slate-100">
              <Tag className="h-4 w-4 text-slate-400" />
              <div>
                <p className="text-slate-400">Category</p>
                <p className="font-medium text-slate-800">
                  {viewingTask.category || 'Product'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => toggleTaskComplete(viewingTask)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/80 transition-colors cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            {isCompleted ? 'Reopen Task' : 'Mark Completed'}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const taskToEdit = viewingTask;
                setViewingTask(null);
                openEditModal(taskToEdit);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => deleteTask(viewingTask._id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200/80 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
