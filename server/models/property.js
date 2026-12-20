const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 5000, default: '' },
    price: { type: Number, required: true, min: 0 },
    location: { type: String, required: true, trim: true, maxlength: 150 },
    propertyType: {
      type: String,
      required: true,
      enum: ['apartment', 'villa', 'independent house', 'plot', 'commercial']
    },
    bedrooms: { type: Number, min: 0, default: 0 },
    bathrooms: { type: Number, min: 0, default: 0 },
    area: { type: Number, min: 0, default: 0 }, // square feet
    amenities: [{ type: String, trim: true }],
    images: [{ url: String, publicId: String }], // filled in when we add image upload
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