const express = require('express');
const mongoose = require('mongoose');
const Property = require('../models/Property');
const requireAdmin = require('../middleware/auth');
const upload = require('../middleware/upload');
const { cloudinary, uploadBuffer } = require('../config/cloudinary');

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

router.param('imageId', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid image id' });
  }
  next();
});

// Only these fields can be set from the outside
const FIELDS = [
  'title', 'description', 'price', 'purpose', 'location', 'propertyType', 'furnishing',
  'bedrooms', 'bathrooms', 'area', 'floor', 'parking', 'facing', 'propertyAge',
  'maintenance', 'deposit', 'reraId', 'floorPlanUrl', 'videoUrl',
  'highlights', 'nearby', 'amenities', 'featured', 'availability'
];

const MAX_IMAGES = 25;
const IMAGE_CATEGORIES = ['exterior', 'living', 'dining', 'kitchen', 'bedroom', 'bathroom', 'balcony', 'amenity', 'floorplan', 'other'];

function shouldDeleteFromCloudinary(publicId) {
  return Boolean(publicId && publicId !== 'demo-seed' && !publicId.startsWith('local:'));
}

function pickFields(body) {
  const data = {};
  for (const field of FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  if (typeof data.amenities === 'string') {
    data.amenities = data.amenities.split(',').map((s) => s.trim()).filter(Boolean);
  }
  if (typeof data.highlights === 'string') {
    data.highlights = data.highlights
      .split(/\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (typeof data.nearby === 'string') {
    data.nearby = data.nearby
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [label, ...rest] = line.split('|');
        return { label: label.trim(), distance: rest.join('|').trim() };
      })
      .filter((item) => item.label);
  }
  return data;
}

function handleError(err, res) {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  throw err;
}

// Turns upload problems (wrong type, too big) into clear 400 errors
function uploadImages(req, res, next) {
  upload.array('images', 15)(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    next();
  });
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

// POST /api/admin/properties/:id/images   (form field name: images, optional captions/categories JSON)
router.post('/:id/images', uploadImages, async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'Choose at least one image (field name: images)' });
  }

  const property = await Property.findById(req.params.id);
  if (!property) return res.status(404).json({ error: 'Property not found' });

  if (property.images.length + req.files.length > MAX_IMAGES) {
    return res.status(400).json({ error: `A property can have at most ${MAX_IMAGES} images` });
  }

  let meta = [];
  if (req.body.meta) {
    try {
      const parsed = JSON.parse(req.body.meta);
      if (Array.isArray(parsed)) meta = parsed;
    } catch {
      meta = [];
    }
  }

  const results = await Promise.all(req.files.map((file) => uploadBuffer(file.buffer)));
  results.forEach((r, idx) => {
    const m = meta[idx] || {};
    const category = IMAGE_CATEGORIES.includes(m.category) ? m.category : 'other';
    property.images.push({
      url: r.secure_url,
      publicId: r.public_id,
      caption: String(m.caption || '').trim().slice(0, 120),
      category
    });
  });
  await property.save();

  res.json(property);
});

// PATCH /api/admin/properties/:id/images/reorder   body: { order: [imageId, ...] }
router.patch('/:id/images/reorder', async (req, res) => {
  const { order } = req.body;
  if (!Array.isArray(order) || !order.length) {
    return res.status(400).json({ error: 'Order array is required' });
  }
  const property = await Property.findById(req.params.id);
  if (!property) return res.status(404).json({ error: 'Property not found' });

  const byId = new Map(property.images.map((img) => [String(img._id), img]));
  const reordered = [];
  const used = new Set();

  for (const rawId of order) {
    const id = String(rawId);
    if (byId.has(id) && !used.has(id)) {
      reordered.push(byId.get(id));
      used.add(id);
    }
  }
  for (const img of property.images) {
    if (!used.has(String(img._id))) reordered.push(img);
  }

  property.images = reordered;
  await property.save();
  res.json(property);
});

// PATCH /api/admin/properties/:id/images/:imageId   body: { caption, category }
router.patch('/:id/images/:imageId', async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) return res.status(404).json({ error: 'Property not found' });

  const image = property.images.id(req.params.imageId);
  if (!image) return res.status(404).json({ error: 'Image not found' });

  if (req.body.caption !== undefined) {
    image.caption = String(req.body.caption).trim().slice(0, 120);
  }
  if (req.body.category !== undefined && IMAGE_CATEGORIES.includes(req.body.category)) {
    image.category = req.body.category;
  }

  await property.save();
  res.json(property);
});

// DELETE /api/admin/properties/:id/images/:imageId
router.delete('/:id/images/:imageId', async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) return res.status(404).json({ error: 'Property not found' });

  const image = property.images.id(req.params.imageId);
  if (!image) return res.status(404).json({ error: 'Image not found' });

  if (shouldDeleteFromCloudinary(image.publicId)) {
    try {
      await cloudinary.uploader.destroy(image.publicId);
    } catch (err) {
      console.error('Cloudinary delete failed:', err.message);
    }
  }

  image.deleteOne();
  await property.save();
  res.json(property);
});

// DELETE /api/admin/properties/:id
router.delete('/:id', async (req, res) => {
  const property = await Property.findByIdAndDelete(req.params.id);
  if (!property) return res.status(404).json({ error: 'Property not found' });

  // Remove the property's pictures from Cloudinary as well
  for (const image of property.images) {
    if (!shouldDeleteFromCloudinary(image.publicId)) continue;
    try {
      await cloudinary.uploader.destroy(image.publicId);
    } catch (err) {
      console.error('Cloudinary delete failed:', err.message);
    }
  }

  res.json({ message: 'Property deleted' });
});

module.exports = router;