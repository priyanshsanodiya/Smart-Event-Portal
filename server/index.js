// ============================================================
// server/index.js  —  Express app entry point
//
// npm packages used:
//   express            — HTTP framework
//   cors               — Cross-Origin Resource Sharing
//   helmet             — Security headers
//   morgan             — HTTP request logger
//   dotenv             — Load .env variables
//   express-rate-limit — Rate limiting
// ============================================================

require('dotenv').config();

const express     = require('express');
const cors        = require('cors');
const helmet      = require('helmet');
const morgan      = require('morgan');
const path        = require('path');
const rateLimit   = require('express-rate-limit');

const { initDatabase }           = require('./config/database');
const authRoutes                  = require('./routes/auth');
const eventRoutes                 = require('./routes/events');
const registrationRoutes          = require('./routes/registrations');
const adminRoutes                 = require('./routes/admin');
const { errorHandler, notFound }  = require('./middleware/errorHandler');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Security & utility middleware ─────────────────────────
app.use(helmet({
  contentSecurityPolicy: false // disabled so inline scripts in index.html work
}));

app.use(cors({
  origin:      process.env.CORS_ORIGIN || '*',
  credentials: true
}));

app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// ── Rate limiting ─────────────────────────────────────────
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,                   // stricter limit for auth endpoints
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts. Please try again in 15 minutes.' }
});

// ── API routes ────────────────────────────────────────────
app.use('/api',                  apiLimiter);
app.use('/api/auth',             authLimiter, authRoutes);
app.use('/api/events',           eventRoutes);
app.use('/api/registrations',    registrationRoutes);
app.use('/api/admin',            adminRoutes);

// ── Health check ──────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status:  'OK',
    env:     process.env.NODE_ENV,
    time:    new Date().toISOString()
  });
});

// ── Serve frontend static files ───────────────────────────
// All non-API requests serve the frontend from the project root
app.use(express.static(path.join(__dirname, '..')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'index.html'));
});

// ── Error handling (must be last) ─────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Start server ──────────────────────────────────────────
async function start() {
  try {
    await initDatabase();
    app.listen(PORT, () => {
      console.log('\n🚀  EventFlow server running!');
      console.log(`   URL     → http://localhost:${PORT}`);
      console.log(`   API     → http://localhost:${PORT}/api`);
      console.log(`   Health  → http://localhost:${PORT}/api/health`);
      console.log(`   Env     → ${process.env.NODE_ENV}\n`);
      if (process.env.NODE_ENV !== 'production') {
        console.log('   Tip: run  npm run seed  to add sample data\n');
      }
    });
  } catch (err) {
    console.error('❌  Failed to start server:', err);
    process.exit(1);
  }
}

start();
