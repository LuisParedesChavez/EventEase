// services/EventService.js
const db = require('../config/SQLCon');
const EventService = require('./EventService');

class TicketService {
  async getTypes(eventID) {
    return new Promise((res, rej) =>
      db.all(
        'SELECT ticketType, availability FROM tickets WHERE eventID = ?',
        [eventID],
        (e, rows) => (e ? rej(e) : res(rows))
      )
    );
  }

  async book({ username, eventID, ticketType, quantity }) {
    if (!eventID || !ticketType || !quantity || quantity <= 0)
      throw new Error('Bad input');

    const today = new Date().toISOString().slice(0, 10);
    const ev = await EventService.getById(eventID);
    if (!ev) throw new Error('Event not found');
    if (ev.date < today) throw new Error('Event passed');

    return new Promise((res, rej) => {
      db.serialize(() => {
        db.get(
          `SELECT availability, trim(ticketType) AS t
             FROM tickets
            WHERE eventID = ?
              AND lower(trim(ticketType)) = lower(?)`,
          [eventID, ticketType],
          (err, row) => {
            if (err) return rej(err);
            if (!row) return rej(new Error('Ticket type not found'));
            if (row.availability < quantity)
              return rej(new Error('Not enough tickets'));

            db.run('BEGIN');
            db.run(
              `UPDATE tickets
                  SET availability = availability - ?
                WHERE eventID = ?
                  AND lower(trim(ticketType)) = lower(?)`,
              [quantity, eventID, ticketType],
              err => {
                if (err) {
                  db.run('ROLLBACK');
                  return rej(err);
                }

                
                db.run(
                  `INSERT INTO bookings (username, eventID, ticketType, quantity)
                   VALUES (?, ?, ?, ?)`,
                  [username, eventID, row.t, quantity],
                  function (err) {
                    if (err) {
                      db.run('ROLLBACK');
                      return rej(err);
                    }
                    db.run('COMMIT', cErr =>
                      cErr ? rej(cErr) : res(this.lastID)
                    );
                  }
                );
              }
            );
          }
        );
      });
    });
  }
}

module.exports = new TicketService();
