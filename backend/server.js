const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const productRoutes = require("./routes/productRoutes");
const userRoutes = require("./routes/userRoutes");
const cartRoutes = require("./routes/cartRoutes");
const patternRoutes = require("./routes/patternRoutes");
const adminRoutes = require("./routes/adminRoutes");
const paymentRoutes = require('./routes/paymentRoutes');
const healthRoutes = require("./routes/health");
const sareeRoutes = require('./routes/sarees');
dotenv.config();
connectDB();

const app = express();
const port = process.env.PORT || 4000;
// const whitelist = [
//   "http://localhost:5173",  // Vite frontend dev
//   "http://localhost:3000",  // React dev server
//   "https://kalpvastra.vercel.app"  // Live frontend
// ];
app.use(express.json());

app.use(cors({ origin: "*", credentials: true }));

app.use("/images", express.static("upload/images"));

// API Routes
app.use("/api/products", productRoutes);
app.use("/api/users", userRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/patterns", patternRoutes);
app.use("/api/admin", adminRoutes);
app.use('/api/payment', paymentRoutes);
app.use("/health", healthRoutes);
app.use('/api/sarees', sareeRoutes);
// Error Handling
const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

app.listen(port, () => console.log(`✅ Server running on port ${port}`));