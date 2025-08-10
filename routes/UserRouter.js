// routes/UserRouter.js
const express = require('express');
const UserService = require('../services/UserService');
const auth = require('../middleware/authMiddleware');
const db = require('../config/SQLCon');

const router = express.Router();

/* register */
router.post('/register', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password)
    return res.status(400).json({ error: 'Missing fields' });

  try {
    await UserService.register(username, password);
    res.status(201).json({ message: 'Registered' });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

/* login */
router.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password)
    return res.status(400).json({ error: 'Missing fields' });

  try {
    const data = await UserService.login(username, password); // { token, user }
    res.json(data);
  } catch (e) {
    res.status(401).json({ error: e.message });
  }
});

/* user bookings */
router.get('/me/bookings', auth, (req, res) => {
  const sql = `
    SELECT b.id,
           e.name        AS eventName,
           e.location,
           e.date,
           b.ticketType,
           b.quantity
      FROM bookings b
      JOIN events   e ON e.id = b.eventID
     WHERE b.username = ?
     ORDER BY b.id DESC
  `;
  db.all(sql, [req.user.username], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ username: req.user.username, bookings: rows });
  });
});

module.exports = router;
