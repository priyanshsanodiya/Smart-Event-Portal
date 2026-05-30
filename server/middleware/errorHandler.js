// ============================================================
// server/middleware/errorHandler.js
// Centralised error handler + request validation helper
// Uses: express-validator (npm)
// ============================================================

const { validationResult } = require('express-validator');

// ── Validation result checker ─────────────────────────────
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg }))
    });
  }
  next();
}

// ── Global error handler (register LAST in app.js) ────────
function errorHandler(err, req, res, next) {  // eslint-disable-line no-unused-vars
  console.error('Unhandled error:', err);

  // SQLite unique constraint violation
  if (err.message && err.message.includes('UNIQUE constraint failed')) {
    const field = err.message.split('.')[1] || 'field';
    return res.status(409).json({
      success: false,
      message: `A record with that ${field} already exists.`
    });
  }

  const status  = err.statusCode || err.status || 500;
  const message = err.message    || 'Internal server error';
  res.status(status).json({ success: false, message });
}

// ── 404 handler ───────────────────────────────────────────
function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`
  });
}

module.exports = { validate, errorHandler, notFound };
