// Password hashing + signed login tokens using only Node's built-in `crypto`
// (no extra npm packages needed).
//
// - Passwords: scrypt with a random salt (never stored in plain text)
// - Tokens: JWT-style  header.payload.signature  signed with HMAC-SHA256
const crypto = require('crypto');

// ---------- Passwords ----------
const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
};

const verifyPassword = (password, stored) => {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hash] = stored.split(':');
  const expected = Buffer.from(hash, 'hex');
  const actual = crypto.scryptSync(password, salt, expected.length);
  return crypto.timingSafeEqual(expected, actual);
};

// ---------- Tokens ----------
let secret = process.env.JWT_SECRET;
const getSecret = () => {
  if (!secret) {
    // Dev fallback so the app still starts. All logins are lost on every restart.
    secret = crypto.randomBytes(32).toString('hex');
    console.warn('WARNING: JWT_SECRET is not set in backend/.env. Using a temporary secret.');
  }
  return secret;
};

const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
const sign = (data) => crypto.createHmac('sha256', getSecret()).update(data).digest('base64url');

const TOKEN_LIFETIME_SECONDS = 60 * 60 * 24 * 7; // 7 days

const signToken = (userId) => {
  const now = Math.floor(Date.now() / 1000);
  const payload = { sub: String(userId), jti: crypto.randomBytes(8).toString('hex'), iat: now, exp: now + TOKEN_LIFETIME_SECONDS };
  const body = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64(payload)}`;
  return `${body}.${sign(body)}`;
};

// Returns the payload if the token is genuine and not expired, otherwise null
const verifyToken = (token) => {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const body = `${parts[0]}.${parts[1]}`;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(parts[2]);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
};

module.exports = { hashPassword, verifyPassword, signToken, verifyToken };
