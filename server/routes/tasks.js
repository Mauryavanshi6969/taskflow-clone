const express = require('express');
const Task = require('../models/Task');
const History = require('../models/History');
const protect = require('../middleware/auth');

const router = express.Router();

// All task routes are protected
router.use(protect);

// ── GET /api/tasks ────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    const normalized = tasks.map((t) => ({
      id: t._id,
      projectId: t.projectId,
      title: t.title,
      description: t.description,
      status: t.status,
      priority: t.priority,
      assignee: t.assignee,
      createdBy: t.createdBy,
      createdAt: t.createdAt,
    }));
    res.json(normalized);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/tasks ───────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { projectId, title, description, priority, assignee } = req.body;
    if (!projectId || !title) {
      return res.status(400).json({ message: 'projectId and title are required' });
    }

    const task = await Task.create({
      projectId,
      title,
      description: description || '',
      priority: priority || 'Medium',
      assignee: assignee || '',
      createdBy: req.user._id,
    });

    await History.create({
      action: 'Created',
      entityType: 'Task',
      entityName: title,
      user: req.user.name,
    });

    res.status(201).json({
      id: task._id,
      projectId: task.projectId,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      assignee: task.assignee,
      createdBy: task.createdBy,
      createdAt: task.createdAt,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── PATCH /api/tasks/:id/status ───────────────────────────────────────────────
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ message: 'status is required' });

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });

    res.json({
      id: task._id,
      projectId: task.projectId,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      assignee: task.assignee,
      createdBy: task.createdBy,
      createdAt: task.createdAt,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── DELETE /api/tasks/:id ─────────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    await task.deleteOne();

    await History.create({
      action: 'Deleted',
      entityType: 'Task',
      entityName: task.title,
      user: req.user.name,
    });

    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
