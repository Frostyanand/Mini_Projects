const { getDb } = require('../config/db');

class Record {
  static async create({ patient_id, status, data }) {
    const db = getDb();
    const dataString = data ? JSON.stringify(data) : null;
    const result = await db.run(
      'INSERT INTO medical_records (patient_id, status, data) VALUES (?, ?, ?)',
      [patient_id, status, dataString]
    );
    return result.lastID;
  }

  static async findByPatientId(patientId) {
    const db = getDb();
    const records = await db.all(
      `SELECT r.id, r.patient_id, r.status, r.data, r.created_at, 
             (SELECT json_group_array(json_object('medication', p.medication, 'dosage', p.dosage, 'prescribed_at', p.created_at)) 
              FROM prescriptions p WHERE p.record_id = r.id) as prescriptions
       FROM medical_records r 
       WHERE r.patient_id = ?`,
      [patientId]
    );
    // Parse the nested JSON strings back into objects
    records.forEach(record => {
        if (record.prescriptions) record.prescriptions = JSON.parse(record.prescriptions);
        if (record.data) record.data = JSON.parse(record.data);
    });
    return records;
  }
  
  static async findMostRecentByPatientId(patientId) {
    const db = getDb();
    return await db.get('SELECT id FROM medical_records WHERE patient_id = ? ORDER BY created_at DESC LIMIT 1', [patientId]);
  }

  static async updateStatus(patientId, status) {
    const db = getDb();
    const result = await db.run(
      'UPDATE medical_records SET status = ? WHERE patient_id = ?',
      [status, patientId]
    );
    return result.changes;
  }
}

module.exports = Record;