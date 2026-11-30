// AUTH MIDDLEWARE
//
// 1) Legacy demo admin password (POST /api/admin/login) -> random in-memory token
//    sent in the `x-admin-token` header. Kept so the old admin login still works.
// 2) Real user accounts (POST /api/auth/login) -> signed token sent as
//    `Authorization: Bearer <token>`. Admin pages accept a user with role "admin".
const crypto = require('crypto');
const User = require('../models/User');
const { verifyToken } = require('../utils/security');

// ----- Legacy admin-password tokens -----
const validTokens = new Set();

const createToken = () => {
  const token = crypto.randomBytes(24).toString('hex');
  validTokens.add(token);
  return token;
};

// ----- Logged-out user tokens (so Logout really invalidates the token) -----
const revoked = new Map(); // jti -> exp (seconds)

const revokeToken = (payload) => {
  const now = Math.floor(Date.now() / 1000);
  for (const [jti, exp] of revoked) if (exp < now) revoked.delete(jti); // clean up old entries
  revoked.set(payload.jti, payload.exp);
};

// Reads the Bearer token and loads the user from the database.
// Checking the database on every request means a deleted user loses access immediately.
const getUserFromRequest = async (req) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const payload = verifyToken(header.slice(7));
  if (!payload || revoked.has(payload.jti)) return null;
  const user = await User.findById(payload.sub);
  if (!user) return null;
  return { user, payload };
};

// Any logged-in user
const requireAuth = async (req, res, next) => {
  try {
    const result = await getUserFromRequest(req);
    if (!result) return res.status(401).json({ message: 'Please log in to continue' });
    req.user = result.user;
    req.tokenPayload = result.payload;
    next();
  } catch (err) {
    next(err);
  }
};

// Admin = legacy admin token OR a logged-in user whose role is "admin"
const protect = async (req, res, next) => {
  try {
    const legacy = req.headers['x-admin-token'];
    if (legacy && validTokens.has(legacy)) return next();

    const result = await getUserFromRequest(req);
    if (result && result.user.role === 'admin') {
      req.user = result.user;
      return next();
    }
    if (result) return res.status(403).json({ message: 'Admin access only' });
    return res.status(401).json({ message: 'Admin login required' });
  } catch (err) {
    next(err);
  }
};

module.exports = { createToken, protect, requireAuth, revokeToken };
