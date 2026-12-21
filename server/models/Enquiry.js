const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 150 },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', default: null },
    status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Enquiry', enquirySchema);