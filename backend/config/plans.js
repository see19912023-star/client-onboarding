/**
 * PLAN DEFINITIONS
 * Only paid plans — no free tier.
 * Single source of truth used by backend middleware and frontend.
 */

const PLANS = {
  pro: {
    id: 'pro',
    name: 'Pro',
    price: 49,
    currency: 'gbp',
    interval: 'month',
    stripePriceId: process.env.STRIPE_PRICE_PRO,
    limits: {
      submissionsPerMonth: 50,
      fileUploads: true,
      adminDashboard: true,
      prioritySupport: false,
    },
    features: [
      '50 client submissions / month',
      'Full onboarding form (public link)',
      'File uploads (up to 10MB)',
      'Admin dashboard & CRM notes',
      'Email notifications',
      'Draft progress saving',
    ],
    missing: [
      'Priority support & SLA badge',
      'Unlimited submissions',
    ],
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    price: 149,
    currency: 'gbp',
    interval: 'month',
    stripePriceId: process.env.STRIPE_PRICE_ENTERPRISE,
    limits: {
      submissionsPerMonth: Infinity,
      fileUploads: true,
      adminDashboard: true,
      prioritySupport: true,
    },
    features: [
      'Unlimited submissions',
      'Full onboarding form (public link)',
      'File uploads (up to 10MB)',
      'Admin dashboard & CRM notes',
      'Priority support & SLA badge',
      'Email notifications',
      'Draft progress saving',
    ],
    missing: [],
  },
};

// Default to pro for any unknown/legacy plan reference
function getPlan(planId) {
  return PLANS[planId] || PLANS.pro;
}

function getPublicPlans() {
  return Object.values(PLANS).map(p => ({
    ...p,
    stripePriceId: undefined, // never expose price IDs to frontend
  }));
}

// Check if a plan ID is a valid paid plan
function isPaidPlan(planId) {
  return Object.keys(PLANS).includes(planId);
}

module.exports = { PLANS, getPlan, getPublicPlans, isPaidPlan };
