const Product = require('../models/Product');
const Order = require('../models/Order');
const ContactMessage = require('../models/ContactMessage');
const User = require('../models/User');
const { createToken } = require('../middleware/authMiddleware');

// POST /api/admin/login   Body: { password }
const login = (req, res) => {
  if (!process.env.ADMIN_PASSWORD) {
    return res.status(503).json({ message: 'Admin login is disabled. Set ADMIN_PASSWORD in backend/.env' });
  }
  if (!req.body || req.body.password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ message: 'Wrong admin password' });
  }
  res.status(200).json({ token: createToken() });
};

// GET /api/admin/stats
const getStats = async (req, res, next) => {
  try {
    const [products, orders, messages, revenue] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      ContactMessage.countDocuments(),
      Order.aggregate([{ $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
    ]);
    res.status(200).json({ products, orders, messages, revenue: revenue[0] ? revenue[0].total : 0 });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/users   -> all registered users (password is never included)
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json(users.map((u) => ({ _id: u._id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt })));
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/users/:id
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (req.user && String(req.user._id) === String(user._id)) {
      return res.status(400).json({ message: 'You cannot delete your own account' });
    }
    if (user.role === 'admin' && (await User.countDocuments({ role: 'admin' })) <= 1) {
      return res.status(400).json({ message: 'You cannot delete the last admin account' });
    }

    await user.deleteOne();
    res.status(200).json({ message: 'User deleted', id: user._id });
  } catch (err) {
    next(err);
  }
};

module.exports = { login, getStats, getUsers, deleteUser };
