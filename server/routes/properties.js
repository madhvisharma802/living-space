const express = require('express');
const mongoose = require('mongoose');
const Property = require('../models/Property');

const router = express.Router();

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/properties?search=&location=&type=&minPrice=&maxPrice=&sort=&featured=&limit=
router.get('/', async (req, res) => {
  const { search, location, type, minPrice, maxPrice, sort, featured, limit } = req.query;

  const filter = { published: true }; // visitors only ever see published properties

  if (search) {
    const regex = new RegExp(escapeRegex(String(search)), 'i');
    filter.$or = [{ title: regex }, { location: regex }, { description: regex }];
  }
  if (location) filter.location = new RegExp(escapeRegex(String(location)), 'i');
  if (type) filter.propertyType = String(type);
  if (featured === 'true') filter.featured = true;

  const price = {};
  if (minPrice !== undefined && minPrice !== '' && !isNaN(minPrice)) price.$gte = Number(minPrice);
  if (maxPrice !== undefined && maxPrice !== '' && !isNaN(maxPrice)) price.$lte = Number(maxPrice);
  if (Object.keys(price).length) filter.price = price;

  const sorts = {
    newest: { createdAt: -1 },
    'price-asc': { price: 1 },
    'price-desc': { price: -1 }
  };
  const max = Math.min(parseInt(limit, 10) || 50, 100);

  const properties = await Property.find(filter)
    .sort(sorts[sort] || sorts.newest)
    .limit(max);

  res.json(properties);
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