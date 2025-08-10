// services/EventService.js
const db = require('../config/SQLCon');

class EventService {
  listUpcoming(location) {
    const today = new Date().toISOString().slice(0, 10);
    let   sql   = 'SELECT * FROM events WHERE date >= ?';
    const args  = [today];

    if (location) {
      sql += ' AND lower(location) = lower(?)';
      args.push(location);
    }
    sql += ' ORDER BY date';

    return new Promise((res, rej) =>
      db.all(sql, args, (e, rows) => (e ? rej(e) : res(rows)))
    );
  }

  getById(id) {
    return new Promise((res, rej) =>
      db.get('SELECT * FROM events WHERE id = ?', [id], (e, row) =>
        e ? rej(e) : res(row)
      )
    );
  }
}

module.exports = new EventService();
