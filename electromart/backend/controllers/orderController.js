const Order = require('../models/Order');
const Product = require('../models/Product');

const isValidId = (id) => /^[0-9a-fA-F]{24}$/.test(id);
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/orders  (public - used by the Checkout page)
// Body: { customerName, email, phone, address, city, state, pincode, items: [{ productId, quantity }] }
const createOrder = async (req, res, next) => {
  try {
    const b = req.body || {};
    const errors = [];
    if (!b.customerName || b.customerName.trim().length < 2) errors.push('Name is required');
    if (!b.email || !emailRegex.test(b.email)) errors.push('Valid email is required');
    if (!b.phone || !/^[6-9]\d{9}$/.test(b.phone)) errors.push('Valid 10-digit mobile number is required');
    if (!b.address || b.address.trim().length < 5) errors.push('Address is required');
    if (!b.city || !b.city.trim()) errors.push('City is required');
    if (!b.state || !b.state.trim()) errors.push('State is required');
    if (!b.pincode || !/^\d{6}$/.test(b.pincode)) errors.push('Valid 6-digit pincode is required');
    if (!Array.isArray(b.items) || b.items.length === 0) errors.push('Cart is empty');
    if (errors.length) return res.status(400).json({ message: errors.join('. '), errors });

    // Prices are taken from the database (never trust prices sent by the browser)
    const orderItems = [];
    let total = 0;
    for (const item of b.items) {
      const qty = Number(item.quantity);
      if (!isValidId(item.productId) || !Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({ message: 'Invalid item in cart' });
      }
      const product = await Product.findById(item.productId);
      if (!product) return res.status(404).json({ message: 'A product in your cart no longer exists' });
      if (product.stock < qty) {
        return res.status(400).json({ message: `Only ${product.stock} left in stock for "${product.name}"` });
      }
      const finalPrice = product.discountPrice > 0 && product.discountPrice < product.price ? product.discountPrice : product.price;
      orderItems.push({ product: product._id, name: product.name, price: finalPrice, quantity: qty, doc: product });
      total += finalPrice * qty;
    }

    // Reduce stock, then save the order
    for (const it of orderItems) {
      it.doc.stock -= it.quantity;
      await it.doc.save();
    }
    const order = await Order.create({
      customerName: b.customerName.trim(),
      email: b.email.trim(),
      phone: b.phone,
      address: b.address.trim(),
      city: b.city.trim(),
      state: b.state.trim(),
      pincode: b.pincode,
      items: orderItems.map(({ product, name, price, quantity }) => ({ product, name, price, quantity })),
      totalAmount: total,
    });
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
};

// GET /api/orders  (admin only)
const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (err) {
    next(err);
  }
};

module.exports = { createOrder, getOrders };
