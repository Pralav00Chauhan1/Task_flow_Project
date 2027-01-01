import { useMemo } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { matchesTaskSearch } from '../utils/taskStyles';
import TaskList from '../components/TaskList';

export default function CompletedPage() {
  const { tasks, searchQuery } = useTasks();

  const completedTasks = useMemo(() => {
    return tasks.filter(
      (task) =>
        task.status === 'Completed' && matchesTaskSearch(task, searchQuery)
    );
  }, [tasks, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Completed Tasks
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Archive of finished work. Uncheck any task to reopen it.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200/80 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          {completedTasks.length} completed
        </span>
      </div>

      <TaskList
        tasks={completedTasks}
        emptyTitle="No completed tasks yet"
        emptyDescription="Tasks you mark as completed will appear here."
      />
    </div>
  );
}
