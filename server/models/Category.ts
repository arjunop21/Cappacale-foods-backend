import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  slug: { type: String, required: true, unique: true }
}, { timestamps: true });

export const Category = mongoose.model('Category', categorySchema);
