const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String, default: '' },
  caption: { type: String, trim: true, maxlength: 120, default: '' },
  category: {
    type: String,
    enum: ['exterior', 'living', 'dining', 'kitchen', 'bedroom', 'bathroom', 'balcony', 'amenity', 'floorplan', 'other'],
    default: 'other'
  }
});

const nearbySchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 100 },
    distance: { type: String, trim: true, maxlength: 40, default: '' }
  },
  { _id: false }
);

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 5000, default: '' },
    price: { type: Number, required: true, min: 0 }, // total price, or monthly rent
    purpose: { type: String, enum: ['sale', 'rent'], default: 'sale' },
    location: { type: String, required: true, trim: true, maxlength: 150 },
    propertyType: {
      type: String,
      required: true,
      enum: ['apartment', 'villa', 'independent house', 'plot', 'commercial']
    },
    furnishing: {
      type: String,
      enum: ['unfurnished', 'semi-furnished', 'furnished'],
      default: 'unfurnished'
    },
    bedrooms: { type: Number, min: 0, default: 0 },
    bathrooms: { type: Number, min: 0, default: 0 },
    area: { type: Number, min: 0, default: 0 }, // square feet
    floor: { type: String, trim: true, maxlength: 40, default: '' },
    parking: { type: String, trim: true, maxlength: 80, default: '' },
    facing: { type: String, trim: true, maxlength: 40, default: '' },
    propertyAge: { type: String, trim: true, maxlength: 60, default: '' },
    maintenance: { type: Number, min: 0, default: 0 }, // monthly maintenance in INR
    deposit: { type: Number, min: 0, default: 0 }, // security deposit for rent in INR
    reraId: { type: String, trim: true, maxlength: 80, default: '' },
    floorPlanUrl: { type: String, trim: true, maxlength: 500, default: '' },
    videoUrl: { type: String, trim: true, maxlength: 500, default: '' },
    highlights: [{ type: String, trim: true }],
    nearby: [nearbySchema],
    amenities: [{ type: String, trim: true }],
    images: [imageSchema],
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: false },
    availability: {
      type: String,
      enum: ['available', 'under offer', 'sold', 'rented'],
      default: 'available'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Property', propertySchema);