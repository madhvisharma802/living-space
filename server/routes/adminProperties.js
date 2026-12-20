const express = require('express');
const mongoose = require('mongoose');
const Property = require('../models/Property');
const requireAdmin = require('../middleware/auth');

const router = express.Router();

// Every route in this file requires a logged-in admin
router.use(requireAdmin);

// Reject malformed ids before they reach the database
router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid property id' });
  }
  next();
});

// Only these fields can be set from the outside
const FIELDS = [
  'title', 'description', 'price', 'location', 'propertyType',
  'bedrooms', 'bathrooms', 'area', 'amenities', 'featured', 'availability'
];

function pickFields(body) {
  const data = {};
  for (const field of FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  if (typeof data.amenities === 'string') {
    data.amenities = data.amenities.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return data;
}

function handleError(err, res) {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  throw err;
}

// GET /api/admin/properties  (all properties, published or not)
router.get('/', async (req, res) => {
  const properties = await Property.find().sort({ createdAt: -1 });
  res.json(properties);
});

// GET /api/admin/properties/:id
router.get('/:id', async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) return res.status(404).json({ error: 'Property not found' });
  res.json(property);
});

// POST /api/admin/properties  (new properties start unpublished)
router.post('/', async (req, res) => {
  try {
    const property = await Property.create(pickFields(req.body));
    res.status(201).json(property);
  } catch (err) {
    handleError(err, res);
  }
});

// PUT /api/admin/properties/:id
router.put('/:id', async (req, res) => {
  try {
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      pickFields(req.body),
      { new: true, runValidators: true }
    );
    if (!property) return res.status(404).json({ error: 'Property not found' });
    res.json(property);
  } catch (err) {
    handleError(err, res);
  }
});

// PATCH /api/admin/properties/:id/publish   body: { "published": true }
router.patch('/:id/publish', async (req, res) => {
  if (typeof req.body.published !== 'boolean') {
    return res.status(400).json({ error: '"published" must be true or false' });
  }
  const property = await Property.findByIdAndUpdate(
    req.params.id,
    { published: req.body.published },
    { new: true }
  );
  if (!property) return res.status(404).json({ error: 'Property not found' });
  res.json(property);
});

// DELETE /api/admin/properties/:id
router.delete('/:id', async (req, res) => {
  const property = await Property.findByIdAndDelete(req.params.id);
  if (!property) return res.status(404).json({ error: 'Property not found' });
  res.json({ message: 'Property deleted' });
});

module.exports = router;