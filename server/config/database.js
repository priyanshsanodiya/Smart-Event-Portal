// ============================================================
// server/config/database.js
// SQLite database initialisation — creates all tables on startup
// Uses: sqlite3 (npm)
// ============================================================

const sqlite3 = require('sqlite3').verbose();
const path    = require('path');
require('dotenv').config();

const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, '..', 'database.sqlite');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('❌  Could not connect to SQLite database:', err.message);
    process.exit(1);
  }
  console.log(`✅  SQLite connected → ${DB_PATH}`);
});

// Enable foreign keys and WAL mode for better performance
db.serialize(() => {
  db.run('PRAGMA foreign_keys = ON');
  db.run('PRAGMA journal_mode = WAL');
});

// ── Schema ────────────────────────────────────────────────
function initDatabase() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {

      // Users table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id          TEXT PRIMARY KEY,
          first_name  TEXT NOT NULL,
          last_name   TEXT NOT NULL,
          email       TEXT UNIQUE NOT NULL,
          phone       TEXT,
          password    TEXT NOT NULL,
          role        TEXT NOT NULL DEFAULT 'user',
          created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Events table
      db.run(`
        CREATE TABLE IF NOT EXISTS events (
          id          TEXT PRIMARY KEY,
          title       TEXT NOT NULL,
          category    TEXT NOT NULL,
          description TEXT,
          date        TEXT NOT NULL,
          time        TEXT NOT NULL,
          location    TEXT NOT NULL,
          organiser   TEXT NOT NULL,
          price       REAL NOT NULL DEFAULT 0,
          capacity    INTEGER NOT NULL DEFAULT 100,
          emoji       TEXT DEFAULT '🎉',
          status      TEXT NOT NULL DEFAULT 'active',
          created_by  TEXT,
          created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (created_by) REFERENCES users(id)
        )
      `);

      // Registrations table
      db.run(`
        CREATE TABLE IF NOT EXISTS registrations (
          id          TEXT PRIMARY KEY,
          user_id     TEXT NOT NULL,
          event_id    TEXT NOT NULL,
          name        TEXT NOT NULL,
          email       TEXT NOT NULL,
          phone       TEXT,
          organisation TEXT,
          dietary     TEXT,
          status      TEXT NOT NULL DEFAULT 'confirmed',
          created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
          FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
          UNIQUE (user_id, event_id)
        )
      `, (err) => {
        if (err) reject(err);
        else {
          console.log('✅  Database schema ready');
          resolve();
        }
      });
    });
  });
}

// ── Helper: promisified db.run / db.get / db.all ──────────
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

module.exports = { db, initDatabase, run, get, all };
