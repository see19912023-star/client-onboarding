const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/clientController');
const uploadCtrl = require('../controllers/uploadController');
const { authenticate } = require('../middleware/auth');
const { requireActiveSub, requirePlan, checkSubmissionLimit } = require('../middleware/planGate');
const { upload } = require('../middleware/upload');

// ── Public routes — but ALL require an active paid subscription ──────────────

// Form submission: requires active sub + within monthly limit
router.post('/submit',
  requireActiveSub,
  checkSubmissionLimit,
  [
    body('first_name').trim().notEmpty().withMessage('First name required'),
    body('last_name').trim().notEmpty().withMessage('Last name required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('company').trim().notEmpty().withMessage('Company required'),
    body('services').notEmpty().withMessage('At least one service required'),
    body('budget_range').notEmpty().withMessage('Budget range required'),
    body('timeline').notEmpty().withMessage('Timeline required'),
    body('agreed_to_terms').equals('true').withMessage('You must agree to terms'),
  ],
  ctrl.submit
);

// Draft save/load: requires active sub
router.post('/draft', requireActiveSub, ctrl.saveDraft);
router.get('/draft',  requireActiveSub, ctrl.getDraft);

// File uploads: requires active sub (all paid plans include file uploads)
router.post('/:clientId/files',
  requireActiveSub,
  upload.array('files', 10),
  uploadCtrl.uploadFiles
);

// ── Admin routes — require JWT + active paid sub ─────────────────────────────

router.get('/',              authenticate, requireActiveSub, ctrl.list);
router.get('/stats',         authenticate, requireActiveSub, ctrl.stats);
router.get('/:id',           authenticate, requireActiveSub, ctrl.getOne);
router.patch('/:id/status',  authenticate, requireActiveSub, ctrl.updateStatus);
router.patch('/:id/notes',   authenticate, requireActiveSub, ctrl.updateNotes);
router.delete('/:id',        authenticate, requireActiveSub, ctrl.deleteClient);

module.exports = router;
