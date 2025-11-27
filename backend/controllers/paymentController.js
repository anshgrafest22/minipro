const Razorpay = require("razorpay");
const crypto = require("crypto");
const Order = require("../models/Order");
const SibApiV3Sdk = require("sib-api-v3-sdk");

const brevoClient = SibApiV3Sdk.ApiClient.instance;
brevoClient.authentications["api-key"].apiKey = process.env.BREVO_API_KEY;
const tranEmailApi = new SibApiV3Sdk.TransactionalEmailsApi();

// ---------------- Create Razorpay Order ----------------
exports.createOrder = async (req, res) => {
  try {
    const { amount, currency = "INR" } = req.body;
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const options = {
      amount: amount * 100,
      currency,
      receipt: `rcptid_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (err) {
    console.error("Create Order Error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ---------------- Verify Payment (Frontend) ----------------
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    const body = razorpayOrderId + "|" + razorpayPaymentId;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature !== razorpaySignature) {
      return res.status(400).json({ success: false, message: "Invalid signature" });
    }

    return res.json({ success: true, message: "Payment verified" });
  } catch (error) {
    console.error("Verify Payment Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ---------------- Razorpay Webhook ----------------
exports.razorpayWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers["x-razorpay-signature"];

    // Make sure body is a Buffer or string
    const bodyBuffer = Buffer.isBuffer(req.body) ? req.body : Buffer.from(JSON.stringify(req.body));

    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(bodyBuffer)
      .digest("hex");

    if (signature !== expectedSignature) {
      console.log("Signature mismatch", signature, expectedSignature);
      return res.status(400).send("Invalid signature");
    }

    // Now safely parse the body
    const parsedBody = JSON.parse(bodyBuffer.toString("utf8"));
    const event = parsedBody.event;

    if (event === "payment.captured") {
      const payment = parsedBody.payload.payment.entity;

      const existingOrder = await Order.findOne({ paymentId: payment.id });
      if (existingOrder) return res.status(200).send("Order already exists");

      const items = payment.notes?.items
        ? JSON.parse(payment.notes.items).map((i) => ({
            id: i.id,
            type: i.type || "pattern",
            name: i.name,
            price: i.price,
            quantity: i.quantity,
            size: i.size || null,
          }))
        : [];

      const subtotal = payment.notes?.subtotal || payment.amount / 100;

      const newOrder = new Order({
        customer: {
          fullName: payment.notes?.fullName || "Guest",
          email: payment.notes?.email || "",
          phone: payment.notes?.phone || "",
          address: payment.notes?.address || "",
        },
        items,
        subtotal,
        shipping: payment.notes?.shipping || 0,
        total: payment.amount / 100,
        paymentStatus: "paid",
        paymentId: payment.id,
      });

      await newOrder.save();

      await sendAdminEmail(newOrder);
      if (newOrder.customer.email && newOrder.customer.email.includes("@")) {
        await sendCustomerEmail(newOrder);
      }
    }

    res.status(200).send("Webhook received");
  } catch (err) {
    console.error("Webhook Error:", err);
    res.status(500).send("Webhook error");
  }
};


// ---------------- Helper functions ----------------
const formatItemsText = (items) =>
  items
    .map((i) => `- ${i.name}${i.size ? ` (Size: ${i.size})` : ""}, Qty: ${i.quantity} - ₹${i.price}`)
    .join("\n");

const sendAdminEmail = async (order) => {
  const orderItemsText = formatItemsText(order.items);
  const emailData = {
    sender: { email: process.env.EMAIL_USER },
    to: [{ email: process.env.EMAIL_USER }],
    subject: "🛒 New Razorpay Order Received",
    textContent: `
New order received:

Customer:
Name: ${order.customer.fullName}
Email: ${order.customer.email || "N/A"}
Phone: ${order.customer.phone}
Address: ${order.customer.address}

Items:
${orderItemsText}

Subtotal: ₹${order.subtotal}
Shipping: ₹${order.shipping}
Total: ₹${order.total}
Payment ID: ${order.paymentId}
    `,
  };

  await tranEmailApi.sendTransacEmail(emailData);
};

const sendCustomerEmail = async (order) => {
  const orderItemsText = formatItemsText(order.items);
  const emailData = {
    sender: { email: process.env.EMAIL_USER },
    to: [{ email: order.customer.email }],
    subject: "✅ Your Order is Confirmed",
    textContent: `
Hi ${order.customer.fullName},

Your order has been successfully placed and paid.

Items:
${orderItemsText}

Subtotal: ₹${order.subtotal}
Shipping: ₹${order.shipping}
Total: ₹${order.total}

Payment ID: ${order.paymentId}

Thank you for shopping with us!
    `,
  };

  await tranEmailApi.sendTransacEmail(emailData);
};
