// server/index.js — Express app entry point
require('dotenv').config();

const express   = require('express');
const cors      = require('cors');
const helmet    = require('helmet');
const morgan    = require('morgan');
const path      = require('path');
const rateLimit = require('express-rate-limit');

const { initDatabase, get }      = require('./config/database');
const authRoutes                  = require('./routes/auth');
const eventRoutes                 = require('./routes/events');
const registrationRoutes          = require('./routes/registrations');
const adminRoutes                 = require('./routes/admin');
const { errorHandler, notFound }  = require('./middleware/errorHandler');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── CORS: allow all origins in production (Render), or specific origin in dev
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    // In production allow everything — Render serves frontend + backend from same domain
    if (process.env.NODE_ENV === 'production') return callback(null, true);
    // In dev, allow localhost
    const allowed = [
      process.env.CORS_ORIGIN,
      'http://localhost:3000',
      'http://localhost:5500',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:5500'
    ].filter(Boolean);
    if (allowed.includes(origin)) return callback(null, true);
    return callback(null, true); // allow all for simplicity
  },
  credentials: true
};

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors(corsOptions));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// ── Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500, // more generous for demo/production
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' }
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50, // more generous for demo logins
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts. Please try again in 15 minutes.' }
});

// ── API routes
app.use('/api',               apiLimiter);
app.use('/api/auth',          authLimiter, authRoutes);
app.use('/api/events',        eventRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/admin',         adminRoutes);

// ── Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'OK', env: process.env.NODE_ENV, time: new Date().toISOString() });
});

// ── Serve frontend static files
app.use(express.static(path.join(__dirname, '..')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'index.html'));
});

// ── Error handling
app.use(notFound);
app.use(errorHandler);

// ── Auto-seed on startup if DB is empty (critical for Render ephemeral filesystem)
async function autoSeedIfEmpty() {
  try {
    const userCount = await get('SELECT COUNT(*) AS count FROM users');
    if (userCount && userCount.count === 0) {
      console.log('🌱  Empty database detected — auto-seeding...');
      // Inline seed to avoid requiring separate file execution
      const { run } = require('./config/database');
      const bcrypt   = require('bcryptjs');
      const { v4: uuidv4 } = require('uuid');

      const adminId = uuidv4();
      const userId  = uuidv4();
      const adminPw = await bcrypt.hash('Admin@1234', 12);
      const userPw  = await bcrypt.hash('User@1234', 12);

      await run(
        `INSERT INTO users (id, first_name, last_name, email, password, role)
         VALUES (?, 'Admin', 'EventFlow', 'admin@eventflow.in', ?, 'admin')`,
        [adminId, adminPw]
      );
      await run(
        `INSERT INTO users (id, first_name, last_name, email, password, role)
         VALUES (?, 'Priya', 'Sharma', 'user@eventflow.in', ?, 'user')`,
        [userId, userPw]
      );

      const events = [
        ['AI Summit 2025: Future of Intelligence', 'technology', 'Explore the cutting edge of artificial intelligence with leading researchers.', '2025-08-14', '09:00', 'Bhopal Convention Centre, MP', 'TechMesh India', 1500, 500, '🤖'],
        ['StartupFest — Pitch & Network',          'business',   'Connect with investors and fellow founders. Pitch your startup on stage.',     '2025-09-02', '10:00', 'Indore Smart City Hub',           'Founder Circle',  800,  300, '🚀'],
        ['UX Design Bootcamp 2025',                'design',     'Intensive bootcamp covering Figma prototyping and modern UX methods.',          '2025-09-19', '08:30', 'Design Studio, Bhopal',           'DesignCraft',     2200, 80,  '🎨'],
        ['Women in Tech Conference',               'technology', 'Celebrating women in technology — talks, workshops, and networking.',           '2025-10-08', '09:30', 'Raj Bhavan Convention Hall',      'WiT India',       0,    400, '👩‍💻'],
        ['Digital Marketing Masterclass',          'business',   'Master SEO, content strategy, social media and paid advertising in 2025.',     '2025-10-22', '11:00', 'MP Nagar, Bhopal',                'GrowthLab',       1200, 150, '📱'],
        ['Wellness & Mindfulness Retreat',         'health',     'Full-day retreat with yoga, meditation, nutrition and forest therapy.',         '2025-11-05', '07:00', 'Kerwa Dam Resort, Bhopal',        'MindBody Co.',    3500, 60,  '🧘'],
      ];

      for (const [title, category, description, date, time, location, organiser, price, capacity, emoji] of events) {
        await run(
          `INSERT INTO events (id, title, category, description, date, time, location, organiser, price, capacity, emoji, status, created_by)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)`,
          [uuidv4(), title, category, description, date, time, location, organiser, price, capacity, emoji, adminId]
        );
      }

      console.log('✅  Auto-seed complete!');
      console.log('   Admin → admin@eventflow.in / Admin@1234');
      console.log('   User  → user@eventflow.in  / User@1234');
    }
  } catch (err) {
    console.error('Auto-seed error:', err.message);
  }
}

// ── Start server
async function start() {
  try {
    await initDatabase();
    await autoSeedIfEmpty();   // ← runs on every cold start, seeds only if empty
    app.listen(PORT, () => {
      console.log(`\n🚀  EventFlow running on port ${PORT}`);
      console.log(`   URL    → http://localhost:${PORT}`);
      console.log(`   Health → http://localhost:${PORT}/api/health\n`);
    });
  } catch (err) {
    console.error('❌  Failed to start server:', err);
    process.exit(1);
  }
}

start();

