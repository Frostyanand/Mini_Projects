// routes/userRoutes.js
const express = require('express');
const { createUser } = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const { body } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validation');
const router = express.Router();

const validRoles = ['Patient', 'Nurse', 'Doctor', 'Administrator'];

router.post(
    '/',
    body('username').isLength({ min: 3 }).withMessage('Username must be at least 3 characters.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
    body('role').isIn(validRoles).withMessage(`Role must be one of: ${validRoles.join(', ')}`),
    handleValidationErrors,
    authenticate,
    authorize(['Administrator']),
    createUser
);

module.exports = router;