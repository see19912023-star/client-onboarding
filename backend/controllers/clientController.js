const { validationResult } = require('express-validator');
const ClientModel = require('../models/Client');
const { sendNewClientNotification, sendClientConfirmation } = require('../services/emailService');
const logger = require('../config/logger');

async function submit(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { first_name, last_name, email, phone, company, job_title,
            services, budget_range, timeline, project_desc,
            agreed_to_terms, signature_name } = req.body;

    const client = ClientModel.create({
      first_name, last_name, email, phone, company, job_title,
      services: Array.isArray(services) ? services : JSON.parse(services || '[]'),
      budget_range, timeline, project_desc,
      agreed_to_terms: agreed_to_terms === true || agreed_to_terms === 'true',
      signature_name, is_draft: false,
    });

    sendNewClientNotification(client).catch(() => {});
    sendClientConfirmation(client).catch(() => {});

    logger.info('New client submitted', { id: client.id, email });
    res.status(201).json({ message: 'Onboarding submitted successfully', clientId: client.id });
  } catch (err) { next(err); }
}

async function saveDraft(req, res, next) {
  try {
    const { email, draft_data, draft_step } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });
    const draft = ClientModel.saveDraft({ email, draft_data, draft_step });
    res.json({ message: 'Draft saved', draftId: draft.id });
  } catch (err) { next(err); }
}

async function getDraft(req, res, next) {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ error: 'Email required' });
    const draft = ClientModel.findDraftByEmail(email);
    if (!draft) return res.status(404).json({ error: 'No draft found' });
    res.json({ draft });
  } catch (err) { next(err); }
}

async function list(req, res, next) {
  try {
    const { search = '', status = '', page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const result = ClientModel.findAll({ search, status, limit: parseInt(limit), offset });
    res.json(result);
  } catch (err) { next(err); }
}

async function getOne(req, res, next) {
  try {
    const client = ClientModel.findById(req.params.id);
    if (!client) return res.status(404).json({ error: 'Client not found' });
    res.json({ client });
  } catch (err) { next(err); }
}

async function updateStatus(req, res, next) {
  try {
    const { status } = req.body;
    const VALID = ['New', 'In Progress', 'Completed'];
    if (!VALID.includes(status)) return res.status(400).json({ error: `status must be one of: ${VALID.join(', ')}` });
    const client = ClientModel.updateStatus(req.params.id, status);
    if (!client) return res.status(404).json({ error: 'Not found' });
    res.json({ client });
  } catch (err) { next(err); }
}

async function updateNotes(req, res, next) {
  try {
    const client = ClientModel.updateNotes(req.params.id, req.body.notes);
    if (!client) return res.status(404).json({ error: 'Not found' });
    res.json({ client });
  } catch (err) { next(err); }
}

async function stats(req, res, next) {
  try { res.json({ stats: ClientModel.stats() }); }
  catch (err) { next(err); }
}

async function deleteClient(req, res, next) {
  try { ClientModel.delete(req.params.id); res.json({ message: 'Deleted' }); }
  catch (err) { next(err); }
}

module.exports = { submit, saveDraft, getDraft, list, getOne, updateStatus, updateNotes, stats, deleteClient };
