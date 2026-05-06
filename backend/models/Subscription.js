const { getDb } = require('../config/database');
const { getPlan } = require('../config/plans');

const SubscriptionModel = {
  // Single-admin system: find the one subscription that exists
  findFirst() {
    const db = getDb();
    const row = db.prepare('SELECT * FROM subscriptions LIMIT 1').get();
    if (!row) return null;
    return { ...row, planDetails: getPlan(row.plan), cancel_at_period_end: Boolean(row.cancel_at_period_end) };
  },

  findByAdminId(adminId) {
    const db = getDb();
    const row = db.prepare('SELECT * FROM subscriptions WHERE admin_id = ?').get(adminId);
    if (!row) return null;
    return { ...row, planDetails: getPlan(row.plan), cancel_at_period_end: Boolean(row.cancel_at_period_end) };
  },

  findByStripeCustomerId(customerId) {
    const db = getDb();
    return db.prepare('SELECT * FROM subscriptions WHERE stripe_customer_id = ?').get(customerId);
  },

  findByStripeSubscriptionId(subId) {
    const db = getDb();
    return db.prepare('SELECT * FROM subscriptions WHERE stripe_subscription_id = ?').get(subId);
  },

  createForAdmin(adminId) {
    const db = getDb();
    const existing = this.findByAdminId(adminId);
    if (existing) return existing;
    db.prepare(`
      INSERT INTO subscriptions (admin_id, plan, status) VALUES (?, 'starter', 'active')
    `).run(adminId);
    return this.findByAdminId(adminId);
  },

  upsertFromStripe({ adminId, plan, status, stripeCustomerId, stripeSubscriptionId, stripePriceId, periodStart, periodEnd, cancelAtPeriodEnd }) {
    const db = getDb();
    const existing = this.findByAdminId(adminId);

    if (existing) {
      db.prepare(`
        UPDATE subscriptions SET
          plan = ?, status = ?,
          stripe_customer_id = ?, stripe_subscription_id = ?,
          stripe_price_id = ?,
          current_period_start = ?, current_period_end = ?,
          cancel_at_period_end = ?,
          updated_at = datetime('now')
        WHERE admin_id = ?
      `).run(plan, status, stripeCustomerId, stripeSubscriptionId,
              stripePriceId, periodStart, periodEnd,
              cancelAtPeriodEnd ? 1 : 0, adminId);
    } else {
      db.prepare(`
        INSERT INTO subscriptions
          (admin_id, plan, status, stripe_customer_id, stripe_subscription_id,
           stripe_price_id, current_period_start, current_period_end, cancel_at_period_end)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(adminId, plan, status, stripeCustomerId, stripeSubscriptionId,
             stripePriceId, periodStart, periodEnd, cancelAtPeriodEnd ? 1 : 0);
    }
    return this.findByAdminId(adminId);
  },

  // Count submissions in the current billing period
  countSubmissionsThisPeriod(subscription) {
    const db = getDb();
    const since = subscription.current_period_start
      || new Date(new Date().setDate(1)).toISOString(); // fallback: start of month

    const row = db.prepare(`
      SELECT COUNT(*) as count FROM clients
      WHERE is_draft = 0 AND submitted_at >= ?
    `).get(since);
    return row.count;
  },

  downgradeToStarter(adminId) {
    const db = getDb();
    db.prepare(`
      UPDATE subscriptions SET
        plan = 'starter', status = 'active',
        stripe_subscription_id = NULL, stripe_price_id = NULL,
        updated_at = datetime('now')
      WHERE admin_id = ?
    `).run(adminId);
  },
};

module.exports = SubscriptionModel;
