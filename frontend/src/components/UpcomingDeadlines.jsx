import { Link } from 'react-router-dom';
import { AlertTriangle, CalendarClock, ArrowRight } from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import {
  PRIORITY_CONFIG,
  formatDueDate,
  isTaskOverdue,
  toDateInputValue,
} from '../utils/taskStyles';

export default function UpcomingDeadlines() {
  const { tasks, loading, setViewingTask } = useTasks();

  const upcoming = tasks
    .filter((t) => t.status !== 'Completed' && t.dueDate)
    .sort((a, b) =>
      toDateInputValue(a.dueDate).localeCompare(toDateInputValue(b.dueDate))
    )
    .slice(0, 5);

  return (
    <div className="h-full bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm flex flex-col">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Upcoming Deadlines
          </h3>
          <p className="text-xs text-slate-500">
            Nearest due dates requiring attention
          </p>
        </div>
        <Link
          to="/upcoming"
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Schedule
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-14 rounded-xl bg-slate-100/70 animate-pulse"
            />
          ))}
        </div>
      ) : upcoming.length > 0 ? (
        <div className="space-y-2.5 flex-1">
          {upcoming.map((task) => {
            const priority =
              PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.Medium;
            const dueLabel = formatDueDate(task.dueDate);
            const overdue = isTaskOverdue(task);
            const isToday = dueLabel === 'Today';

            return (
              <button
                key={task._id}
                type="button"
                onClick={() => setViewingTask(task)}
                className={`w-full text-left flex items-start justify-between gap-3 p-3 rounded-xl border transition-colors cursor-pointer ${
                  overdue
                    ? 'bg-rose-50/40 border-rose-200/80 hover:border-rose-300'
                    : 'bg-slate-50/80 border-slate-100 hover:border-indigo-200'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {task.title}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-[11px] font-medium text-slate-500">
                      {task.category || 'Product'}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${priority.badgeClass}`}
                    >
                      {priority.label}
                    </span>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg shrink-0 ${
                    overdue || isToday
                      ? 'bg-rose-50 text-rose-700 border border-rose-200/70'
                      : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  {overdue ? (
                    <AlertTriangle className="h-3.5 w-3.5" />
                  ) : (
                    <CalendarClock className="h-3.5 w-3.5" />
                  )}
                  {overdue ? `Overdue (${dueLabel})` : dueLabel}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex-1 min-h-[200px] rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center px-4">
          <CalendarClock className="h-7 w-7 text-slate-300 mb-2" />
          <p className="text-sm font-medium text-slate-700">
            No upcoming deadlines
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            Active tasks with due dates will appear here.
          </p>
        </div>
      )}
    </div>
  );
}
