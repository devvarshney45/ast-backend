const mongoose = require('mongoose');

/**
 * Service Schema — stores consultation services & pricing in the `services` collection.
 * Allows Admin to add new services and update prices dynamically.
 */
const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Service title is required'],
      trim: true,
    },
    desc: {
      type: String,
      required: [true, 'Service description is required'],
      trim: true,
    },
    price: {
      type: String,
      required: [true, 'Service price is required (e.g. ₹2,100)'],
      trim: true,
    },
    originalPrice: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      default: 'Astrology',
      trim: true,
    },
    iconName: {
      type: String,
      default: 'Sparkles',
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Service', serviceSchema);

