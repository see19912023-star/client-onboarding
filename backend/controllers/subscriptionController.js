const SubscriptionModel = require('../models/Subscription');
const AdminModel = require('../models/Admin');
const { createCheckoutSession, createPortalSession, processWebhookEvent } = require('../services/stripeService');
const { sendSubscriptionConfirmation } = require('../services/emailService');
const { getPublicPlans, getPlan, isPaidPlan } = require('../config/plans');
const logger = require('../config/logger');

// GET /api/subscriptions/plans — always public (pricing page)
function getPlans(req, res) {
  res.json({ plans: getPublicPlans() });
}

// GET /api/subscriptions/current — authenticated
function getCurrent(req, res) {
  const sub = SubscriptionModel.findByAdminId(req.admin.id);
  res.json({ subscription: sub });
}

// GET /api/subscriptions/status — PUBLIC endpoint the frontend form uses to check
// whether the tool is live (active paid subscription) before rendering the form
function getPublicStatus(req, res) {
  const sub = SubscriptionModel.findFirst();
  const active = sub && isPaidPlan(sub.plan) && ['active', 'trialing'].includes(sub.status);
  res.json({
    active,
    plan: active ? sub.plan : null,
    upgradeUrl: `${process.env.FRONTEND_URL}/pricing`,
  });
}

// POST /api/subscriptions/checkout
async function createCheckout(req, res, next) {
  try {
    const { planId } = req.body;
    const plan = getPlan(planId);

    if (!plan.stripePriceId) {
      return res.status(400).json({ error: 'Invalid plan selected.' });
    }

    const admin = AdminModel.findById(req.admin.id);
    const session = await createCheckoutSession({
      admin,
      priceId: plan.stripePriceId,
      successUrl: `${process.env.FRONTEND_URL}/admin/billing?success=true`,
      cancelUrl: `${process.env.FRONTEND_URL}/pricing`,
    });

    res.json({ checkoutUrl: session.url });
  } catch (err) { next(err); }
}

// POST /api/subscriptions/portal
async function openPortal(req, res, next) {
  try {
    const sub = SubscriptionModel.findByAdminId(req.admin.id);
    if (!sub?.stripe_customer_id) {
      return res.status(400).json({ error: 'No active Stripe subscription found.' });
    }

    const portalSession = await createPortalSession({
      stripeCustomerId: sub.stripe_customer_id,
      returnUrl: `${process.env.FRONTEND_URL}/admin/billing`,
    });

    res.json({ portalUrl: portalSession.url });
  } catch (err) { next(err); }
}

// POST /api/subscriptions/webhook
async function handleWebhook(req, res, next) {
  try {
    const sig = req.headers['stripe-signature'];
    const data = await processWebhookEvent(req.body, sig);

    if (data) {
      SubscriptionModel.upsertFromStripe({
        adminId: data.adminId,
        plan: data.plan,
        status: data.status,
        stripeCustomerId: data.stripeCustomerId,
        stripeSubscriptionId: data.stripeSubscriptionId,
        stripePriceId: data.stripePriceId,
        periodStart: data.periodStart,
        periodEnd: data.periodEnd,
        cancelAtPeriodEnd: data.cancelAtPeriodEnd,
      });

      if (['active', 'trialing'].includes(data.status) && isPaidPlan(data.plan)) {
        const admin = AdminModel.findById(data.adminId);
        if (admin) sendSubscriptionConfirmation(admin, getPlan(data.plan).name).catch(() => {});
      }

      logger.info('Subscription updated via webhook', { adminId: data.adminId, plan: data.plan, status: data.status });
    }

    res.json({ received: true });
  } catch (err) {
    logger.error('Webhook error', { error: err.message });
    res.status(400).json({ error: err.message });
  }
}

module.exports = { getPlans, getCurrent, getPublicStatus, createCheckout, openPortal, handleWebhook };
