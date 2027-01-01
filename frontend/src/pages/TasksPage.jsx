import { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpDown,
  ClipboardList,
  FolderOpen,
  LayoutGrid,
  LayoutList,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import { isTaskOverdue, toDateInputValue } from '../utils/taskStyles';
import TaskRow from '../components/TaskRow';
import TaskCard from '../components/TaskCard';
import TaskSkeleton from '../components/TaskSkeleton';

const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'Pending', label: 'Pending' },
  { key: 'In Progress', label: 'In Progress' },
  { key: 'Completed', label: 'Completed' },
];

const PRIORITY_WEIGHT = {
  High: 3,
  Medium: 2,
  Low: 1,
};

const DEFAULT_CATEGORIES = ['Product', 'Engineering', 'Design', 'Marketing', 'Operations'];

export default function TasksPage() {
  const {
    tasks,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    toggleTaskComplete,
    updateTaskStatus,
    openEditModal,
    deleteTask,
    openCreateModal,
    setViewingTask,
  } = useTasks();

  const { user } = useAuth();
  const [viewMode, setViewMode] = useState(
    () => user?.preferences?.defaultView || 'list'
  );
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [overdueOnly, setOverdueOnly] = useState(false);

  const categories = useMemo(() => {
    const set = new Set(DEFAULT_CATEGORIES);
    tasks.forEach((t) => {
      if (t.category) set.add(t.category);
    });
    return [...set];
  }, [tasks]);

  const statusCounts = useMemo(() => {
    return {
      all: tasks.length,
      Pending: tasks.filter((t) => t.status === 'Pending').length,
      'In Progress': tasks.filter((t) => t.status === 'In Progress').length,
      Completed: tasks.filter((t) => t.status === 'Completed').length,
    };
  }, [tasks]);

  const overdueCount = useMemo(
    () => tasks.filter((t) => isTaskOverdue(t)).length,
    [tasks]
  );

  const hasActiveFilters =
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    categoryFilter !== 'all' ||
    overdueOnly ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    setStatusFilter('all');
    setPriorityFilter('all');
    setCategoryFilter('all');
    setOverdueOnly(false);
    setSearchQuery('');
    setSortBy('newest');
  };

  const filteredAndSortedTasks = useMemo(() => {
    const filtered = tasks.filter((task) => {
      const matchesStatus =
        statusFilter === 'all' || task.status === statusFilter;
      const matchesPriority =
        priorityFilter === 'all' || task.priority === priorityFilter;
      const matchesCategory =
        categoryFilter === 'all' || task.category === categoryFilter;
      const matchesOverdue = !overdueOnly || isTaskOverdue(task);
      const matchesSearch = task.title
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase());

      return (
        matchesStatus &&
        matchesPriority &&
        matchesCategory &&
        matchesOverdue &&
        matchesSearch
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }
      if (sortBy === 'dueDate') {
        const dateA = toDateInputValue(a.dueDate) || '9999-12-31';
        const dateB = toDateInputValue(b.dueDate) || '9999-12-31';
        return dateA.localeCompare(dateB);
      }
      if (sortBy === 'priority') {
        return (
          (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0)
        );
      }
      // newest first
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [
    tasks,
    statusFilter,
    priorityFilter,
    categoryFilter,
    overdueOnly,
    searchQuery,
    sortBy,
  ]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            My Tasks
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Organize, filter, and track every task across your workspace.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {overdueCount > 0 && (
            <button
              type="button"
              onClick={() => setOverdueOnly((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                overdueOnly
                  ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                  : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              {overdueCount} Overdue
            </button>
          )}

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            New Task
          </button>
        </div>
      </div>

      {/* Filter & View Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm space-y-4">
        {/* Top row: Status Tabs + List/Grid Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === tab.key
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[11px] ${
                    statusFilter === tab.key
                      ? 'bg-indigo-500 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {statusCounts[tab.key]}
                </span>
              </button>
            ))}
          </div>

          {/* View Mode Switcher */}
          <div className="inline-flex items-center rounded-lg bg-slate-100 p-1 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" />
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grid
            </button>
          </div>
        </div>

        {/* Bottom row: Search, Priority, Category, Sort, Reset */}
        <div className="pt-3 border-t border-slate-100 flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by task title..."
              className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-slate-50/70 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label="Filter by priority"
              className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center gap-1.5 border border-slate-200 rounded-lg bg-white px-2.5 py-2">
              <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort tasks"
                className="text-xs font-medium text-slate-700 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="dueDate">Due date</option>
                <option value="priority">Priority</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-center gap-2.5 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tasks Display */}
      {loading ? (
        <TaskSkeleton viewMode={viewMode} count={6} />
      ) : filteredAndSortedTasks.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredAndSortedTasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onToggleComplete={toggleTaskComplete}
                onStatusChange={updateTaskStatus}
                onEdit={openEditModal}
                onDelete={deleteTask}
                onView={setViewingTask}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredAndSortedTasks.map((task) => (
              <TaskRow
                key={task._id}
                task={task}
                onToggleComplete={toggleTaskComplete}
                onStatusChange={updateTaskStatus}
                onEdit={openEditModal}
                onDelete={deleteTask}
                onView={setViewingTask}
              />
            ))}
          </div>
        )
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-sm">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            {hasActiveFilters ? (
              <FolderOpen className="h-7 w-7" />
            ) : (
              <ClipboardList className="h-7 w-7" />
            )}
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            {hasActiveFilters
              ? 'No matching tasks found'
              : 'Your task list is empty'}
          </h3>
          <p className="mt-1.5 text-sm text-slate-500 max-w-sm mx-auto">
            {hasActiveFilters
              ? 'No tasks match your active search or filter criteria. Try resetting filters to view all tasks.'
              : 'Create your first task to start tracking deadlines, priorities, and progress.'}
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-sm transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Create First Task
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
