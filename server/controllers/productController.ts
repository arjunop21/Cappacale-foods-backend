import { Request, Response } from 'express';
import { Product } from '../models/Product.js';
import mongoose from 'mongoose';

// Static fallback data
const staticProducts = [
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

export const getProducts = async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      console.warn("Database not connected, returning static products");
      return res.json(staticProducts);
    }
    const products = await Product.find();
    if (products.length === 0) {
      return res.json(staticProducts);
    }
    res.json(products);
  } catch (err: any) {
    console.error("Error fetching products:", err.message);
    res.json(staticProducts);
  }
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database not connected. Product creation is disabled in demo mode.' });
    }
    const productData = req.body;
    if (!productData.id) {
      productData.id = productData.name.toLowerCase().replace(/ /g, '-');
    }
    const product = new Product(productData);
    await product.save();
    res.status(201).json(product);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database not connected. Product updates are disabled in demo mode.' });
    }
    const product = await Product.findOneAndUpdate({ id: req.params.id }, req.body, { new: true });
    res.json(product);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database not connected. Product deletion is disabled in demo mode.' });
    }
    await Product.findOneAndDelete({ id: req.params.id });
    res.json({ message: 'Product deleted' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};
