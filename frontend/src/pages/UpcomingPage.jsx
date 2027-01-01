import { useMemo } from 'react';
import { CalendarDays } from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { matchesTaskSearch, toDateInputValue } from '../utils/taskStyles';
import TaskList from '../components/TaskList';

export default function UpcomingPage() {
  const { tasks, searchQuery } = useTasks();

  const todayStr = new Date().toISOString().split('T')[0];

  const upcomingTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        const dateKey = toDateInputValue(task.dueDate);
        return (
          task.status !== 'Completed' &&
          dateKey &&
          dateKey >= todayStr &&
          matchesTaskSearch(task, searchQuery)
        );
      })
      .sort((a, b) =>
        toDateInputValue(a.dueDate).localeCompare(toDateInputValue(b.dueDate))
      );
  }, [tasks, todayStr, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Upcoming Schedule
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Active tasks ordered chronologically by due date.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 shadow-sm">
          <CalendarDays className="h-4 w-4 text-indigo-600" />
          {upcomingTasks.length} upcoming
        </span>
      </div>

      <TaskList
        tasks={upcomingTasks}
        emptyTitle="No upcoming tasks"
        emptyDescription="You are all caught up on future deadlines."
      />
    </div>
  );
}
