// dao/UserDao.js
const db = require('../config/SQLCon');

class UserDao {
  // password is already hashed by the service layer
  async createUser(username, hashedPassword) {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO users (username, password) VALUES (?, ?)',
        [username, hashedPassword],
        function (err) {
          err ? reject(err) : resolve(this.lastID);
        }
      );
    });
  }

  async getUserByUsername(username) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM users WHERE username = ?',
        [username],
        (err, row) => (err ? reject(err) : resolve(row))
      );
    });
  }
}

module.exports = new UserDao();
