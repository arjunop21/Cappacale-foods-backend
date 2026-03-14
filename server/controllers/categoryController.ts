import { Request, Response } from 'express';
import { Category } from '../models/Category.js';
import mongoose from 'mongoose';

export const getCategories = async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json([
        { name: 'Masala', slug: 'masala' },
        { name: 'Oils', slug: 'oils' },
        { name: 'Dry Fruits', slug: 'dry-fruits' }
      ]);
    }
    const categories = await Category.find();
    res.json(categories);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const createCategory = async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database not connected. Category creation is disabled in demo mode.' });
    }
    const { name, description } = req.body;
    const slug = name.toLowerCase().replace(/ /g, '-');
    const category = new Category({ name, description, slug });
    await category.save();
    res.status(201).json(category);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};
