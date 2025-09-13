const bcrypt = require('bcryptjs');
const User = require('../models/UserModel');
const Audit = require('../models/AuditModel');

exports.createUser = async (req, res) => {
  const { username, password, role } = req.body;
  const adminId = req.user ? req.user.id : null;

  try {
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const newUserId = await User.create({ username, password_hash, role });
    
    await Audit.log({ userId: adminId, action: 'CREATE_USER', resource: 'users', resourceId: newUserId, status: 'success', ipAddress: req.ip });
    res.status(201).json({ message: 'User created successfully.', userId: newUserId });
  } catch (error) {
     if (error.code === 'SQLITE_CONSTRAINT') {
        await Audit.log({ userId: adminId, action: 'CREATE_USER_FAILURE', resource: 'users', resourceId: null, status: 'failure', ipAddress: req.ip });
        return res.status(409).json({ message: 'Username already exists.' });
     }
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};