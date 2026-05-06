const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const AdminModel = require('../models/Admin');
const SubscriptionModel = require('../models/Subscription');
const logger = require('../config/logger');

async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    const admin = AdminModel.findByEmail(email);
    if (!admin || !(await bcrypt.compare(password, admin.password)))
      return res.status(401).json({ error: 'Invalid credentials' });

    const sub = SubscriptionModel.findByAdminId(admin.id);
    const token = jwt.sign(
      { id: admin.id, email: admin.email, name: admin.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    logger.info('Admin logged in', { email });
    res.json({ token, admin: { id: admin.id, email: admin.email, name: admin.name }, subscription: sub });
  } catch (err) { next(err); }
}

function me(req, res) {
  const sub = SubscriptionModel.findByAdminId(req.admin.id);
  res.json({ admin: req.admin, subscription: sub });
}

module.exports = { login, me };
