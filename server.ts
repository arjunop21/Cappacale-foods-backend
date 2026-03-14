import express from "express";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import dotenv from "dotenv";

// Import Routes
import authRoutes from "./server/routes/auth.js";
import productRoutes from "./server/routes/products.js";
import categoryRoutes from "./server/routes/categories.js";

// Import Models for seeding
import { Product } from "./server/models/Product.js";
import { User } from "./server/models/User.js";
import { connect } from "mongoose";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, ".env") });
const frontendRoot = path.resolve(__dirname, "../frontend");

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI;

async function connectDB() {
  if (MONGODB_URI) {
    try {
      console.log("MONGODB_URI", MONGODB_URI);
      console.log("Connecting to database...");
      await connect(MONGODB_URI);
      console.log("MongoDB Connected");
      console.log("Database connected successfully");
      await seedDB();
    } catch (err: any) {
      console.log("--------------------------------------------------");
      console.log("NOTICE: Database connection could not be established.");
      console.log("Reason:", err.message);
      console.log("The application is now running in DEMO MODE.");
      console.log("To use a real database, please check your MONGODB_URI.");
      console.log("--------------------------------------------------");
    }
  } else {
    console.log("--------------------------------------------------");
    console.log("NOTICE: No MONGODB_URI provided.");
    console.log("The application is running in DEMO MODE.");
    console.log("To use a real database, set MONGODB_URI in settings.");
    console.log("--------------------------------------------------");
  }
}

connectDB();

// Seed data helper
const seedProducts = [
  {
    id: "sambar-powder",
    name: "Sambar Powder",
    price: 118,
    weight: "100GM",
    category: "Masala",
    image: "https://cappacalefoods.com/cdn/shop/products/01-sambar_250x250@2x.jpg?v=1656066610",
  },
  {
    id: "rasam-powder",
    name: "Rasam Powder",
    price: 112,
    weight: "100g",
    category: "Masala",
    image: "https://cappacalefoods.com/cdn/shop/products/rasam-powder_250x250@2x.jpg?v=1656067308",
  },
  {
    id: "vegetable-masala",
    name: "Vegetable Masala",
    price: 138,
    weight: "100g",
    category: "Masala",
    image: "https://cappacalefoods.com/cdn/shop/products/vegetable-masala_250x250@2x.jpg?v=1656068125",
  },
  {
    id: "fish-curry-masala",
    name: "Fish Curry Masala",
    price: 102,
    weight: "100g",
    category: "Masala",
    image: "https://cappacalefoods.com/cdn/shop/products/fish-masala_250x250@2x.jpg?v=1665937596",
  },
  {
    id: "fish-fry-masala",
    name: "Fish Fry Masala",
    price: 115,
    weight: "100g",
    category: "Masala",
    image: "https://cappacalefoods.com/cdn/shop/products/fish-fry-masala_250x250@2x.jpg?v=1671538728",
  },
  {
    id: "garam-masala",
    name: "Garam Masala",
    price: 163,
    weight: "100gm",
    category: "Masala",
    image: "https://cappacalefoods.com/cdn/shop/files/garam-masala_250x250@2x.jpg?v=1698856850",
  },
  {
    id: "meat-masala",
    name: "Meat Masala",
    price: 124,
    weight: "100g",
    category: "Masala",
    image: "https://cappacalefoods.com/cdn/shop/products/MeatMasala_250x250@2x.jpg?v=1663563738",
  },
  {
    id: "chicken-masala",
    name: "Chicken Masala",
    price: 119,
    weight: "100g",
    category: "Masala",
    image: "https://cappacalefoods.com/cdn/shop/files/chicken-masala_250x250@2x.jpg?v=1698857314",
  },
];

const seedDB = async () => {
  try {
    // Seed Products
    for (const p of seedProducts) {
      await Product.findOneAndUpdate({ id: p.id }, p, { upsert: true });
    }

    // Seed Admin User if not exists
    const adminEmail = "admin@cappacale.com";
    const adminExists = await User.findOne({ email: adminEmail });
    if (!adminExists) {
      const admin = new User({
        name: "Admin User",
        email: adminEmail,
        password: "adminpassword123",
        role: "admin"
      });
      await admin.save();
      console.log("Admin user created: admin@cappacale.com / adminpassword123");
    }

    console.log("Database seeded successfully");
  } catch (err) {
    console.error("Error seeding database:", err);
  }
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API routes
  app.use("/api/auth", authRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/categories", categoryRoutes);

  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      message: "Cappacale Foods API is running",
      database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      root: frontendRoot,
      configFile: path.resolve(frontendRoot, "vite.config.ts"),
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(frontendRoot, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(frontendRoot, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Error starting server:", err);
});
