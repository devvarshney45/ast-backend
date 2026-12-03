const express = require('express');
const Blog = require('../models/Blog');
const { requireAdmin } = require('../middleware/adminAuth');
const { uploadImage } = require('../middleware/upload');
const { uploadBufferToCloudinary } = require('../config/cloudinary');

const router = express.Router();

function makeSlug(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

// GET /api/blogs — fast lean query with optional ?category= and ?limit=
router.get('/', async (req, res, next) => {
  try {
    const { category, limit, includeUnpublished } = req.query;
    const filter = {};
    if (includeUnpublished !== 'true') {
      filter.published = true;
    }
    if (category && category !== 'All') {
      filter.category = category;
    }

    const query = Blog.find(filter).sort({ createdAt: -1 }).lean();
    if (limit) {
      query.limit(Math.min(Number(limit) || 20, 100));
    }

    const blogs = await query;
    res.json({ success: true, count: blogs.length, data: blogs });
  } catch (err) {
    next(err);
  }
});

// GET /api/blogs/:slug — fetch single blog by slug
router.get('/:slug', async (req, res, next) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug }).lean();
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }
    res.json({ success: true, data: blog });
  } catch (err) {
    next(err);
  }
});

// POST /api/blogs — create blog (supports local image file -> Cloudinary OR imageUrl string)
router.post('/', requireAdmin, uploadImage.single('imageFile'), async (req, res, next) => {
  try {
    const { title, slug, category, date, excerpt, content, imageUrl, published } = req.body;
    if (!title || !excerpt || !content) {
      return res.status(400).json({
        success: false,
        message: 'Title, excerpt, and content are required.',
      });
    }

    let finalImage = (imageUrl || '').trim() || '/images/blog1.jpeg';
    let imagePublicId = '';

    if (req.file) {
      const uploaded = await uploadBufferToCloudinary(req.file.buffer, 'astromadhu/blogs');
      finalImage = uploaded.url;
      imagePublicId = uploaded.publicId;
    }

    const finalSlug = makeSlug(slug || title);
    const existing = await Blog.findOne({ slug: finalSlug }).lean();
    const uniqueSlug = existing ? `${finalSlug}-${Date.now().toString().slice(-4)}` : finalSlug;

    const blog = await Blog.create({
      title: title.trim(),
      slug: uniqueSlug,
      category: category || 'Vedic Astrology',
      date: date || undefined,
      excerpt: excerpt.trim(),
      content: content.trim(),
      image: finalImage,
      imagePublicId,
      published: published === undefined ? true : published === 'true' || published === true,
    });

    res.status(201).json({ success: true, data: blog });
  } catch (err) {
    next(err);
  }
});

// PUT /api/blogs/:id — update blog
router.put('/:id', requireAdmin, uploadImage.single('imageFile'), async (req, res, next) => {
  try {
    const updates = { ...req.body };
    if (updates.imageUrl) {
      updates.image = updates.imageUrl.trim();
      delete updates.imageUrl;
    }
    if (req.file) {
      const uploaded = await uploadBufferToCloudinary(req.file.buffer, 'astromadhu/blogs');
      updates.image = uploaded.url;
      updates.imagePublicId = uploaded.publicId;
    }

    const blog = await Blog.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }
    res.json({ success: true, data: blog });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/blogs/:id — delete blog
router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }
    res.json({ success: true, message: 'Blog deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

