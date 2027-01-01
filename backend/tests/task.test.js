import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import Task from '../src/models/Task.js';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} from '../src/controllers/taskController.js';

const createMockRes = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(payload) {
    this.body = payload;
    return this;
  },
});

describe('TaskFlow Task CRUD Controllers', () => {
  const originalFind = Task.find;
  const originalFindById = Task.findById;
  const originalCreate = Task.create;

  const userAId = new mongoose.Types.ObjectId();
  const userBId = new mongoose.Types.ObjectId();
  const tasksStore = new Map();

  beforeEach(() => {
    tasksStore.clear();

    Task.create = async (doc) => {
      const id = new mongoose.Types.ObjectId();
      const record = {
        _id: id,
        ...doc,
        createdAt: new Date(),
        updatedAt: new Date(),
        async save() {
          this.updatedAt = new Date();
          tasksStore.set(id.toString(), this);
          return this;
        },
        async deleteOne() {
          tasksStore.delete(id.toString());
        },
      };
      tasksStore.set(id.toString(), record);
      return record;
    };

    Task.find = (query) => ({
      sort() {
        const list = [...tasksStore.values()].filter((item) => {
          if (query.userId && item.userId.toString() !== query.userId.toString()) {
            return false;
          }
          if (query.status && item.status !== query.status) return false;
          if (query.priority && item.priority !== query.priority) return false;
          return true;
        });
        return Promise.resolve(list);
      },
    });

    Task.findById = async (id) => tasksStore.get(id.toString()) || null;
  });

  afterEach(() => {
    Task.find = originalFind;
    Task.findById = originalFindById;
    Task.create = originalCreate;
  });

  it('creates a task associated with the authenticated user and validates input', async () => {
    const req = {
      user: { _id: userAId },
      body: {
        title: 'Launch TaskFlow API',
        description: 'Connect Mongoose models and routes',
        priority: 'High',
        status: 'In Progress',
        category: 'Engineering',
        dueDate: '2027-01-10',
      },
    };
    const res = createMockRes();
    await createTask(req, res, (err) => assert.ifError(err));

    assert.equal(res.statusCode, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.task.title, 'Launch TaskFlow API');
    assert.equal(res.body.task.userId.toString(), userAId.toString());

    // Rejects invalid priority
    const badRes = createMockRes();
    let badErr = null;
    await createTask(
      { user: { _id: userAId }, body: { title: 'Test', priority: 'Urgent' } },
      badRes,
      (err) => {
        badErr = err;
      }
    );
    assert.equal(badRes.statusCode, 400);
    assert.match(badErr.message, /priority/i);
  });

  it('retrieves only the authenticated user tasks', async () => {
    await Task.create({ title: 'User A Task', userId: userAId, priority: 'Low', status: 'Pending' });
    await Task.create({ title: 'User B Task', userId: userBId, priority: 'High', status: 'Pending' });

    const res = createMockRes();
    await getTasks({ user: { _id: userAId }, query: {} }, res, (err) => assert.ifError(err));

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.count, 1);
    assert.equal(res.body.tasks[0].title, 'User A Task');
  });

  it('handles invalid IDs, missing records, and prevents accessing another user task', async () => {
    const taskB = await Task.create({ title: 'Private Task', userId: userBId });

    // Invalid ID -> 400
    const invalidRes = createMockRes();
    let invalidErr = null;
    await getTaskById({ user: { _id: userAId }, params: { id: 'not-an-object-id' } }, invalidRes, (err) => {
      invalidErr = err;
    });
    assert.equal(invalidRes.statusCode, 400);
    assert.match(invalidErr.message, /invalid task id/i);

    // Missing record -> 404
    const missingId = new mongoose.Types.ObjectId().toString();
    const missingRes = createMockRes();
    let missingErr = null;
    await getTaskById({ user: { _id: userAId }, params: { id: missingId } }, missingRes, (err) => {
      missingErr = err;
    });
    assert.equal(missingRes.statusCode, 404);
    assert.match(missingErr.message, /not found/i);

    // Another user's task -> 403
    const forbiddenRes = createMockRes();
    let forbiddenErr = null;
    await getTaskById({ user: { _id: userAId }, params: { id: taskB._id.toString() } }, forbiddenRes, (err) => {
      forbiddenErr = err;
    });
    assert.equal(forbiddenRes.statusCode, 403);
    assert.match(forbiddenErr.message, /not authorized/i);
  });

  it('updates and deletes a task owned by the authenticated user', async () => {
    const task = await Task.create({
      title: 'Draft Specs',
      priority: 'Medium',
      status: 'Pending',
      userId: userAId,
    });

    const updateRes = createMockRes();
    await updateTask(
      {
        user: { _id: userAId },
        params: { id: task._id.toString() },
        body: { title: 'Final Specs', status: 'Completed', priority: 'High' },
      },
      updateRes,
      (err) => assert.ifError(err)
    );
    assert.equal(updateRes.statusCode, 200);
    assert.equal(updateRes.body.task.title, 'Final Specs');
    assert.equal(updateRes.body.task.status, 'Completed');
    assert.equal(updateRes.body.task.priority, 'High');

    const deleteRes = createMockRes();
    await deleteTask(
      { user: { _id: userAId }, params: { id: task._id.toString() } },
      deleteRes,
      (err) => assert.ifError(err)
    );
    assert.equal(deleteRes.statusCode, 200);
    assert.equal(deleteRes.body.success, true);
    assert.equal(tasksStore.size, 0);
  });
});
