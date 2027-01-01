import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { matchesTaskSearch } from '../utils/taskStyles';
import TaskList from './TaskList';

export default function RecentTasks() {
  const { tasks, searchQuery } = useTasks();

  const filtered = tasks
    .filter((t) => matchesTaskSearch(t, searchQuery))
    .slice(0, 5);

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Recent Tasks
          </h3>
          <p className="text-xs text-slate-500">
            Quickly update status or review active work
          </p>
        </div>
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <TaskList
        tasks={filtered}
        compact
        emptyTitle="No tasks yet"
        emptyDescription='Click "Add Task" to create your first task.'
      />
    </div>
  );
}
