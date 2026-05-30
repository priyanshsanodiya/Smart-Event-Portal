// ============================================================
// server/seed.js
// Run once to populate the database with sample data:
//   node server/seed.js
//
// Creates:
//   Admin user  → admin@eventflow.in  / Admin@1234
//   Sample user → user@eventflow.in   / User@1234
//   6 sample events
// ============================================================

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { initDatabase, run, get } = require('./config/database');

const ADMIN_EMAIL = 'admin@eventflow.in';
const USER_EMAIL  = 'user@eventflow.in';

const sampleEvents = [
  {
    title: 'AI Summit 2025: Future of Intelligence',
    category: 'technology',
    description: 'Explore the cutting edge of artificial intelligence with leading researchers and industry pioneers.',
    date: '2025-08-14',
    time: '09:00',
    location: 'Bhopal Convention Centre, MP',
    organiser: 'TechMesh India',
    price: 1500,
    capacity: 500,
    emoji: '🤖'
  },
  {
    title: 'StartupFest — Pitch & Network',
    category: 'business',
    description: 'Connect with investors, mentors, and fellow founders. Pitch your startup on the main stage.',
    date: '2025-09-02',
    time: '10:00',
    location: 'Indore Smart City Hub',
    organiser: 'Founder Circle',
    price: 800,
    capacity: 300,
    emoji: '🚀'
  },
  {
    title: 'UX Design Bootcamp 2025',
    category: 'design',
    description: 'Two-day intensive bootcamp covering modern UX methods, Figma prototyping, and user research.',
    date: '2025-09-19',
    time: '08:30',
    location: 'Design Studio, Bhopal',
    organiser: 'DesignCraft',
    price: 2200,
    capacity: 80,
    emoji: '🎨'
  },
  {
    title: 'Women in Tech Conference',
    category: 'technology',
    description: 'Celebrating and empowering women in technology — talks, workshops, and networking sessions.',
    date: '2025-10-08',
    time: '09:30',
    location: 'Raj Bhavan Convention Hall',
    organiser: 'WiT India',
    price: 0,
    capacity: 400,
    emoji: '👩‍💻'
  },
  {
    title: 'Digital Marketing Masterclass',
    category: 'business',
    description: 'Master SEO, content strategy, social media marketing, and paid advertising in 2025.',
    date: '2025-10-22',
    time: '11:00',
    location: 'MP Nagar, Bhopal',
    organiser: 'GrowthLab',
    price: 1200,
    capacity: 150,
    emoji: '📱'
  },
  {
    title: 'Wellness & Mindfulness Retreat',
    category: 'health',
    description: 'A full-day retreat with yoga, meditation, nutrition workshops, and forest therapy sessions.',
    date: '2025-11-05',
    time: '07:00',
    location: 'Kerwa Dam Resort, Bhopal',
    organiser: 'MindBody Co.',
    price: 3500,
    capacity: 60,
    emoji: '🧘'
  }
];

async function seed() {
  try {
    await initDatabase();
    console.log('\n🌱  Seeding database...\n');

    // ── Admin user ─────────────────────────────────────────
    let admin = await get('SELECT id FROM users WHERE email = ?', [ADMIN_EMAIL]);
    if (!admin) {
      const adminId = uuidv4();
      const hash    = await bcrypt.hash('Admin@1234', 12);
      await run(
        `INSERT INTO users (id, first_name, last_name, email, password, role)
         VALUES (?, 'Admin', 'EventFlow', ?, ?, 'admin')`,
        [adminId, ADMIN_EMAIL, hash]
      );
      admin = { id: adminId };
      console.log(`✅  Admin created  → ${ADMIN_EMAIL}  /  Admin@1234`);
    } else {
      console.log(`ℹ️   Admin already exists → ${ADMIN_EMAIL}`);
    }

    // ── Sample user ────────────────────────────────────────
    let sampleUser = await get('SELECT id FROM users WHERE email = ?', [USER_EMAIL]);
    if (!sampleUser) {
      const userId = uuidv4();
      const hash   = await bcrypt.hash('User@1234', 12);
      await run(
        `INSERT INTO users (id, first_name, last_name, email, password, role)
         VALUES (?, 'Priya', 'Sharma', ?, ?, 'user')`,
        [userId, USER_EMAIL, hash]
      );
      sampleUser = { id: userId };
      console.log(`✅  Sample user created → ${USER_EMAIL}  /  User@1234`);
    } else {
      console.log(`ℹ️   Sample user already exists → ${USER_EMAIL}`);
    }

    // ── Events ─────────────────────────────────────────────
    let created = 0;
    for (const ev of sampleEvents) {
      const exists = await get('SELECT id FROM events WHERE title = ?', [ev.title]);
      if (!exists) {
        const id = uuidv4();
        await run(
          `INSERT INTO events (id, title, category, description, date, time, location, organiser, price, capacity, emoji, status, created_by)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)`,
          [id, ev.title, ev.category, ev.description, ev.date, ev.time, ev.location, ev.organiser, ev.price, ev.capacity, ev.emoji, admin.id]
        );
        created++;
      }
    }
    console.log(`✅  ${created} event(s) created  (${sampleEvents.length - created} already existed)`);

    console.log('\n🎉  Seeding complete!\n');
    console.log('   Admin login  → admin@eventflow.in  /  Admin@1234');
    console.log('   User  login  → user@eventflow.in   /  User@1234\n');
    process.exit(0);
  } catch (err) {
    console.error('❌  Seed failed:', err);
    process.exit(1);
  }
}

seed();
