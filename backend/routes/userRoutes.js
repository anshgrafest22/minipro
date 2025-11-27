const express = require("express");
const { loginOrSignup } = require("../controllers/userController");

const router = express.Router();


// Single endpoint for login/signup
router.post("/login", loginOrSignup);

module.exports = router;
