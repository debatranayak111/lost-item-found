const express = require('express');
const Claim = require('../models/Claim');
const Item = require('../models/Item');
const { protect } = require('../middleware/auth');

const router = express.Router();

// POST /api/claims
router.post('/', protect, async (req, res, next) => {
  try {
    const { itemId, message } = req.body;

    if (!itemId || !message || !message.trim()) {
      return res.status(400).json({ message: 'Item ID and claim message are required' });
    }

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.type !== 'Found') {
      return res.status(400).json({ message: 'Claims can only be submitted for Found items' });
    }

    if (item.status !== 'Active') {
      return res.status(400).json({ message: 'This item has already been resolved' });
    }

    if (item.reportedBy.toString() === req.user.id) {
      return res.status(400).json({ message: 'You cannot claim an item you reported' });
    }

    const existingPending = await Claim.findOne({
      itemId,
      claimantId: req.user.id,
      status: 'Pending',
    });

    if (existingPending) {
      return res.status(400).json({ message: 'You already have a pending claim for this item' });
    }

    const claim = await Claim.create({
      itemId,
      claimantId: req.user.id,
      message: message.trim(),
    });

    const populatedClaim = await Claim.findById(claim._id)
      .populate('itemId')
      .populate('claimantId', 'name email');

    res.status(201).json({ claim: populatedClaim });
  } catch (error) {
    next(error);
  }
});

// GET /api/claims/my-claims
router.get('/my-claims', protect, async (req, res, next) => {
  try {
    const claims = await Claim.find({ claimantId: req.user.id })
      .populate({
        path: 'itemId',
        populate: { path: 'reportedBy', select: 'name email' },
      })
      .sort({ createdAt: -1 });

    res.json({ claims });
  } catch (error) {
    next(error);
  }
});

// GET /api/claims/item/:itemId
router.get('/item/:itemId', protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.reportedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to view claims for this item' });
    }

    const claims = await Claim.find({ itemId: item._id })
      .populate('claimantId', 'name email')
      .sort({ createdAt: -1 });

    res.json({ claims });
  } catch (error) {
    next(error);
  }
});

// PUT /api/claims/:id
router.put('/:id', protect, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be either Approved or Rejected' });
    }

    const claim = await Claim.findById(req.params.id);
    if (!claim) {
      return res.status(404).json({ message: 'Claim not found' });
    }

    const item = await Item.findById(claim.itemId);
    if (!item) {
      return res.status(404).json({ message: 'Associated item not found' });
    }

    if (item.reportedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this claim' });
    }

    claim.status = status;
    await claim.save();

    if (status === 'Approved') {
      item.status = 'Resolved';
      await item.save();

      await Claim.updateMany(
        {
          itemId: item._id,
          _id: { $ne: claim._id },
          status: 'Pending',
        },
        { status: 'Rejected' }
      );
    }

    const populatedClaim = await Claim.findById(claim._id)
      .populate('claimantId', 'name email')
      .populate('itemId');

    res.json({ claim: populatedClaim });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
