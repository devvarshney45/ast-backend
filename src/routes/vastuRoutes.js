const express = require('express');
const VastuContent = require('../models/VastuContent');
const { requireAdmin } = require('../middleware/adminAuth');

const router = express.Router();

// GET /api/vastu — returns the main Vastu page configuration
router.get('/', async (_req, res, next) => {
  try {
    let doc = await VastuContent.findOne({ key: 'main' }).lean();
    if (!doc) {
      doc = await VastuContent.create({ key: 'main' });
    }
    res.json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
});

// PUT /api/vastu — update any section of the Vastu page from Admin
router.put('/', requireAdmin, async (req, res, next) => {
  try {
    const updated = await VastuContent.findOneAndUpdate(
      { key: 'main' },
      { $set: req.body },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

