// ============================================================
// server/routes/registrations.js
// POST   /api/registrations           — register for an event
// GET    /api/registrations/my        — my registrations (auth)
// GET    /api/registrations/:id       — single registration
// DELETE /api/registrations/:id       — cancel registration
// GET    /api/registrations           — all registrations (admin)
// ============================================================

const express = require('express');
const { body } = require('express-validator'); // npm: express-validator
const { v4: uuidv4 } = require('uuid');        // npm: uuid

const { run, get, all }                   = require('../config/database');
const { authenticate, requireAdmin }       = require('../middleware/auth');
const { validate }                         = require('../middleware/errorHandler');

const router = express.Router();

// ── POST /api/registrations ───────────────────────────────
router.post(
  '/',
  authenticate,
  [
    body('event_id').notEmpty().withMessage('Event ID is required'),
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('phone').optional().trim(),
    body('organisation').optional().trim(),
    body('dietary').optional().trim()
  ],
  validate,
  async (req, res, next) => {
    try {
      const { event_id, name, email, phone, organisation, dietary } = req.body;

      // 1. Check event exists and is active
      const ev = await get(
        "SELECT * FROM events WHERE id = ? AND status = 'active'",
        [event_id]
      );
      if (!ev) {
        return res.status(404).json({ success: false, message: 'Event not found or not accepting registrations.' });
      }

      // 2. Check for duplicate registration
      const existing = await get(
        "SELECT id FROM registrations WHERE user_id = ? AND event_id = ? AND status != 'cancelled'",
        [req.user.id, event_id]
      );
      if (existing) {
        return res.status(409).json({ success: false, message: 'You are already registered for this event.' });
      }

      // 3. Check capacity
      const countRow = await get(
        "SELECT COUNT(*) AS count FROM registrations WHERE event_id = ? AND status != 'cancelled'",
        [event_id]
      );
      if (countRow.count >= ev.capacity) {
        return res.status(400).json({ success: false, message: 'This event is fully booked.' });
      }

      // 4. Create registration
      const id = 'EF-' + uuidv4().substring(0, 8).toUpperCase();
      await run(
        `INSERT INTO registrations (id, user_id, event_id, name, email, phone, organisation, dietary, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')`,
        [id, req.user.id, event_id, name, email, phone || null, organisation || null, dietary || null]
      );

      const reg = await get(
        `SELECT r.*, e.title AS event_title, e.date AS event_date, e.time AS event_time,
                e.location AS event_location, e.emoji AS event_emoji, e.price AS event_price
         FROM registrations r
         JOIN events e ON r.event_id = e.id
         WHERE r.id = ?`,
        [id]
      );

      res.status(201).json({
        success: true,
        message: 'Registration confirmed!',
        registration: reg
      });
    } catch (err) { next(err); }
  }
);

// ── GET /api/registrations/my ─────────────────────────────
router.get('/my', authenticate, async (req, res, next) => {
  try {
    const regs = await all(
      `SELECT r.*, e.title AS event_title, e.date AS event_date, e.time AS event_time,
              e.location AS event_location, e.emoji AS event_emoji, e.price AS event_price,
              e.category AS event_category, e.organiser AS event_organiser
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, registrations: regs });
  } catch (err) { next(err); }
});

// ── GET /api/registrations/:id ────────────────────────────
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const reg = await get(
      `SELECT r.*, e.title AS event_title, e.date AS event_date, e.time AS event_time,
              e.location AS event_location, e.emoji AS event_emoji, e.price AS event_price
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       WHERE r.id = ?`,
      [req.params.id]
    );

    if (!reg) {
      return res.status(404).json({ success: false, message: 'Registration not found.' });
    }

    // Users can only see their own registrations; admins can see all
    if (reg.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.json({ success: true, registration: reg });
  } catch (err) { next(err); }
});

// ── DELETE /api/registrations/:id  (cancel) ───────────────
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const reg = await get(
      'SELECT * FROM registrations WHERE id = ?',
      [req.params.id]
    );

    if (!reg) {
      return res.status(404).json({ success: false, message: 'Registration not found.' });
    }

    if (reg.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    if (reg.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Registration is already cancelled.' });
    }

    await run(
      "UPDATE registrations SET status = 'cancelled' WHERE id = ?",
      [req.params.id]
    );

    res.json({ success: true, message: 'Registration cancelled successfully.' });
  } catch (err) { next(err); }
});

// ── GET /api/registrations  (admin only) ──────────────────
router.get('/', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { limit = 50, offset = 0, event_id, status } = req.query;

    let sql    = `SELECT r.*, e.title AS event_title, u.first_name, u.last_name
                  FROM registrations r
                  JOIN events e ON r.event_id = e.id
                  JOIN users  u ON r.user_id  = u.id
                  WHERE 1=1`;
    const params = [];

    if (event_id) { sql += ' AND r.event_id = ?'; params.push(event_id); }
    if (status)   { sql += ' AND r.status = ?';   params.push(status);   }

    sql += ' ORDER BY r.created_at DESC LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const regs = await all(sql, params);

    const totalRow = await get('SELECT COUNT(*) AS total FROM registrations', []);

    res.json({ success: true, total: totalRow.total, registrations: regs });
  } catch (err) { next(err); }
});

module.exports = router;
