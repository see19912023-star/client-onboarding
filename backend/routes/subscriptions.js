const router = require('express').Router();
const ctrl = require('../controllers/subscriptionController');
const { authenticate } = require('../middleware/auth');

// Always public
router.get('/plans',  ctrl.getPlans);
router.get('/status', ctrl.getPublicStatus); // used by the form page to check if tool is live

// Stripe webhook — raw body, before express.json()
router.post('/webhook', ctrl.handleWebhook);

// Protected
router.get('/current',   authenticate, ctrl.getCurrent);
router.post('/checkout', authenticate, ctrl.createCheckout);
router.post('/portal',   authenticate, ctrl.openPortal);

module.exports = router;
