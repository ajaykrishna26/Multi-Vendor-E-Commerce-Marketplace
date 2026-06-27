require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const storeRoutes = require("./routes/storeRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");
const categoryRoutes = require("./routes/categoryRoutes");

const app = express();

const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log("Created uploads directory at", uploadDir);
}

app.use(cors());

app.use((req, res, next) => {
  const ct = req.headers['content-type'] || '';
  if (ct.includes('multipart/form-data')) {
    return next();
  }
  return express.json()(req, res, next);
});
app.use("/uploads", express.static(uploadDir));

app.use("/api/auth", authRoutes);
app.use("/api/stores", storeRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/categories", categoryRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

const frontendDist = path.join(__dirname, "frontend", "dist");
const frontendIndex = path.join(frontendDist, "index.html");

if (fs.existsSync(frontendIndex)) {
  app.use(express.static(frontendDist));
  app.get(/^(?!\/api\/|\/uploads\/|\/health$).*/, (req, res) => {
    res.sendFile(frontendIndex);
  });
} else {
  app.get("/", (req, res) => res.send("API Running. Build the frontend to serve the website from this link."));
}

const PORT = process.env.PORT || 5000;

// Initialize DB and optionally seed when using in-memory MongoDB
(async () => {
  try {
    const dbInfo = await connectDB();
    // If we are using an in-memory MongoDB, seed it automatically
    if (dbInfo && dbInfo.inMemory) {
      try {
        const seed = require("./scripts/seed");
        await seed();
        console.log("In-memory DB seeded");
      } catch (err) {
        console.error("Failed to seed in-memory DB:", err.message || err);
      }
    }

    app.listen(PORT, () => console.log(`Server Running on ${PORT}`));
  } catch (err) {
    console.error('Startup error:', err);
    app.listen(PORT, () => console.log(`Server Running on ${PORT}`));
  }
})();
