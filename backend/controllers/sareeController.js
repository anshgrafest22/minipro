const Saree = require('../models/Saree');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ================= GET all sarees =================
exports.getAllSarees = async (req, res) => {
  try {
    const { page = 1, limit = 24, q } = req.query;
    const filter = q ? { name: new RegExp(q, 'i') } : {};
    const skip = (page - 1) * limit;

    const sarees = await Saree.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Saree.countDocuments(filter);

    res.json({ data: sarees, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= GET saree by ID =================
exports.getSareeById = async (req, res) => {
  try {
    const saree = await Saree.findById(req.params.id);
    if (!saree) return res.status(404).json({ error: 'Saree not found' });
    res.json(saree);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= ADD new saree (with 3 images) =================
exports.addSaree = async (req, res) => {
  try {
    const {
      name,
      price,
      
      originalPrice = 0, 
      designDetails,
      materialComposition,
      length,
      countryOfOrigin,
      description,
      inStock = true,
    } = req.body;

    // Upload images to Cloudinary
    const frontImage = await cloudinary.uploader.upload(req.files.front[0].path, { folder: 'sarees' });
    const backImage = await cloudinary.uploader.upload(req.files.back[0].path, { folder: 'sarees' });
    const sideImage = await cloudinary.uploader.upload(req.files.side[0].path, { folder: 'sarees' });

    const newSaree = new Saree({
      name,
      price,
      // 💰 Included originalPrice in the new Saree object
      originalPrice,
      designDetails,
      materialComposition,
      length,
      countryOfOrigin,
      description,
      inStock,
      images: {
        front: frontImage.secure_url,
        back: backImage.secure_url,
        side: sideImage.secure_url, 
      },
    });

    await newSaree.save();

    // Clean up local temp files
    Object.values(req.files).flat().forEach(file => fs.unlinkSync(file.path));

    res.status(201).json({ success: true, message: 'Saree added', saree: newSaree });
  } catch (err) {
    // Cleanup in case of error
    if (req.files) {
      Object.values(req.files).flat().forEach(file => {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      });
    }
    res.status(500).json({ success: false, message: 'Error adding saree', error: err.message });
  }
};

// ================= DELETE saree =================
exports.deleteSaree = async (req, res) => {
  try {
    const saree = await Saree.findByIdAndDelete(req.params.id);
    if (!saree) return res.status(404).json({ success: false, message: 'Saree not found' });

    res.json({ success: true, message: 'Saree deleted', saree });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting saree', error: err.message });
  }
};

// ================= TOGGLE inStock =================
exports.toggleSareeInStock = async (req, res) => {
  try {
    const saree = await Saree.findById(req.params.id);
    if (!saree) return res.status(404).json({ success: false, message: 'Saree not found' });

    saree.inStock = !saree.inStock;
    await saree.save();

    res.json({
      success: true,
      message: `Saree marked as ${saree.inStock ? 'In Stock' : 'Out of Stock'}`,
      saree,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error toggling saree stock', error: err.message });
  }
};