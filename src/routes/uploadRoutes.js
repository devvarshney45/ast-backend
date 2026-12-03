const express = require('express');
const { requireAdmin } = require('../middleware/adminAuth');
const { uploadImage } = require('../middleware/upload');
const { uploadBufferToCloudinary } = require('../config/cloudinary');

const router = express.Router();

/**
 * POST /api/upload — standalone image upload endpoint.
 * Accepts multipart/form-data with field name `image`, uploads to Cloudinary,
 * and returns { url, publicId }.
 */
router.post('/', requireAdmin, uploadImage.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please attach an image file.' });
    }
    const folder = req.body.folder || 'astromadhu/uploads';
    const result = await uploadBufferToCloudinary(req.file.buffer, folder);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

