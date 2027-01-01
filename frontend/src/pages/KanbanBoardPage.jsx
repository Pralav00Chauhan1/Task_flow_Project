import { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import { AlertCircle, Loader2, Plus } from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import KanbanColumn from '../components/KanbanColumn';
import KanbanCard from '../components/KanbanCard';

const COLUMNS = [
  {
    id: 'Pending',
    title: 'Pending',
    dotClass: 'bg-amber-500',
    badgeClass: 'bg-amber-100/80 text-amber-800',
  },
  {
    id: 'In Progress',
    title: 'In Progress',
    dotClass: 'bg-indigo-600',
    badgeClass: 'bg-indigo-100/80 text-indigo-800',
  },
  {
    id: 'Completed',
    title: 'Completed',
    dotClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-100/80 text-emerald-800',
  },
];

export default function KanbanBoardPage() {
  const {
    tasks,
    loading,
    error,
    searchQuery,
    updateTaskStatus,
    openCreateModal,
    openEditModal,
    deleteTask,
    setViewingTask,
  } = useTasks();

  const [activeTaskId, setActiveTaskId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor)
  );

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tasks;
    return tasks.filter((t) =>
      `${t.title} ${t.category || ''}`.toLowerCase().includes(q)
    );
  }, [tasks, searchQuery]);

  const tasksByStatus = useMemo(() => {
    const grouped = {
      Pending: [],
      'In Progress': [],
      Completed: [],
    };
    filteredTasks.forEach((task) => {
      if (grouped[task.status]) {
        grouped[task.status].push(task);
      } else {
        grouped.Pending.push(task);
      }
    });
    return grouped;
  }, [filteredTasks]);

  const activeTask = useMemo(
    () => tasks.find((t) => t._id === activeTaskId) || null,
    [tasks, activeTaskId]
  );

  const handleDragStart = (event) => {
    setActiveTaskId(event.active.id);
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveTaskId(null);

    if (!over) return;

    const targetStatus = over.id;
    const draggedTask = tasks.find((t) => t._id === active.id);

    if (
      !draggedTask ||
      !COLUMNS.some((col) => col.id === targetStatus) ||
      draggedTask.status === targetStatus
    ) {
      return;
    }

    try {
      await updateTaskStatus(draggedTask._id, targetStatus);
    } catch {
      // Error state and rollback are handled in TaskContext
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Kanban Board
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Drag and drop tasks across columns to update their status in real time.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreateModal('Pending')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Task
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-center gap-2.5 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200/80 p-16 flex flex-col items-center justify-center gap-3 shadow-sm">
          <Loader2 className="h-7 w-7 text-indigo-600 animate-spin" />
          <p className="text-sm text-slate-500">Loading Kanban board...</p>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
            {COLUMNS.map((col) => (
              <KanbanColumn
                key={col.id}
                id={col.id}
                title={col.title}
                dotClass={col.dotClass}
                badgeClass={col.badgeClass}
                tasks={tasksByStatus[col.id]}
                onAddTask={openCreateModal}
                onEdit={openEditModal}
                onDelete={deleteTask}
                onView={setViewingTask}
              />
            ))}
          </div>

          <DragOverlay>
            {activeTask ? <KanbanCard task={activeTask} isOverlay /> : null}
          </DragOverlay>
        </DndContext>
      )}
    </div>
  );
}
