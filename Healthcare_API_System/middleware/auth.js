// middleware/auth.js
const jwt = require('jsonwebtoken');
const { logAuditEvent } = require('../config/db');

// Middleware to verify JWT token
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication token required.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.sub, role: decoded.role }; // Attach user info to request
    next();
  } catch (error) {
    logAuditEvent(null, 'AUTHENTICATION_FAILURE', 'auth', null, 'failure', req.ip);
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

// Middleware factory for role-based authorization
const authorize = (allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      logAuditEvent(req.user.id, 'AUTHORIZATION_FAILURE', req.path, null, 'failure', req.ip);
      return res.status(403).json({ message: 'Forbidden: You do not have permission to perform this action.' });
    }
    next();
  };
};

module.exports = { authenticate, authorize };