const Record = require('../models/RecordModel');
const Audit = require('../models/AuditModel');

exports.createMedicalRecord = async (req, res) => {
  const { patient_id, status, data } = req.body;
  const { id: requesterId } = req.user;

  try {
    const newRecordId = await Record.create({ patient_id, status, data });

    await Audit.log({ userId: requesterId, action: 'CREATE_RECORD', resource: 'medical_records', resourceId: newRecordId, status: 'success', ipAddress: req.ip });
    res.status(201).json({ message: 'Medical record created successfully.', recordId: newRecordId });
  } catch (error) {
    res.status(500).json({ message: 'Server error while creating medical record.', error: error.message });
  }
};

exports.getRecordById = async (req, res) => {
  const { patient_id } = req.params;
  const { id: requesterId, role: requesterRole } = req.user;

  try {
    if (requesterRole === 'Patient' && Number(patient_id) !== requesterId) {
      await Audit.log({ userId: requesterId, action: 'ACCESS_DENIED', resource: 'medical_records', resourceId: patient_id, status: 'failure', ipAddress: req.ip });
      return res.status(403).json({ message: 'Forbidden: You can only view your own medical records.' });
    }

    const records = await Record.findByPatientId(patient_id);

    if (records.length === 0) {
      return res.status(404).json({ message: 'No medical records found for this patient.' });
    }
    
    await Audit.log({ userId: requesterId, action: 'VIEW_RECORD', resource: 'medical_records', resourceId: patient_id, status: 'success', ipAddress: req.ip });
    res.status(200).json({ patient_id, records });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

exports.updatePatientStatus = async (req, res) => {
  const { patient_id } = req.params;
  const { status } = req.body;
  const { id: requesterId } = req.user;

  try {
    const changes = await Record.updateStatus(patient_id, status);

    if (changes === 0) {
        return res.status(404).json({ message: 'No record found for this patient to update.' });
    }

    await Audit.log({ userId: requesterId, action: 'UPDATE_STATUS', resource: 'medical_records', resourceId: patient_id, status: 'success', ipAddress: req.ip });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};