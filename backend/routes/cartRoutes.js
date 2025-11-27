const express = require("express");
const { addToCart, removeFromCart, getCart, clearCart } = require("../controllers/cartController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/add", protect, addToCart);
router.post("/remove", protect, removeFromCart);
router.get("/get", protect, getCart);
router.post("/get", protect, getCart); // Add POST endpoint for backward compatibility
router.post("/clear", protect, clearCart);

module.exports = router;
