// ============================================================
// server/middleware/auth.js
// JWT authentication & role-based authorisation middleware
// Uses: jsonwebtoken (npm)
// ============================================================

const jwt  = require('jsonwebtoken');
const { get } = require('../config/database');

// ── Verify JWT token ──────────────────────────────────────
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      const msg = err.name === 'TokenExpiredError'
        ? 'Token expired. Please log in again.'
        : 'Invalid token.';
      return res.status(401).json({ success: false, message: msg });
    }

    // Fetch fresh user from DB (catches deleted/banned accounts)
    const user = await get(
      'SELECT id, first_name, last_name, email, role FROM users WHERE id = ?',
      [decoded.id]
    );

    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found.' });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error('Auth middleware error:', err);
    res.status(500).json({ success: false, message: 'Server error during authentication.' });
  }
}

// ── Require admin role ────────────────────────────────────
function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.'
    });
  }
  next();
}

// ── Optional auth (attaches user if token present) ────────
async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await get(
      'SELECT id, first_name, last_name, email, role FROM users WHERE id = ?',
      [decoded.id]
    );
    if (user) req.user = user;
  } catch (_) { /* ignore invalid token for optional auth */ }
  next();
}

module.exports = { authenticate, requireAdmin, optionalAuth };
