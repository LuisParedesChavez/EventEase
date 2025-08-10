// routers/ticketsRouter.js
const express = require('express');
const TicketService = require('../services/TicketService');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/:eventID', async (req, res) => {
  try {
    const rows = await TicketService.getTypes(req.params.eventID);
    if (!rows.length) return res.status(404).json({ error: 'No tickets found' });
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/book', auth, async (req, res) => {
  try {
    const id = await TicketService.book({
      username: req.user.username,
      eventID:  req.body.eventID,
      ticketType: req.body.ticketType,
      quantity:   req.body.quantity
    });
    res.json({
      bookingID: id,
      eventID:   req.body.eventID,
      ticketType:req.body.ticketType,
      quantity:  req.body.quantity
    });
  } catch (e) {
    const code = /not found|ticket type/i.test(e.message) ? 404 :
                 /passed|enough tickets|Bad input/i.test(e.message) ? 400 : 500;
    res.status(code).json({ error: e.message });
  }
});

module.exports = router;
