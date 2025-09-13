// routes/prescriptionRoutes.js
const express = require('express');
const { createPrescription } = require('../controllers/prescriptionController');
const { authenticate, authorize } = require('../middleware/auth');
const { body, param } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validation');
const router = express.Router();

router.post(
    '/:patient_id/prescriptions',
    param('patient_id').isInt().withMessage('Patient ID must be an integer.'),
    body('medication').notEmpty().isString(),
    body('dosage').notEmpty().isString(),
    handleValidationErrors,
    authenticate,
    authorize(['Doctor']),
    createPrescription
);

module.exports = router;