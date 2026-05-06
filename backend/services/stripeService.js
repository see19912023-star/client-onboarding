const Stripe = require('stripe');
const logger = require('../config/logger');
const { PLANS, getPlan } = require('../config/plans');

let stripe;
function getStripe() {
  if (!stripe) stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2024-04-10' });
  return stripe;
}

// Map Stripe price IDs back to plan IDs
function planFromPriceId(priceId) {
  for (const plan of Object.values(PLANS)) {
    if (plan.stripePriceId && plan.stripePriceId === priceId) return plan.id;
  }
  return 'starter';
}

// Create or retrieve a Stripe customer for an admin
async function getOrCreateCustomer(admin) {
  const s = getStripe();
  const existing = await s.customers.list({ email: admin.email, limit: 1 });
  if (existing.data.length > 0) return existing.data[0];
  return s.customers.create({ email: admin.email, name: admin.name, metadata: { adminId: admin.id } });
}

// Create a Stripe Checkout session
async function createCheckoutSession({ admin, priceId, successUrl, cancelUrl }) {
  const s = getStripe();
  const customer = await getOrCreateCustomer(admin);

  const session = await s.checkout.sessions.create({
    customer: customer.id,
    payment_method_types: ['card'],
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: cancelUrl,
    subscription_data: {
      metadata: { adminId: admin.id },
    },
    allow_promotion_codes: true,
  });

  return session;
}

// Create a Stripe Customer Portal session (manage/cancel subscription)
async function createPortalSession({ stripeCustomerId, returnUrl }) {
  const s = getStripe();
  return s.billingPortal.sessions.create({
    customer: stripeCustomerId,
    return_url: returnUrl,
  });
}

// Process a Stripe webhook event and return normalised subscription data
async function processWebhookEvent(rawBody, signature) {
  const s = getStripe();
  let event;

  try {
    event = s.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    logger.error('Webhook signature verification failed', { error: err.message });
    throw new Error(`Webhook verification failed: ${err.message}`);
  }

  logger.info('Stripe webhook received', { type: event.type });

  const relevantEvents = new Set([
    'checkout.session.completed',
    'customer.subscription.updated',
    'customer.subscription.deleted',
    'invoice.payment_failed',
  ]);

  if (!relevantEvents.has(event.type)) return null;

  let subscription;

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    if (session.mode !== 'subscription') return null;
    subscription = await s.subscriptions.retrieve(session.subscription);
  } else {
    subscription = event.data.object;
  }

  // Get the admin ID from subscription metadata or customer metadata
  let adminId = subscription.metadata?.adminId;
  if (!adminId) {
    const customer = await s.customers.retrieve(subscription.customer);
    adminId = customer.metadata?.adminId;
  }

  if (!adminId) {
    logger.warn('No adminId found in Stripe metadata', { subscriptionId: subscription.id });
    return null;
  }

  const priceId = subscription.items.data[0]?.price?.id;
  const planId = event.type === 'customer.subscription.deleted'
    ? 'starter'
    : planFromPriceId(priceId);

  const status = event.type === 'customer.subscription.deleted'
    ? 'canceled'
    : event.type === 'invoice.payment_failed'
      ? 'past_due'
      : subscription.status; // active | trialing | past_due | canceled

  return {
    adminId,
    plan: planId,
    status,
    stripeCustomerId: subscription.customer,
    stripeSubscriptionId: subscription.id,
    stripePriceId: priceId,
    periodStart: subscription.current_period_start
      ? new Date(subscription.current_period_start * 1000).toISOString()
      : null,
    periodEnd: subscription.current_period_end
      ? new Date(subscription.current_period_end * 1000).toISOString()
      : null,
    cancelAtPeriodEnd: subscription.cancel_at_period_end || false,
  };
}

module.exports = {
  getStripe,
  createCheckoutSession,
  createPortalSession,
  processWebhookEvent,
};
