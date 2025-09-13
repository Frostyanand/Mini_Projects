const { getDb } = require('../config/db');

class User {
  static async create({ username, password_hash, role }) {
    const db = getDb();
    const result = await db.run(
      'INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)',
      [username, password_hash, role]
    );
    return result.lastID;
  }

  static async findByUsername(username) {
    const db = getDb();
    return await db.get('SELECT * FROM users WHERE username = ?', [username]);
  }
}

module.exports = User;