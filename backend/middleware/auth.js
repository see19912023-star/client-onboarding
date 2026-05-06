const jwt = require('jsonwebtoken');
const SubscriptionModel = require('../models/Subscription');
const logger = require('../config/logger');

// Verify JWT and attach admin + subscription to req
function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer '))
    return res.status(401).json({ error: 'Unauthorized: no token' });

  try {
    const payload = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    req.admin = payload;

    // Attach subscription (cached on the token payload if present, else DB lookup)
    const sub = SubscriptionModel.findByAdminId(payload.id);
    req.subscription = sub || { plan: 'starter', status: 'active' };

    next();
  } catch (err) {
    logger.warn('Invalid JWT', { error: err.message });
    return res.status(401).json({ error: 'Unauthorized: invalid or expired token' });
  }
}

module.exports = { authenticate };
