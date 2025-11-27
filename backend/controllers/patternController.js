
const Pattern = require('../models/Pattern');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Get all patterns
exports.getAllPatterns = async (req, res) => {
  try {
    const patterns = await Pattern.find({}).sort({ pattern: 1 });
    res.json(patterns);
  } catch (error) {
    console.error('Error fetching patterns:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching patterns',
      error: error.message 
    });
  }
};
// Delete product from pattern
exports.deleteProductFromPattern = async (req, res) => {
  try {
    const { patternId, productId } = req.params;
    const pattern = await Pattern.findById(patternId);
    if (!pattern) {
      return res.status(404).json({ success: false, message: 'Pattern not found' });
    }
    const initialLength = pattern.products.length;
    pattern.products = pattern.products.filter(p => p._id.toString() !== productId);
    if (pattern.products.length === initialLength) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    await pattern.save();
    res.json({ success: true, message: 'Product deleted', pattern });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting product', error: error.message });
  }
};

// Toggle inStock status for a product
exports.toggleProductInStock = async (req, res) => {
  try {
    const { patternId, productId } = req.params;
    const pattern = await Pattern.findById(patternId);
    if (!pattern) {
      return res.status(404).json({ success: false, message: 'Pattern not found' });
    }
    const product = pattern.products.id(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    product.inStock = !product.inStock;
    await pattern.save();
    res.json({ success: true, message: 'Product inStock toggled', product });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error toggling inStock', error: error.message });
  }
};
// Get single pattern by name
exports.getPatternByName = async (req, res) => {
  try {
    const pattern = await Pattern.findOne({ 
      pattern: req.params.patternName.replace(/-/g, '_') 
    });
    
    if (!pattern) {
      return res.status(404).json({ 
        success: false, 
        message: 'Pattern not found' 
      });
    }
    
    res.json(pattern);
  } catch (error) {
    console.error('Error fetching pattern:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching pattern',
      error: error.message 
    });
  }
};

// Add new pattern
exports.addPattern = async (req, res) => {
  try {
    const { pattern, products } = req.body;
    
    // Upload pattern image to Cloudinary
    const patternImageResult = await cloudinary.uploader.upload(
      req.files.patternImage[0].path,
      { folder: 'patterns' }
    );

    // Process products if any
    const processedProducts = [];
    if (products && products.length > 0) {
      for (let i = 0; i < products.length; i++) {
        const product = JSON.parse(products[i]);
        const frontImage = await cloudinary.uploader.upload(
          req.files[`product${i}Front`][0].path,
          { folder: `patterns/${pattern}/products` }
        );
        const backImage = await cloudinary.uploader.upload(
          req.files[`product${i}Back`][0].path,
          { folder: `patterns/${pattern}/products` }
        );

     processedProducts.push({
  name: product.name,
  images: {
    front: frontImage.secure_url,
    back: backImage.secure_url
  },
  price: product.price,
  originalPrice: product.originalPrice || 0,
  designDetails: product.designDetails,
  productDetails: product.productDetails,
  description: product.description,
  sizes: product.sizes || ['S', 'M', 'L', 'XL'],
  inStock: typeof product.inStock === 'boolean' ? product.inStock : true,
  category: product.category // ✅ must be 'kurta' or 'top'
});


      }
    }

    const newPattern = new Pattern({
      pattern,
      patternImage: patternImageResult.secure_url,
      products: processedProducts
    });

    await newPattern.save();

    // Clean up uploaded files
    const files = Object.values(req.files).flat();
    files.forEach(file => fs.unlinkSync(file.path));

    res.status(201).json({
      success: true,
      message: 'Pattern created successfully',
      pattern: newPattern
    });
  } catch (error) {
    console.error('Error adding pattern:', error);
    // Clean up uploaded files if they exist
    if (req.files) {
      const files = Object.values(req.files).flat();
      files.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Error adding pattern',
      error: error.message 
    });
  }
};

// Add product to pattern
exports.addProductToPattern = async (req, res) => {
  try {
    const { patternId } = req.params;
    const productData = JSON.parse(req.body.product);

    const frontImage = await cloudinary.uploader.upload(
      req.files.frontImage[0].path,
      { folder: `patterns/${patternId}/products` }
    );
    const backImage = await cloudinary.uploader.upload(
      req.files.backImage[0].path,
      { folder: `patterns/${patternId}/products` }
    );

    const pattern = await Pattern.findById(patternId);
    if (!pattern) {
      return res.status(404).json({
        success: false,
        message: 'Pattern not found'
      });
    }

   pattern.products.push({
  name: productData.name,
  images: {
    front: frontImage.secure_url,
    back: backImage.secure_url
  },
  price: productData.price,
  originalPrice: productData.originalPrice || 0,
  designDetails: productData.designDetails,
  productDetails: productData.productDetails,
  description: productData.description,
  sizes: productData.sizes || ['S', 'M', 'L', 'XL'],
  inStock: typeof productData.inStock === 'boolean' ? productData.inStock : true,
  category: productData.category // ✅ must be 'kurta' or 'top'
});



    await pattern.save();

    // Clean up uploaded files
    Object.values(req.files).flat().forEach(file => fs.unlinkSync(file.path));

    res.json({
      success: true,
      message: 'Product added successfully',
      pattern
    });
  } catch (error) {
    console.error('Error adding product:', error);
    // Clean up uploaded files if they exist
    if (req.files) {
      Object.values(req.files).flat().forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error adding product',
      error: error.message
    });
  }
};