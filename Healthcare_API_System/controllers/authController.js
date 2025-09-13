const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/UserModel');
const Audit = require('../models/AuditModel');

exports.login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required.' });
  }

  try {
    const user = await User.findByUsername(username);

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      await Audit.log({ userId: user ? user.id : null, action: 'LOGIN_FAILURE', resource: 'auth', resourceId: null, status: 'failure', ipAddress: req.ip });
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { sub: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    
    await Audit.log({ userId: user.id, action: 'LOGIN_SUCCESS', resource: 'auth', resourceId: null, status: 'success', ipAddress: req.ip });
    res.status(200).json({
      access_token: token,
      expires_in: 3600
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during authentication.', error: error.message });
  }
};