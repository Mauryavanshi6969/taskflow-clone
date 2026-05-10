const express = require('express');
const Project = require('../models/Project');
const Task = require('../models/Task');
const History = require('../models/History');
const protect = require('../middleware/auth');

const router = express.Router();

// All project routes are protected
router.use(protect);

// ── GET /api/projects ─────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    // Normalize _id → id for the frontend
    const normalized = projects.map((p) => ({
      id: p._id,
      name: p.name,
      description: p.description,
      createdBy: p.createdBy,
      createdAt: p.createdAt,
    }));
    res.json(normalized);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/projects ────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Project name is required' });

    const project = await Project.create({
      name,
      description: description || '',
      createdBy: req.user._id,
    });

    await History.create({
      action: 'Created',
      entityType: 'Project',
      entityName: name,
      user: req.user.name,
    });

    res.status(201).json({
      id: project._id,
      name: project.name,
      description: project.description,
      createdBy: project.createdBy,
      createdAt: project.createdAt,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── DELETE /api/projects/:id ──────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    // Cascade delete all tasks for this project
    await Task.deleteMany({ projectId: req.params.id });
    await project.deleteOne();

    await History.create({
      action: 'Deleted',
      entityType: 'Project',
      entityName: project.name,
      user: req.user.name,
    });

    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
