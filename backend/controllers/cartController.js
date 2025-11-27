const User = require("../models/User");
const Pattern = require("../models/Pattern");
const Saree = require("../models/Saree");

// Add item to cart
exports.addToCart = async (req, res) => {
  try {
    const { itemId, size, type } = req.body; // type: 'pattern' or 'saree'
    if (!itemId) return res.status(400).json({ success: false, message: "Item ID is required" });

    // For logged in users
    if (req.user?.id) {
      let userData = await User.findById(req.user.id);
      if (!userData) return res.status(404).json({ success: false, message: "User not found" });
      if (!userData.cartData) userData.cartData = {};

      const key = type === 'pattern' ? `${itemId}_${size}` : `${itemId}`;

      userData.cartData[key] = userData.cartData[key]
        ? { ...userData.cartData[key], quantity: userData.cartData[key].quantity + 1 }
        : { id: itemId, type, size: type === 'pattern' ? size : undefined, quantity: 1 };

      const updated = await User.findByIdAndUpdate(req.user.id, { cartData: userData.cartData }, { new: true });
      return res.json({ success: true, message: "Item added to cart", cartData: updated.cartData });
    }

    // For guest users (not logged in) - just return item info to store in frontend session/localStorage
    const cartItem = { id: itemId, type, size: type === 'pattern' ? size : undefined, quantity: 1 };
    return res.json({ success: true, message: "Item added to cart", cartItem });

  } catch (error) {
    console.error("Error adding to cart:", error);
    res.status(500).json({ success: false, message: "Failed to add item to cart", error: error.message });
  }
};

// Remove item from cart
exports.removeFromCart = async (req, res) => {
  try {
    const { itemId, size, type } = req.body;
    if (!itemId) return res.status(400).json({ success: false, message: "Item ID is required" });

    if (req.user?.id) {
      const userData = await User.findById(req.user.id);
      if (!userData?.cartData) return res.json({ success: true, message: "Cart is empty" });

      const key = type === 'pattern' ? `${itemId}_${size}` : `${itemId}`;
      if (userData.cartData[key]) {
        userData.cartData[key].quantity -= 1;
        if (userData.cartData[key].quantity <= 0) delete userData.cartData[key];
        await User.findByIdAndUpdate(req.user.id, { cartData: userData.cartData });
      }
      return res.json({ success: true, message: "Item removed from cart", cartData: userData.cartData });
    }

    // For guest users, frontend should handle removing item from session/localStorage
    return res.json({ success: true, message: "Item removed from cart" });

  } catch (error) {
    console.error("Error removing from cart:", error);
    res.status(500).json({ success: false, message: "Failed to remove from cart", error: error.message });
  }
};

// Clear cart
exports.clearCart = async (req, res) => {
  try {
    if (req.user?.id) {
      await User.findByIdAndUpdate(req.user.id, { cartData: {} });
      return res.json({ success: true, message: "Cart cleared successfully", cartData: {} });
    }

    // For guest users, frontend should handle clearing session/localStorage
    return res.json({ success: true, message: "Cart cleared successfully" });
  } catch (error) {
    console.error("Error clearing cart:", error);
    res.status(500).json({ success: false, message: "Failed to clear cart", error: error.message });
  }
};

// Get cart
exports.getCart = async (req, res) => {
  try {
    if (req.user?.id) {
      const userData = await User.findById(req.user.id);
      return res.json(userData?.cartData || {});
    }

    // For guest users, frontend manages cart
    return res.json({});
  } catch (error) {
    console.error("Error getting cart:", error);
    res.status(500).json({ success: false, message: "Failed to fetch cart", error: error.message });
  }
};
