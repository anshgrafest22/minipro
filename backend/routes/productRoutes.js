const express = require('express');
const router = express.Router();
const { getProductById, getAllProducts } = require('../controllers/productController');
// Get all products across all patterns
router.get('/all', getAllProducts);

// Get product details by productId
router.get('/:productId', getProductById);

module.exports = router;