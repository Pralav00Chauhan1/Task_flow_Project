import { useMemo } from 'react';
import { CalendarClock, Plus } from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { matchesTaskSearch, toDateInputValue } from '../utils/taskStyles';
import TaskList from '../components/TaskList';

export default function TodayPage() {
  const { tasks, searchQuery, openCreateModal } = useTasks();

  const todayStr = new Date().toISOString().split('T')[0];

  const todayTasks = useMemo(() => {
    return tasks.filter(
      (task) =>
        toDateInputValue(task.dueDate) === todayStr &&
        matchesTaskSearch(task, searchQuery)
    );
  }, [tasks, todayStr, searchQuery]);

  const completedCount = todayTasks.filter(
    (t) => t.status === 'Completed'
  ).length;
  const progress = todayTasks.length
    ? Math.round((completedCount / todayTasks.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Today&apos;s Focus
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreateModal('Pending')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Today&apos;s Task
        </button>
      </div>

      {/* Daily Progress Banner */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700 flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-indigo-600" />
            Daily Completion Progress
          </span>
          <span className="font-semibold text-indigo-600">
            {completedCount} of {todayTasks.length} completed ({progress}%)
          </span>
        </div>
        <div className="mt-3 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-indigo-600 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <TaskList
        tasks={todayTasks}
        emptyTitle="No tasks scheduled for today"
        emptyDescription="Enjoy the clear schedule or add a new task for today."
      />
    </div>
  );
}
