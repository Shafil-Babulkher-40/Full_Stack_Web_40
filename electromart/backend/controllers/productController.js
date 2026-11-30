const Product = require('../models/Product');
const CATEGORIES = require('../config/categories');

const isValidId = (id) => /^[0-9a-fA-F]{24}$/.test(id);
const has = (v) => v !== undefined && v !== null && String(v).trim() !== '';

// Checks the request body and returns { errors, data }
const validateProduct = (body = {}) => {
  const errors = [];
  const { name, description, price, discountPrice, category, brand, image, rating, stock } = body;

  if (!has(name) || String(name).trim().length < 2) errors.push('Name is required (minimum 2 characters)');
  if (!has(description)) errors.push('Description is required');
  if (!has(price) || isNaN(Number(price)) || Number(price) <= 0) errors.push('Price must be a number greater than 0');
  if (has(discountPrice)) {
    if (isNaN(Number(discountPrice)) || Number(discountPrice) < 0) errors.push('Discount price must be 0 or more');
    else if (Number(discountPrice) > 0 && Number(discountPrice) >= Number(price)) errors.push('Discount price must be less than price');
  }
  if (!has(category) || !CATEGORIES.includes(category)) errors.push('Category must be one of: ' + CATEGORIES.join(', '));
  if (!has(brand)) errors.push('Brand is required');
  if (!has(stock) || !Number.isInteger(Number(stock)) || Number(stock) < 0) errors.push('Stock must be a whole number (0 or more)');
  if (has(rating) && (isNaN(Number(rating)) || Number(rating) < 0 || Number(rating) > 5)) errors.push('Rating must be between 0 and 5');

  const data = {
    name: String(name || '').trim(),
    description: String(description || '').trim(),
    price: Number(price),
    discountPrice: has(discountPrice) ? Number(discountPrice) : 0,
    category,
    brand: String(brand || '').trim(),
    image: has(image) ? String(image).trim() : '',
    rating: has(rating) ? Number(rating) : 4,
    stock: Number(stock),
  };
  return { errors, data };
};

// GET /api/products   (optional ?category=Fans&search=led)
const getProducts = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.search) {
      const safe = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.name = { $regex: safe, $options: 'i' };
    }
    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.status(200).json(products);
  } catch (err) {
    next(err);
  }
};

// GET /api/products/:id
const getProductById = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ message: 'Invalid product ID' });
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.status(200).json(product);
  } catch (err) {
    next(err);
  }
};

// POST /api/products
const createProduct = async (req, res, next) => {
  try {
    const { errors, data } = validateProduct(req.body);
    if (errors.length) return res.status(400).json({ message: errors.join('. '), errors });
    const product = await Product.create(data);
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
};

// PUT /api/products/:id
const updateProduct = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ message: 'Invalid product ID' });
    const { errors, data } = validateProduct(req.body);
    if (errors.length) return res.status(400).json({ message: errors.join('. '), errors });
    const product = await Product.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.status(200).json(product);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/products/:id
const deleteProduct = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ message: 'Invalid product ID' });
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.status(200).json({ message: 'Product deleted successfully', id: product._id });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
