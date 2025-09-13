const Prescription = require('../models/PrescriptionModel');
const Record = require('../models/RecordModel');
const Audit = require('../models/AuditModel');

exports.createPrescription = async (req, res) => {
  const { patient_id } = req.params;
  const { medication, dosage } = req.body;
  const { id: doctorId } = req.user;

  try {
    const record = await Record.findMostRecentByPatientId(patient_id);
    if (!record) {
        return res.status(404).json({ message: 'No medical record found for this patient to add a prescription to.' });
    }
    
    const newPrescriptionId = await Prescription.create({ 
      record_id: record.id, 
      doctor_id: doctorId, 
      medication, 
      dosage 
    });
    
    await Audit.log({ userId: doctorId, action: 'PRESCRIBE_MEDICATION', resource: 'prescriptions', resourceId: newPrescriptionId, status: 'success', ipAddress: req.ip });
    res.status(201).json({ message: 'Prescription created successfully.', prescriptionId: newPrescriptionId });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};