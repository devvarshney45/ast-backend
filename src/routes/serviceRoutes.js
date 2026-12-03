const express = require('express');
const Service = require('../models/Service');
const { requireAdmin } = require('../middleware/adminAuth');

const router = express.Router();

// GET /api/services — list active services sorted by sortOrder
router.get('/', async (req, res, next) => {
  try {
    const filter = req.query.includeInactive === 'true' ? {} : { isActive: true };
    const services = await Service.find(filter).sort({ sortOrder: 1, createdAt: 1 }).lean();
    res.json({ success: true, count: services.length, data: services });
  } catch (err) {
    next(err);
  }
});

// POST /api/services — add a new service
router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const { title, desc, price, originalPrice, category, iconName, sortOrder } = req.body;
    if (!title || !desc || !price) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, and price are required.',
      });
    }

    const service = await Service.create({
      title: title.trim(),
      desc: desc.trim(),
      price: price.trim(),
      originalPrice: (originalPrice || '').trim(),
      category: category || 'Astrology',
      iconName: iconName || 'Sparkles',
      sortOrder: Number(sortOrder) || 0,
    });

    res.status(201).json({ success: true, data: service });
  } catch (err) {
    next(err);
  }
});

// PUT /api/services/:id — update service or price
router.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    res.json({ success: true, data: service });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/services/:id — delete a service
router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    res.json({ success: true, message: 'Service deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

