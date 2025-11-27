const mongoose = require('mongoose');

const patternSchema = new mongoose.Schema({
  pattern: { 
    type: String, 
    required: true,
    unique: true 
  },
  patternImage: { 
    type: String, 
    required: true 
  },
  products: [{
    name: { 
      type: String, 
      required: true 
    },
    images: {
      front: { type: String, required: true },
      back: { type: String, required: true }
    },
    price: { 
      type: Number, 
      required: true 
    },
    originalPrice: {
      type: Number,
      default: 0 // Default value set to 0
    },
    designDetails: { 
      type: String, 
      required: true 
    },
    // ✅ new structured product details
    productDetails: {
      materialComposition: { type: String, required: true },
      sleeveType: { type: String, required: true },
      length: { type: String, required: true },
      neckStyle: { type: String, required: true },
      pattern: { type: String, required: true },
      style: { type: String, required: true },
      countryOfOrigin: { type: String, required: true }
    },
    // ✅ new free text description
    description: { 
      type: String, 
      required: true 
    },
    sizes: {
      type: [String],
      default: ['S', 'M', 'L', 'XL']
    },
    inStock: {
      type: Boolean,
      default: true
    },
    // ✅ new category field with enum
    category: {
      type: String,
      enum: ['kurta', 'top', 'couple combo', 'mother daughter combo','family combo'],
      required: true
    }
  }]
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Format pattern name before saving
patternSchema.pre('save', function(next) {
  this.pattern = this.pattern.replace(/ /g, '_');
  next();
});

module.exports = mongoose.model('Pattern', patternSchema);
