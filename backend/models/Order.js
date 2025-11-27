const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema({
  customer: {
    fullName: { type: String, required: true },
    email: { type: String }, 
    phone: { type: String, required: true },
    address: { type: String, required: true },
  },
  items: [
    {
      id: { type: String, required: true },
      name: { type: String, required: true },
      size: { type: String },
      quantity: { type: Number, default: 1 },
      price: { type: Number, required: true },
    },
  ],
  subtotal: { type: Number, required: true },
  shipping: { type: Number, required: true },
  total: { type: Number, required: true },
  paymentStatus: { type: String, enum: ["paid", "pending"], default: "pending" },
  paymentId: { type: String }, 
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Order", OrderSchema);
