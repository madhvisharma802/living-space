const express = require('express');
const mongoose = require('mongoose');
const Enquiry = require('../models/Enquiry');
const Property = require('../models/Property');
const requireAdmin = require('../middleware/auth');

const router = express.Router();

router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid enquiry id' });
  next();
});

// POST /api/enquiries  (public: visitors send enquiries, viewing requests, or sell requests)
router.post('/', async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim();
  const phone = String(req.body.phone || '').trim();
  const message = String(req.body.message || '').trim();
  const allowedKinds = ['enquiry', 'viewing', 'sell'];
  const kind = allowedKinds.includes(req.body.kind) ? req.body.kind : 'enquiry';
  const preferredDate = String(req.body.preferredDate || '').trim().slice(0, 60);
  const preferredTime = String(req.body.preferredTime || '').trim().slice(0, 40);

  if (!name || name.length > 100) return res.status(400).json({ error: 'Please enter your name' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Please enter a valid email address' });
  if (phone.length > 30) return res.status(400).json({ error: 'Phone number is too long' });
  if (!message || message.length > 2000) return res.status(400).json({ error: 'Please enter a message (up to 2000 characters)' });

  let property = null;
  if (req.body.property) {
    if (!mongoose.isValidObjectId(req.body.property)) return res.status(400).json({ error: 'Invalid property' });
    const exists = await Property.exists({ _id: req.body.property, published: true });
    if (!exists) return res.status(400).json({ error: 'That property is no longer available' });
    property = req.body.property;
  }

  await Enquiry.create({ name, email, phone, message, kind, preferredDate, preferredTime, property });
  res.status(201).json({ message: kind === 'viewing' ? 'Viewing request received' : 'Enquiry received' });
});

// Everything below is admin only
router.get('/', requireAdmin, async (req, res) => {
  const enquiries = await Enquiry.find().sort({ createdAt: -1 }).populate('property', 'title location');
  res.json(enquiries);
});

router.patch('/:id', requireAdmin, async (req, res) => {
  if (!['new', 'contacted', 'closed'].includes(req.body.status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!enquiry) return res.status(404).json({ error: 'Enquiry not found' });
  res.json(enquiry);
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
  if (!enquiry) return res.status(404).json({ error: 'Enquiry not found' });
  res.json({ message: 'Enquiry deleted' });
});

module.exports = router;