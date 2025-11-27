const express = require("express");
const { createOrder, verifyPayment, razorpayWebhook } = require("../controllers/paymentController");
const router = express.Router();

// Normal routes
router.post("/create-order", createOrder);
router.post("/verify-payment", verifyPayment);

// Webhook route - must use raw body parser
router.post("/razorpay-webhook", express.raw({ type: "*/*" }), razorpayWebhook);

module.exports = router;
