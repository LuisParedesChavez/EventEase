// config/SQLCon.js
const sqlite3 = require('sqlite3').verbose();
const path    = require('path');

const dbPath = path.resolve(__dirname, '../EventEase.db');
console.log('Using database at:', dbPath);

// OPEN_READWRITE lets the app fail fast if the DB file is missing
const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READWRITE, err => {
  if (err) {
    console.error(' Database connection failed:', err.message);
  } else {
    console.log(' Connected to EventEase.db');

    /* Enforce relational integrity (prevents orphaned bookings, etc.) */
    db.run('PRAGMA foreign_keys = ON');
  }
});

module.exports = db;
