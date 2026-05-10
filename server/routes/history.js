const express = require('express');
const History = require('../models/History');
const protect = require('../middleware/auth');

const router = express.Router();

router.use(protect);

// ── GET /api/history ──────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const history = await History.find().sort({ createdAt: -1 }).limit(100);
    const normalized = history.map((h) => ({
      id: h._id,
      action: h.action,
      entityType: h.entityType,
      entityName: h.entityName,
      user: h.user,
      timestamp: h.createdAt,
    }));
    res.json(normalized);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
