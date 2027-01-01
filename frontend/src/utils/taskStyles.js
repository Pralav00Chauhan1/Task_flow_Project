export const PRIORITY_CONFIG = {
  High: {
    label: 'High',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200/80',
    dotClass: 'bg-rose-500',
  },
  Medium: {
    label: 'Medium',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200/80',
    dotClass: 'bg-amber-500',
  },
  Low: {
    label: 'Low',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    dotClass: 'bg-emerald-500',
  },
};

export const STATUS_CONFIG = {
  Pending: {
    label: 'Pending',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  'In Progress': {
    label: 'In Progress',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  },
  Completed: {
    label: 'Completed',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  },
};

export function toDateInputValue(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
}

export function formatDueDate(value) {
  if (!value) return 'No due date';
  const dateKey = toDateInputValue(value);
  if (!dateKey) return 'No due date';

  const today = new Date().toISOString().split('T')[0];
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = tomorrowDate.toISOString().split('T')[0];

  if (dateKey === today) return 'Today';
  if (dateKey === tomorrow) return 'Tomorrow';

  const parsed = new Date(`${dateKey}T00:00:00`);
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function isTaskOverdue(task) {
  if (!task || task.status === 'Completed' || !task.dueDate) return false;
  const dateKey = toDateInputValue(task.dueDate);
  if (!dateKey) return false;
  const todayKey = new Date().toISOString().split('T')[0];
  return dateKey < todayKey;
}

export function matchesTaskSearch(task, query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return true;
  return `${task.title} ${task.description || ''} ${task.category || ''}`
    .toLowerCase()
    .includes(q);
}
