// routers/eventsRouter.js
const express = require('express');
const EventService = require('../services/EventService');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const rows = await EventService.listUpcoming(req.query.location);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
