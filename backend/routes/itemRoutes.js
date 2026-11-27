const express = require('express');
const fs = require('fs');
const path = require('path');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/items/stats
router.get('/stats', async (req, res, next) => {
  try {
    const [totalLost, totalFound, resolvedItems, activeReports] = await Promise.all([
      Item.countDocuments({ type: 'Lost' }),
      Item.countDocuments({ type: 'Found' }),
      Item.countDocuments({ status: 'Resolved' }),
      Item.countDocuments({ status: 'Active' }),
    ]);

    res.json({
      totalLost,
      totalFound,
      resolvedItems,
      activeReports,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/items/my-reports
router.get('/my-reports', protect, async (req, res, next) => {
  try {
    const items = await Item.find({ reportedBy: req.user.id })
      .populate('reportedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ items });
  } catch (error) {
    next(error);
  }
});

// GET /api/items
router.get('/', async (req, res, next) => {
  try {
    const { search, type, category, location, status } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    if (location && location.trim()) {
      filter.location = new RegExp(escapeRegex(location.trim()), 'i');
    }

    if (type && type !== 'All') {
      filter.type = type;
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (status && status !== 'All') {
      filter.status = status;
    }

    const items = await Item.find(filter)
      .populate('reportedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ items });
  } catch (error) {
    next(error);
  }
});

// POST /api/items
router.post('/', protect, upload.single('image'), async (req, res, next) => {
  try {
    const { title, description, category, type, location, date } = req.body;

    if (!title || !description || !category || !type || !location || !date) {
      return res.status(400).json({ message: 'All required fields must be provided' });
    }

    const imagePath = req.file ? `/uploads/${req.file.filename}` : '';

    const item = await Item.create({
      title,
      description,
      category,
      type,
      location,
      date,
      image: imagePath,
      reportedBy: req.user.id,
    });

    const populatedItem = await item.populate('reportedBy', 'name email');

    res.status(201).json({ item: populatedItem });
  } catch (error) {
    next(error);
  }
});

// PUT /api/items/:id
router.put('/:id', protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.reportedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this item' });
    }

    const allowedFields = ['title', 'description', 'category', 'type', 'location', 'date', 'status'];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        item[field] = req.body[field];
      }
    }

    await item.save();
    const populatedItem = await item.populate('reportedBy', 'name email');

    res.json({ item: populatedItem });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/items/:id
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.reportedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this item' });
    }

    if (item.image) {
      const filePath = path.join(__dirname, '..', item.image);
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, () => {});
      }
    }

    await Claim.deleteMany({ itemId: item._id });
    await item.deleteOne();

    res.json({ message: 'Item and associated claims deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
