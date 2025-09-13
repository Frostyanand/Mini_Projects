// routes/recordRoutes.js
const express = require('express');
const { getRecordById, updatePatientStatus, createMedicalRecord } = require('../controllers/recordsController');
const { authenticate, authorize } = require('../middleware/auth');
const { body, param } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validation');
const router = express.Router();

router.get(
    '/:patient_id',
    param('patient_id').isInt().withMessage('Patient ID must be an integer.'),
    handleValidationErrors,
    authenticate,
    authorize(['Patient', 'Nurse', 'Doctor']),
    getRecordById
);
router.post(
    '/',
    body('patient_id').isInt().withMessage('A valid patient_id is required.'),
    body('status').optional().isString(),
    body('data').optional().isObject(),
    handleValidationErrors,
    authenticate,
    authorize(['Nurse', 'Doctor']), // Only Nurses and Doctors can create records
    createMedicalRecord
);
router.patch(
    '/:patient_id/status',
    param('patient_id').isInt().withMessage('Patient ID must be an integer.'),
    body('status').notEmpty().isString().withMessage('Status is required and must be a string.'),
    handleValidationErrors,
    authenticate,
    authorize(['Nurse', 'Doctor']),
    updatePatientStatus
);

module.exports = router;