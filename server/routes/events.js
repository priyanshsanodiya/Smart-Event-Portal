// ============================================================
// server/routes/events.js
// GET    /api/events          — list all events (+ filters)
// GET    /api/events/:id      — single event detail
// POST   /api/events          — create event (admin)
// PUT    /api/events/:id      — update event (admin)
// DELETE /api/events/:id      — delete event (admin)
// GET    /api/events/:id/registrations — list registrations (admin)
// ============================================================

const express  = require('express');
const { body, query } = require('express-validator'); // npm: express-validator
const { v4: uuidv4 }  = require('uuid');              // npm: uuid

const { run, get, all }           = require('../config/database');
const { authenticate, requireAdmin, optionalAuth } = require('../middleware/auth');
const { validate }                = require('../middleware/errorHandler');

const router = express.Router();

// ── Helper: get registration count for an event ───────────
async function getRegisteredCount(eventId) {
  const row = await get(
    "SELECT COUNT(*) AS count FROM registrations WHERE event_id = ? AND status != 'cancelled'",
    [eventId]
  );
  return row?.count || 0;
}

// ── GET /api/events ───────────────────────────────────────
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { category, search, status = 'active', limit = 50, offset = 0 } = req.query;

    let sql    = 'SELECT * FROM events WHERE 1=1';
    const params = [];

    if (status !== 'all') {
      sql += ' AND status = ?';
      params.push(status);
    }
    if (category && category !== 'all') {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (search) {
      sql += ' AND (title LIKE ? OR location LIKE ? OR organiser LIKE ?)';
      const q = `%${search}%`;
      params.push(q, q, q);
    }

    sql += ' ORDER BY date ASC LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const events = await all(sql, params);

    // Attach registered count to each event
    const enriched = await Promise.all(
      events.map(async (ev) => ({
        ...ev,
        registered_count: await getRegisteredCount(ev.id)
      }))
    );

    // Total count (for pagination)
    let countSql    = 'SELECT COUNT(*) AS total FROM events WHERE 1=1';
    const cParams   = [];
    if (status !== 'all') { countSql += ' AND status = ?'; cParams.push(status); }
    if (category && category !== 'all') { countSql += ' AND category = ?'; cParams.push(category); }
    if (search) {
      countSql += ' AND (title LIKE ? OR location LIKE ? OR organiser LIKE ?)';
      const q = `%${search}%`; cParams.push(q, q, q);
    }
    const { total } = await get(countSql, cParams);

    res.json({ success: true, total, events: enriched });
  } catch (err) { next(err); }
});

// ── GET /api/events/:id ───────────────────────────────────
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const ev = await get('SELECT * FROM events WHERE id = ?', [req.params.id]);
    if (!ev) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    const registered_count = await getRegisteredCount(ev.id);

    // If authenticated, check if user is already registered
    let user_registered = false;
    if (req.user) {
      const reg = await get(
        "SELECT id FROM registrations WHERE user_id = ? AND event_id = ? AND status != 'cancelled'",
        [req.user.id, ev.id]
      );
      user_registered = !!reg;
    }

    res.json({ success: true, event: { ...ev, registered_count, user_registered } });
  } catch (err) { next(err); }
});

// ── POST /api/events  (admin only) ───────────────────────
router.post(
  '/',
  authenticate, requireAdmin,
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('category').isIn(['technology','business','design','health']).withMessage('Invalid category'),
    body('date').notEmpty().withMessage('Date is required'),
    body('time').notEmpty().withMessage('Time is required'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    body('organiser').trim().notEmpty().withMessage('Organiser is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('capacity').isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
    body('description').optional().trim(),
    body('emoji').optional().trim()
  ],
  validate,
  async (req, res, next) => {
    try {
      const { title, category, description, date, time, location, organiser, price, capacity, emoji } = req.body;
      const id = uuidv4();

      await run(
        `INSERT INTO events (id, title, category, description, date, time, location, organiser, price, capacity, emoji, status, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)`,
        [id, title, category, description || '', date, time, location, organiser, price, capacity, emoji || '🎉', req.user.id]
      );

      const ev = await get('SELECT * FROM events WHERE id = ?', [id]);
      res.status(201).json({ success: true, message: 'Event created.', event: { ...ev, registered_count: 0 } });
    } catch (err) { next(err); }
  }
);

// ── PUT /api/events/:id  (admin only) ────────────────────
router.put(
  '/:id',
  authenticate, requireAdmin,
  [
    body('title').optional().trim().notEmpty(),
    body('category').optional().isIn(['technology','business','design','health']),
    body('date').optional().notEmpty(),
    body('time').optional().notEmpty(),
    body('location').optional().trim().notEmpty(),
    body('price').optional().isFloat({ min: 0 }),
    body('capacity').optional().isInt({ min: 1 }),
    body('status').optional().isIn(['active','cancelled','completed'])
  ],
  validate,
  async (req, res, next) => {
    try {
      const ev = await get('SELECT id FROM events WHERE id = ?', [req.params.id]);
      if (!ev) return res.status(404).json({ success: false, message: 'Event not found.' });

      const allowed = ['title','category','description','date','time','location','organiser','price','capacity','emoji','status'];
      const fields  = [], values = [];
      allowed.forEach(f => {
        if (req.body[f] !== undefined) { fields.push(`${f} = ?`); values.push(req.body[f]); }
      });

      if (!fields.length) return res.status(400).json({ success: false, message: 'No fields to update.' });

      fields.push('updated_at = CURRENT_TIMESTAMP');
      values.push(req.params.id);

      await run(`UPDATE events SET ${fields.join(', ')} WHERE id = ?`, values);
      const updated = await get('SELECT * FROM events WHERE id = ?', [req.params.id]);
      const registered_count = await getRegisteredCount(req.params.id);

      res.json({ success: true, message: 'Event updated.', event: { ...updated, registered_count } });
    } catch (err) { next(err); }
  }
);

// ── DELETE /api/events/:id  (admin only) ─────────────────
router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const ev = await get('SELECT id FROM events WHERE id = ?', [req.params.id]);
    if (!ev) return res.status(404).json({ success: false, message: 'Event not found.' });

    await run('DELETE FROM events WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Event deleted.' });
  } catch (err) { next(err); }
});

// ── GET /api/events/:id/registrations  (admin only) ──────
router.get('/:id/registrations', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const ev = await get('SELECT id, title FROM events WHERE id = ?', [req.params.id]);
    if (!ev) return res.status(404).json({ success: false, message: 'Event not found.' });

    const regs = await all(
      `SELECT r.*, u.first_name, u.last_name
       FROM registrations r
       JOIN users u ON r.user_id = u.id
       WHERE r.event_id = ?
       ORDER BY r.created_at DESC`,
      [req.params.id]
    );

    res.json({ success: true, event: ev, registrations: regs });
  } catch (err) { next(err); }
});

module.exports = router;
