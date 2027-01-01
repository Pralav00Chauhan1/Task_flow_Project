import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { isTaskOverdue, toDateInputValue } from '../utils/taskStyles';

const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const { isAuthenticated } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [readNotifIds, setReadNotifIds] = useState(() => new Set());
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [defaultModalStatus, setDefaultModalStatus] = useState('Pending');
  const [editingTask, setEditingTask] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);

  const fetchTasks = useCallback(async () => {
    if (!isAuthenticated) {
      setTasks([]);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/tasks');
      setTasks(data.tasks || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const addTask = async (taskInput) => {
    const payload = {
      title: taskInput.title.trim(),
      description: taskInput.description?.trim() || '',
      priority: taskInput.priority || 'Medium',
      status: taskInput.status || 'Pending',
      category: taskInput.category || 'Product',
      dueDate: taskInput.dueDate || null,
    };

    const { data } = await api.post('/tasks', payload);
    setTasks((prev) => [data.task, ...prev]);
    return data.task;
  };

  const updateTask = async (taskId, updates) => {
    const { data } = await api.put(`/tasks/${taskId}`, updates);
    setTasks((prev) =>
      prev.map((task) => (task._id === taskId ? data.task : task))
    );
    if (viewingTask?._id === taskId) {
      setViewingTask(data.task);
    }
    return data.task;
  };

  const updateTaskStatus = async (taskId, nextStatus) => {
    const previousTasks = tasks;
    setTasks((prev) =>
      prev.map((task) =>
        task._id === taskId ? { ...task, status: nextStatus } : task
      )
    );

    try {
      const { data } = await api.put(`/tasks/${taskId}`, { status: nextStatus });
      setTasks((prev) =>
        prev.map((task) => (task._id === taskId ? data.task : task))
      );
      if (viewingTask?._id === taskId) {
        setViewingTask(data.task);
      }
      return data.task;
    } catch (err) {
      setTasks(previousTasks);
      setError(err.response?.data?.message || 'Failed to update task status');
      throw err;
    }
  };

  const toggleTaskComplete = async (task) => {
    const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    return updateTask(task._id, { status: nextStatus });
  };

  const deleteTask = async (taskId) => {
    await api.delete(`/tasks/${taskId}`);
    setTasks((prev) => prev.filter((task) => task._id !== taskId));
    if (viewingTask?._id === taskId) {
      setViewingTask(null);
    }
  };

  const openCreateModal = (initialStatus = 'Pending') => {
    setEditingTask(null);
    setDefaultModalStatus(
      typeof initialStatus === 'string' ? initialStatus : 'Pending'
    );
    setIsAddModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setIsAddModalOpen(true);
  };

  const closeTaskModal = () => {
    setIsAddModalOpen(false);
    setEditingTask(null);
  };

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'Completed').length;
    const pending = tasks.filter((t) => t.status === 'Pending').length;
    const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
    const overdue = tasks.filter((t) => isTaskOverdue(t)).length;

    return { total, completed, pending, inProgress, overdue };
  }, [tasks]);

  // Derive notifications dynamically from live tasks
  const notifications = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const items = [];

    tasks
      .filter((t) => t.status !== 'Completed' && toDateInputValue(t.dueDate) === todayStr)
      .slice(0, 3)
      .forEach((t) => {
        items.push({
          id: `due-${t._id}`,
          title: 'Due today',
          message: t.title,
          time: 'Today',
          unread: !readNotifIds.has(`due-${t._id}`),
        });
      });

    tasks
      .filter((t) => t.status === 'Completed')
      .slice(0, 2)
      .forEach((t) => {
        items.push({
          id: `done-${t._id}`,
          title: 'Completed',
          message: t.title,
          time: 'Done',
          unread: !readNotifIds.has(`done-${t._id}`),
        });
      });

    return items;
  }, [tasks, readNotifIds]);

  const markAllNotificationsRead = () => {
    setReadNotifIds(new Set(notifications.map((n) => n.id)));
  };

  const value = {
    tasks,
    stats,
    loading,
    error,
    fetchTasks,
    searchQuery,
    setSearchQuery,
    notifications,
    markAllNotificationsRead,
    isAddModalOpen,
    setIsAddModalOpen,
    defaultModalStatus,
    editingTask,
    viewingTask,
    setViewingTask,
    openCreateModal,
    openEditModal,
    closeTaskModal,
    addTask,
    updateTask,
    updateTaskStatus,
    toggleTaskComplete,
    deleteTask,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}
