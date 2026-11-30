const mongoose = require('mongoose');
const CATEGORIES = require('../config/categories');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 1 },
  discountPrice: { type: Number, default: 0, min: 0 }, // 0 means "no discount"
  category: { type: String, required: true, enum: CATEGORIES },
  brand: { type: String, required: true, trim: true },
  image: { type: String, default: '' },
  rating: { type: Number, default: 4, min: 0, max: 5 },
  stock: { type: Number, required: true, min: 0, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Product', productSchema);
