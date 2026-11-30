const User = require('../models/User');
const { hashPassword, verifyPassword, signToken } = require('../utils/security');
const { revokeToken } = require('../middleware/authMiddleware');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Safe version of a user (no password) to send to the browser
const publicUser = (u) => ({ _id: u._id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt });

// POST /api/auth/register   Body: { name, email, password }
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    const errors = [];
    if (typeof name !== 'string' || name.trim().length < 2) errors.push('Name must be at least 2 characters');
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) errors.push('Enter a valid email address');
    if (typeof password !== 'string' || password.length < 6) errors.push('Password must be at least 6 characters');
    else if (password.length > 100) errors.push('Password is too long');
    if (errors.length) return res.status(400).json({ message: errors.join('. ') });

    const cleanEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: cleanEmail })) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    // The email set as ADMIN_EMAIL in backend/.env becomes the admin. Everyone else is a normal user.
    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const role = adminEmail && cleanEmail === adminEmail ? 'admin' : 'user';

    const user = await User.create({ name, email: cleanEmail, password: hashPassword(password), role });
    res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'An account with this email already exists' });
    next(err);
  }
};

// POST /api/auth/login   Body: { email, password }
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    // Same message for "no such user" and "wrong password" so nobody can guess which emails exist
    if (!user || !verifyPassword(password, user.password)) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.status(200).json({ token: signToken(user._id), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/logout   (needs a valid token) -> the token stops working immediately
const logout = (req, res) => {
  revokeToken(req.tokenPayload);
  res.status(200).json({ message: 'Logged out successfully' });
};

// GET /api/auth/me   -> the currently logged-in user (used to restore the session on page refresh)
const me = (req, res) => {
  res.status(200).json({ user: publicUser(req.user) });
};

module.exports = { register, login, logout, me };
