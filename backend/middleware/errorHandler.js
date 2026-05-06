const logger = require('../config/logger');

function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  logger.error('Unhandled error', { status, message: err.message, path: req.path });
  res.status(status).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
}

module.exports = { errorHandler };
