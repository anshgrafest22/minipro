// backend/models/Saree.js
const mongoose = require('mongoose');

const sareeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },

    images: {
      front: { type: String, required: true },
      back: { type: String, required: true },
      side: { type: String, required: true }, // ✅ new image
    },

    price: { type: Number, required: true },
originalPrice: {
      type: Number,
      default: 0 // Default value set to 0
    },
    designDetails: { type: String, required: true },

    materialComposition: { type: String, required: true },

    length: { type: String, required: true },

    countryOfOrigin: { type: String, default: 'India' },

    description: { type: String, required: true },

    inStock: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Saree', sareeSchema);
