const express = require('express');
const mongoose = require('mongoose');
const Property = require('../models/Property');

const router = express.Router();

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function num(v) {
  return v !== undefined && v !== '' && !isNaN(v) ? Number(v) : null;
}

// GET /api/properties?purpose=&search=&location=&type=&furnishing=&bedrooms=&bathrooms=
//                    &minPrice=&maxPrice=&sort=&featured=&page=&limit=
router.get('/', async (req, res) => {
  const { search, location, type, purpose, furnishing, sort, featured } = req.query;

  const filter = { published: true }; // visitors only ever see published properties

  if (search) {
    const regex = new RegExp(escapeRegex(String(search)), 'i');
    filter.$or = [{ title: regex }, { location: regex }, { description: regex }];
  }
  if (location) filter.location = new RegExp(escapeRegex(String(location)), 'i');
  if (type) filter.propertyType = String(type);
  if (purpose) filter.purpose = String(purpose);
  if (furnishing) filter.furnishing = String(furnishing);
  if (featured === 'true') filter.featured = true;

  const beds = num(req.query.bedrooms);
  if (beds !== null) filter.bedrooms = { $gte: beds };
  const baths = num(req.query.bathrooms);
  if (baths !== null) filter.bathrooms = { $gte: baths };

  const price = {};
  const min = num(req.query.minPrice);
  const max = num(req.query.maxPrice);
  if (min !== null) price.$gte = min;
  if (max !== null) price.$lte = max;
  if (Object.keys(price).length) filter.price = price;

  const sorts = {
    newest: { createdAt: -1 },
    'price-asc': { price: 1 },
    'price-desc': { price: -1 }
  };

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 100);

  const total = await Property.countDocuments(filter);
  const properties = await Property.find(filter)
    .sort(sorts[sort] || sorts.newest)
    .skip((page - 1) * limit)
    .limit(limit);

  res.set('X-Total-Count', String(total));
  res.json(properties);
});

// GET /api/properties/:id/similar
router.get('/:id/similar', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid property id' });
  }
  const property = await Property.findOne({ _id: req.params.id, published: true });
  if (!property) return res.status(404).json({ error: 'Property not found' });

  const similar = await Property.find({
    published: true,
    _id: { $ne: property._id },
    purpose: property.purpose,
    propertyType: property.propertyType
  })
    .sort({ createdAt: -1 })
    .limit(3);

  res.json(similar);
});

// GET /api/properties/:id
router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid property id' });
  }
  const property = await Property.findOne({ _id: req.params.id, published: true });
  if (!property) return res.status(404).json({ error: 'Property not found' });
  res.json(property);
});

module.exports = router;