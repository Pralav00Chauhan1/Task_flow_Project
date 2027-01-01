import { useTasks } from '../context/TaskContext';
import TaskRow from './TaskRow';

export default function TaskList({
  tasks,
  compact = false,
  emptyTitle = 'No tasks found',
  emptyDescription = '',
}) {
  const {
    toggleTaskComplete,
    updateTaskStatus,
    openEditModal,
    deleteTask,
    setViewingTask,
  } = useTasks();

  if (tasks.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200/80 p-12 text-center shadow-sm">
        <p className="text-sm font-medium text-slate-900">{emptyTitle}</p>
        {emptyDescription && (
          <p className="mt-1 text-xs text-slate-500">{emptyDescription}</p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {tasks.map((task) => (
        <TaskRow
          key={task._id}
          task={task}
          compact={compact}
          onToggleComplete={toggleTaskComplete}
          onStatusChange={updateTaskStatus}
          onEdit={openEditModal}
          onDelete={deleteTask}
          onView={setViewingTask}
        />
      ))}
    </div>
  );
}
