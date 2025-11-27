const express = require('express');
const router = express.Router();
const multer = require('multer');
const sareeController = require('../controllers/sareeController');

// Multer setup for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // temp folder
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  },
});

const upload = multer({ storage });

// Public routes
router.get('/', sareeController.getAllSarees);
router.get('/:id', sareeController.getSareeById);

// Admin routes
router.post(
  '/',
  upload.fields([
    { name: 'front', maxCount: 1 },
    { name: 'back', maxCount: 1 },
    { name: 'side', maxCount: 1 }, // ✅ new field
  ]),
  sareeController.addSaree
);

router.delete('/:id', sareeController.deleteSaree);

// Toggle inStock
router.patch('/:id/toggle-stock', sareeController.toggleSareeInStock);

module.exports = router;
