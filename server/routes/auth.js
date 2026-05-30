// ============================================================
// server/routes/auth.js
// POST /api/auth/register  — create account
// POST /api/auth/login     — sign in, returns JWT
// GET  /api/auth/me        — get current user profile
// PUT  /api/auth/me        — update profile
// ============================================================

const express   = require('express');
const bcrypt    = require('bcryptjs');        // npm: bcryptjs
const jwt       = require('jsonwebtoken');    // npm: jsonwebtoken
const { v4: uuidv4 } = require('uuid');      // npm: uuid
const { body }  = require('express-validator'); // npm: express-validator

const { run, get, all } = require('../config/database');
const { authenticate }  = require('../middleware/auth');
const { validate }      = require('../middleware/errorHandler');

const router = express.Router();

// ── Helper: sign JWT ──────────────────────────────────────
function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// ── Helper: safe user object (no password) ────────────────
function safeUser(u) {
  const { password, ...rest } = u;
  return rest;
}

// ── POST /api/auth/register ───────────────────────────────
router.post(
  '/register',
  [
    body('first_name').trim().notEmpty().withMessage('First name is required'),
    body('last_name').trim().notEmpty().withMessage('Last name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('phone').optional().trim()
  ],
  validate,
  async (req, res, next) => {
    try {
      const { first_name, last_name, email, password, phone } = req.body;

      // Check duplicate email
      const existing = await get('SELECT id FROM users WHERE email = ?', [email]);
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email already exists.'
        });
      }

      const id           = uuidv4();
      const hashedPw     = await bcrypt.hash(password, 12);

      await run(
        `INSERT INTO users (id, first_name, last_name, email, phone, password, role)
         VALUES (?, ?, ?, ?, ?, ?, 'user')`,
        [id, first_name, last_name, email, phone || null, hashedPw]
      );

      const user  = await get('SELECT * FROM users WHERE id = ?', [id]);
      const token = signToken(user);

      res.status(201).json({
        success: true,
        message: 'Account created successfully.',
        token,
        user: safeUser(user)
      });
    } catch (err) { next(err); }
  }
);

// ── POST /api/auth/login ──────────────────────────────────
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  validate,
  async (req, res, next) => {
    try {
      const { email, password } = req.body;

      const user = await get('SELECT * FROM users WHERE email = ?', [email]);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.'
        });
      }

      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.'
        });
      }

      const token = signToken(user);

      res.json({
        success: true,
        message: 'Login successful.',
        token,
        user: safeUser(user)
      });
    } catch (err) { next(err); }
  }
);

// ── GET /api/auth/me ──────────────────────────────────────
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await get('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Also return user's registrations count
    const regCount = await get(
      'SELECT COUNT(*) AS count FROM registrations WHERE user_id = ?',
      [req.user.id]
    );

    res.json({
      success: true,
      user: { ...safeUser(user), registration_count: regCount.count }
    });
  } catch (err) { next(err); }
});

// ── PUT /api/auth/me ──────────────────────────────────────
router.put(
  '/me',
  authenticate,
  [
    body('first_name').optional().trim().notEmpty().withMessage('First name cannot be empty'),
    body('last_name').optional().trim().notEmpty().withMessage('Last name cannot be empty'),
    body('phone').optional().trim()
  ],
  validate,
  async (req, res, next) => {
    try {
      const { first_name, last_name, phone } = req.body;
      const fields = [], values = [];

      if (first_name) { fields.push('first_name = ?'); values.push(first_name); }
      if (last_name)  { fields.push('last_name = ?');  values.push(last_name);  }
      if (phone !== undefined) { fields.push('phone = ?'); values.push(phone); }

      if (!fields.length) {
        return res.status(400).json({ success: false, message: 'No fields to update.' });
      }

      fields.push('updated_at = CURRENT_TIMESTAMP');
      values.push(req.user.id);

      await run(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
      const updated = await get('SELECT * FROM users WHERE id = ?', [req.user.id]);

      res.json({ success: true, message: 'Profile updated.', user: safeUser(updated) });
    } catch (err) { next(err); }
  }
);

// ── PUT /api/auth/me/password ─────────────────────────────
router.put(
  '/me/password',
  authenticate,
  [
    body('current_password').notEmpty().withMessage('Current password is required'),
    body('new_password').isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
  ],
  validate,
  async (req, res, next) => {
    try {
      const { current_password, new_password } = req.body;
      const user = await get('SELECT * FROM users WHERE id = ?', [req.user.id]);

      const match = await bcrypt.compare(current_password, user.password);
      if (!match) {
        return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
      }

      const hashed = await bcrypt.hash(new_password, 12);
      await run(
        'UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [hashed, req.user.id]
      );

      res.json({ success: true, message: 'Password changed successfully.' });
    } catch (err) { next(err); }
  }
);

module.exports = router;
