const ClientModel = require('../models/Client');
const logger = require('../config/logger');

async function uploadFiles(req, res, next) {
  try {
    const { clientId } = req.params;
    if (!req.files?.length) return res.status(400).json({ error: 'No files uploaded' });

    const metas = req.files.map(f => ({
      originalName: f.originalname, storedName: f.filename,
      path: f.path, size: f.size, mimeType: f.mimetype,
      uploadedAt: new Date().toISOString(),
    }));

    for (const meta of metas) ClientModel.appendFile(clientId, meta);

    logger.info('Files uploaded', { clientId, count: metas.length });
    res.json({ message: 'Files uploaded', files: metas });
  } catch (err) { next(err); }
}

module.exports = { uploadFiles };
