// services/UserService.js
const UserDao = require('../dao/UserDao');
const bcrypt  = require('bcrypt');
const jwt     = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'dev_secret';

class UserService {
  async register(username, password) {
    if (password.length < 6) throw new Error('Weak password');

    const exists = await UserDao.getUserByUsername(username);
    if (exists) throw new Error('Username already exists');

    const hash = await bcrypt.hash(password, 10);
    return UserDao.createUser(username, hash);
  }

  async login(username, password) {
    const user = await UserDao.getUserByUsername(username);
    if (!user) throw new Error('User not found');

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) throw new Error('Incorrect password');

    const token = jwt.sign(
      { id: user.id, username: user.username },
      SECRET,
      { expiresIn: '1h' }
    );

    return { token, user };
  }
}

module.exports = new UserService();
