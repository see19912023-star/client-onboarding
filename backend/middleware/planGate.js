const { getPlan, isPaidPlan } = require('../config/plans');
const { getDb } = require('../config/database');
const logger = require('../config/logger');

const TIER_ORDER = ['pro', 'enterprise'];

/**
 * requireActiveSub — blocks any request if there is no active paid subscription.
 * Used on ALL routes including the public form submit endpoint.
 */
function requireActiveSub(req, res, next) {
  // For authenticated routes, subscription is already on req.subscription (set by auth middleware)
  // For public routes (form submit), look up the single admin subscription
  const sub = req.subscription || _getGlobalSub();

  if (!sub || !isPaidPlan(sub.plan)) {
    return res.status(403).json({
      error: 'subscription_required',
      message: 'An active paid subscription is required to use this service.',
      upgradeUrl: `${process.env.FRONTEND_URL}/pricing`,
    });
  }

  if (!['active', 'trialing'].includes(sub.status)) {
    return res.status(403).json({
      error: 'subscription_inactive',
      message: 'Your subscription is inactive. Please update your billing to continue.',
      upgradeUrl: `${process.env.FRONTEND_URL}/pricing`,
    });
  }

  next();
}

/**
 * requirePlan('enterprise') — requires a specific minimum tier.
 * Must be used AFTER authenticate middleware (which sets req.subscription).
 */
function requirePlan(minimumPlan) {
  return (req, res, next) => {
    const sub = req.subscription;
    if (!sub || !isPaidPlan(sub.plan)) {
      return res.status(403).json({
        error: 'subscription_required',
        message: 'An active paid subscription is required.',
        upgradeUrl: `${process.env.FRONTEND_URL}/pricing`,
      });
    }

    const currentTier = TIER_ORDER.indexOf(sub.plan);
    const requiredTier = TIER_ORDER.indexOf(minimumPlan);

    if (currentTier < requiredTier) {
      return res.status(403).json({
        error: 'plan_required',
        message: `This feature requires the ${minimumPlan} plan.`,
        currentPlan: sub.plan,
        requiredPlan: minimumPlan,
        upgradeUrl: `${process.env.FRONTEND_URL}/pricing`,
      });
    }

    if (!['active', 'trialing'].includes(sub.status)) {
      return res.status(403).json({
        error: 'subscription_inactive',
        message: 'Your subscription is inactive. Please update your billing.',
        upgradeUrl: `${process.env.FRONTEND_URL}/pricing`,
      });
    }

    next();
  };
}

/**
 * checkSubmissionLimit — enforce monthly cap per plan.
 */
function checkSubmissionLimit(req, res, next) {
  const sub = req.subscription || _getGlobalSub();
  if (!sub) return requireActiveSub(req, res, next);

  const plan = getPlan(sub.plan);
  const limit = plan.limits.submissionsPerMonth;
  if (limit === Infinity) return next();

  const since = sub.current_period_start || new Date(new Date().setDate(1)).toISOString();
  const { count } = getDb().prepare(
    `SELECT COUNT(*) as count FROM clients WHERE is_draft = 0 AND submitted_at >= ?`
  ).get(since);

  if (count >= limit) {
    logger.warn('Submission limit reached', { plan: sub.plan, count, limit });
    return res.status(403).json({
      error: 'submission_limit_reached',
      message: `You've reached your ${limit} submissions/month limit on the ${plan.name} plan. Upgrade to Enterprise for unlimited submissions.`,
      used: count,
      limit,
      currentPlan: sub.plan,
      upgradeUrl: `${process.env.FRONTEND_URL}/pricing`,
    });
  }

  next();
}

// Helper: fetch the single admin's subscription (for public routes with no JWT)
function _getGlobalSub() {
  try {
    return getDb().prepare('SELECT * FROM subscriptions LIMIT 1').get();
  } catch {
    return null;
  }
}

module.exports = { requireActiveSub, requirePlan, checkSubmissionLimit };
