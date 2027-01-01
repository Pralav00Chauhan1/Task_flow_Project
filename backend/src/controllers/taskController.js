import mongoose from 'mongoose';
import Task, { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';

const parseDueDate = (value) => {
  if (value === undefined) return { valid: true, date: undefined };
  if (value === null || value === '') return { valid: true, date: null };
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return { valid: false, date: null };
  }
  return { valid: true, date: parsed };
};

/**
 * Validate task ID, verify existence, and enforce ownership for the authenticated user.
 */
const findOwnedTask = async (taskId, userId, res, next, action = 'access') => {
  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    res.status(400);
    next(new Error('Invalid task ID format'));
    return null;
  }

  const task = await Task.findById(taskId);
  if (!task) {
    res.status(404);
    next(new Error('Task not found'));
    return null;
  }

  if (task.userId.toString() !== userId.toString()) {
    res.status(403);
    next(new Error(`Not authorized to ${action} this task`));
    return null;
  }

  return task;
};

/**
 * @desc    Get all tasks for the authenticated user
 * @route   GET /api/tasks
 * @access  Private
 */
export const getTasks = async (req, res, next) => {
  try {
    const query = { userId: req.user._id };

    if (req.query.status && TASK_STATUSES.includes(req.query.status)) {
      query.status = req.query.status;
    }
    if (req.query.priority && TASK_PRIORITIES.includes(req.query.priority)) {
      query.priority = req.query.priority;
    }

    const tasks = await Task.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single task by ID (owned by authenticated user)
 * @route   GET /api/tasks/:id
 * @access  Private
 */
export const getTaskById = async (req, res, next) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user._id, res, next, 'access');
    if (!task) return;

    res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new task for the authenticated user
 * @route   POST /api/tasks
 * @access  Private
 */
export const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, status, category, dueDate } = req.body;

    if (!title || !title.trim()) {
      res.status(400);
      return next(new Error('Task title is required'));
    }

    if (priority !== undefined && !TASK_PRIORITIES.includes(priority)) {
      res.status(400);
      return next(new Error('Priority must be Low, Medium, or High'));
    }

    if (status !== undefined && !TASK_STATUSES.includes(status)) {
      res.status(400);
      return next(new Error('Status must be Pending, In Progress, or Completed'));
    }

    const parsedDate = parseDueDate(dueDate);
    if (!parsedDate.valid) {
      res.status(400);
      return next(new Error('Invalid due date format'));
    }

    const task = await Task.create({
      title: title.trim(),
      description: description?.trim() || '',
      priority: priority || 'Medium',
      status: status || 'Pending',
      category: category?.trim() || 'Product',
      dueDate: parsedDate.date ?? null,
      userId: req.user._id,
    });

    res.status(201).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a task owned by the authenticated user
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
export const updateTask = async (req, res, next) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user._id, res, next, 'update');
    if (!task) return;

    const { title, description, priority, status, category, dueDate } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        res.status(400);
        return next(new Error('Task title cannot be empty'));
      }
      task.title = title.trim();
    }

    if (description !== undefined) {
      task.description = description.trim();
    }

    if (priority !== undefined) {
      if (!TASK_PRIORITIES.includes(priority)) {
        res.status(400);
        return next(new Error('Priority must be Low, Medium, or High'));
      }
      task.priority = priority;
    }

    if (status !== undefined) {
      if (!TASK_STATUSES.includes(status)) {
        res.status(400);
        return next(new Error('Status must be Pending, In Progress, or Completed'));
      }
      task.status = status;
    }

    if (category !== undefined) {
      task.category = category.trim() || 'Product';
    }

    if (dueDate !== undefined) {
      const parsedDate = parseDueDate(dueDate);
      if (!parsedDate.valid) {
        res.status(400);
        return next(new Error('Invalid due date format'));
      }
      task.dueDate = parsedDate.date;
    }

    const updatedTask = await task.save();

    res.status(200).json({
      success: true,
      task: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a task owned by the authenticated user
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
export const deleteTask = async (req, res, next) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user._id, res, next, 'delete');
    if (!task) return;

    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      id: task._id,
    });
  } catch (error) {
    next(error);
  }
};
