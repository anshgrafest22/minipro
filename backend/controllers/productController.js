const Pattern = require('../models/Pattern');
const Saree = require('../models/Saree');

// Get all products across patterns and sarees
exports.getAllProducts = async (req, res) => {
  try {
    const patterns = await Pattern.find({});
    const sarees = await Saree.find({});

    const allProducts = [];

    // Flatten Pattern products
    for (const pattern of patterns) {
      for (const product of pattern.products) {
        allProducts.push({
          ...product.toObject(),
          ...(product.productDetails ? product.productDetails.toObject() : {}),
          type: 'pattern',
          pattern: pattern.pattern,
          patternImage: pattern.patternImage,
          patternId: pattern._id,
        });
      }
    }

    // Add Sarees
for (const saree of sarees) {
  allProducts.push({
    ...saree.toObject(), // keeps images from DB
    type: 'saree',
    sareeId: saree._id,
    sizes: ["NA"], // add size field for frontend consistency
  });
}



    res.json(allProducts);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// getProductById remains unchanged — only for pattern products
exports.getProductById = async (req, res) => {
  try {
    const { productId } = req.params;

    const patterns = await Pattern.find({});
    for (const pattern of patterns) {
      const product = pattern.products.id(productId);
      if (product) {
        return res.json({
          ...product.toObject(),
          ...(product.productDetails ? product.productDetails.toObject() : {}),
          type: 'pattern',
          pattern: pattern.pattern,
          patternImage: pattern.patternImage,
          patternId: pattern._id,
        });
      }
    }

    return res.status(404).json({ message: 'Product not found' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
