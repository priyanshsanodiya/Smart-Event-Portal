// ============================================================
// server/routes/admin.js
// GET  /api/admin/stats   — dashboard KPIs
// GET  /api/admin/users   — all users list
// PUT  /api/admin/users/:id/role — change user role
// ============================================================

const express = require('express');
const { body } = require('express-validator');

const { get, all }                    = require('../config/database');
const { authenticate, requireAdmin }  = require('../middleware/auth');
const { validate }                    = require('../middleware/errorHandler');

const router = express.Router();

// All admin routes require auth + admin role
router.use(authenticate, requireAdmin);

// ── GET /api/admin/stats ──────────────────────────────────
router.get('/stats', async (req, res, next) => {
  try {
    const [
      eventsTotal,
      eventsActive,
      regsTotal,
      regsConfirmed,
      usersTotal,
      revenue,
      recentRegs,
      catBreakdown,
      monthlyRegs
    ] = await Promise.all([
      get('SELECT COUNT(*) AS count FROM events'),
      get("SELECT COUNT(*) AS count FROM events WHERE status = 'active'"),
      get('SELECT COUNT(*) AS count FROM registrations'),
      get("SELECT COUNT(*) AS count FROM registrations WHERE status = 'confirmed'"),
      get('SELECT COUNT(*) AS count FROM users'),
      get("SELECT COALESCE(SUM(e.price),0) AS total FROM registrations r JOIN events e ON r.event_id = e.id WHERE r.status = 'confirmed'"),
      all(`SELECT r.id, r.name, r.email, r.status, r.created_at,
                  e.title AS event_title
           FROM registrations r
           JOIN events e ON r.event_id = e.id
           ORDER BY r.created_at DESC LIMIT 10`),
      all(`SELECT e.category, COUNT(*) AS count
           FROM registrations r
           JOIN events e ON r.event_id = e.id
           WHERE r.status = 'confirmed'
           GROUP BY e.category`),
      all(`SELECT strftime('%Y-%m', created_at) AS month, COUNT(*) AS count
           FROM registrations
           WHERE status = 'confirmed'
           GROUP BY month
           ORDER BY month DESC LIMIT 6`)
    ]);

    res.json({
      success: true,
      stats: {
        events:       { total: eventsTotal.count, active: eventsActive.count },
        registrations:{ total: regsTotal.count, confirmed: regsConfirmed.count },
        users:        { total: usersTotal.count },
        revenue:      { total: revenue.total }
      },
      recent_registrations: recentRegs,
      category_breakdown:   catBreakdown,
      monthly_registrations: monthlyRegs.reverse()
    });
  } catch (err) { next(err); }
});

// ── GET /api/admin/users ──────────────────────────────────
router.get('/users', async (req, res, next) => {
  try {
    const { limit = 50, offset = 0, search } = req.query;

    let sql    = 'SELECT id, first_name, last_name, email, phone, role, created_at FROM users WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (first_name LIKE ? OR last_name LIKE ? OR email LIKE ?)';
      const q = `%${search}%`; params.push(q, q, q);
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const users    = await all(sql, params);
    const { total } = await get('SELECT COUNT(*) AS total FROM users');

    res.json({ success: true, total, users });
  } catch (err) { next(err); }
});

// ── PUT /api/admin/users/:id/role ─────────────────────────
router.put(
  '/users/:id/role',
  [body('role').isIn(['user', 'admin']).withMessage('Role must be user or admin')],
  validate,
  async (req, res, next) => {
    try {
      const user = await get('SELECT id FROM users WHERE id = ?', [req.params.id]);
      if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

      // Prevent removing your own admin rights
      if (req.params.id === req.user.id && req.body.role !== 'admin') {
        return res.status(400).json({ success: false, message: 'You cannot remove your own admin role.' });
      }

      await require('../config/database').run(
        'UPDATE users SET role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [req.body.role, req.params.id]
      );

      res.json({ success: true, message: `User role updated to ${req.body.role}.` });
    } catch (err) { next(err); }
  }
);

module.exports = router;
