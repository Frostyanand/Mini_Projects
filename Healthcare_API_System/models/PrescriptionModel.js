const { getDb } = require('../config/db');

class Prescription {
  static async create({ record_id, doctor_id, medication, dosage }) {
    const db = getDb();
    const result = await db.run(
      'INSERT INTO prescriptions (record_id, doctor_id, medication, dosage) VALUES (?, ?, ?, ?)',
      [record_id, doctor_id, medication, dosage]
    );
    return result.lastID;
  }
}

module.exports = Prescription;