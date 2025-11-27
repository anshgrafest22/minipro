const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { 
  getAllPatterns, 
  getPatternByName,
  addPattern,
  addProductToPattern,
  deleteProductFromPattern,
  toggleProductInStock
} = require('../controllers/patternController');

// Route to delete a product from a pattern
router.delete('/:patternId/products/:productId', deleteProductFromPattern);

// Route to toggle inStock status for a product
router.patch('/:patternId/products/:productId/toggle-instock', toggleProductInStock);
const { protect } = require('../middleware/authMiddleware');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'upload/temp/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// Route to get all patterns
router.get('/', getAllPatterns);

// Route to get a specific pattern by name
router.get('/:patternName', getPatternByName);

// Route to add a new pattern
router.post('/', 
  upload.fields([
    { name: 'patternImage', maxCount: 1 },
    { name: 'product0Front', maxCount: 1 },
    { name: 'product0Back', maxCount: 1 },
    { name: 'product1Front', maxCount: 1 },
    { name: 'product1Back', maxCount: 1 },
    { name: 'product2Front', maxCount: 1 },
    { name: 'product2Back', maxCount: 1 },
    { name: 'product3Front', maxCount: 1 },
    { name: 'product3Back', maxCount: 1 }
  ]),
  addPattern
);

// Route to add a product to an existing pattern
router.post('/:patternId/products',
  upload.fields([
    { name: 'frontImage', maxCount: 1 },
    { name: 'backImage', maxCount: 1 }
  ]),
  addProductToPattern
);

module.exports = router;