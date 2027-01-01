import { useMemo } from 'react';
import { CheckCircle2, Clock, Activity, PlusCircle } from 'lucide-react';
import { useTasks } from '../context/TaskContext';

function formatRelativeTime(isoString) {
  if (!isoString) return 'Just now';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function RecentActivity() {
  const { tasks, loading, setViewingTask } = useTasks();

  const activities = useMemo(() => {
    return [...tasks]
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt || 0) -
          new Date(a.updatedAt || a.createdAt || 0)
      )
      .slice(0, 5)
      .map((task) => {
        const isCompleted = task.status === 'Completed';
        const isUpdated =
          task.updatedAt &&
          task.createdAt &&
          new Date(task.updatedAt).getTime() - new Date(task.createdAt).getTime() >
            2000;

        return {
          task,
          action: isCompleted
            ? 'Completed task'
            : isUpdated
            ? `Updated (${task.status})`
            : 'Created task',
          time: formatRelativeTime(task.updatedAt || task.createdAt),
          icon: isCompleted
            ? CheckCircle2
            : isUpdated
            ? Clock
            : PlusCircle,
          iconClass: isCompleted
            ? 'bg-emerald-50 text-emerald-600'
            : isUpdated
            ? 'bg-indigo-50 text-indigo-600'
            : 'bg-sky-50 text-sky-600',
        };
      });
  }, [tasks]);

  return (
    <div className="h-full bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm flex flex-col">
      <div>
        <h3 className="text-base font-semibold text-slate-900">
          Recent Activity
        </h3>
        <p className="text-xs text-slate-500">
          Latest updates across your MongoDB tasks
        </p>
      </div>

      {loading ? (
        <div className="mt-4 space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-14 rounded-xl bg-slate-100/70 animate-pulse"
            />
          ))}
        </div>
      ) : activities.length === 0 ? (
        <div className="flex-1 min-h-[200px] mt-4 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center px-4">
          <Activity className="h-7 w-7 text-slate-300 mb-2" />
          <p className="text-sm font-medium text-slate-700">No recent activity</p>
          <p className="text-xs text-slate-400 mt-0.5">
            Your task creations and status updates will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-2.5 flex-1">
          {activities.map(({ task, action, time, icon: Icon, iconClass }) => (
            <button
              key={task._id}
              type="button"
              onClick={() => setViewingTask(task)}
              className="w-full text-left flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/70 hover:border-indigo-200 hover:bg-white transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${iconClass}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {task.title}
                  </p>
                  <p className="text-xs text-slate-500">{action}</p>
                </div>
              </div>
              <span className="text-[11px] font-medium text-slate-400 shrink-0">
                {time}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
