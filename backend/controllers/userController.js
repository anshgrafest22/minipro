const User = require("../models/User");
const jwt = require("jsonwebtoken");

exports.loginOrSignup = async (req, res) => {
  try {
    const { name, mobile } = req.body;
    if (!mobile) {
      return res.status(400).json({ message: "Mobile is required" });
    }

    // 🔎 Check if user already exists
    let user = await User.findOne({ mobile });

    if (user) {
      // ✅ Existing user → login
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });

      return res.status(200).json({
        success: true,
        message: "Login successful",
        token,
        user,
      });
    }

    // 🆕 If not exists → require name
    if (!name) {
      return res.status(400).json({ message: "Name is required for signup" });
    }

    user = new User({ name, mobile });
    await user.save();

    // 🎟️ Generate token for new user (auto login)
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.status(201).json({
      success: true,
      message: "Account created & logged in",
      token,
      user,
    });
  } catch (error) {
    console.error("Login/Signup Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
