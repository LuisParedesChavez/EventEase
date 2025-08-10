# EventEase — Event Management Web App (Node.js + SQLite)

A Node.js web application for managing events, bookings, and storing data in a SQLite database.

---

## Features
- Event listing and management
- Booking system
- SQL database integration

---

## What's inside
- `Server.js` — Main server entry point
- `package.json` — Project metadata and dependencies
- `config/SQLCon.js` — Database connection logic
- `EventEase.db` — Development SQLite database (ignored in Git by default)

---

## Requirements
- Node.js 18+
- npm

---

## Setup & Run (Windows PowerShell or CMD)

### 1) Install dependencies
```bash
npm install
```

### 2) (Optional) Reset or seed database
- Open `EventEase.db` with [DB Browser for SQLite](https://sqlitebrowser.org/) or any SQLite tool.
- Import a schema/seed file if available.

### 3) Start the server
```bash
npm start
```
or directly:
```bash
node Server.js
```

> The server typically runs at `http://localhost:3000` unless specified otherwise in the code.

---

## Notes
- `.gitignore` excludes `.db` files to keep the repo light — use SQL files to recreate the database if needed.
- Keep secrets in `.env` and **never** commit them to GitHub.
