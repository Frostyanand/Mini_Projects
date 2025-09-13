const { getDb } = require('../config/db');

class Audit {
  static async log({ userId, action, resource, resourceId, status, ipAddress }) {
    try {
      const db = getDb();
      await db.run(
        'INSERT INTO audit_logs (user_id, action, resource, resource_id, status, ip_address) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, action, resource, resourceId, status, ipAddress]
      );
    } catch (error) {
      console.error('Failed to write to audit log:', error);
    }
  }
}

module.exports = Audit;