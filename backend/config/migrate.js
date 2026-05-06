require('dotenv').config();
const { getDb } = require('./database');
const logger = require('./logger');

function migrate() {
  const db = getDb();

  db.exec(`
    -- ── Admins ──────────────────────────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS admins (
      id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      email       TEXT UNIQUE NOT NULL,
      password    TEXT NOT NULL,
      name        TEXT NOT NULL,
      created_at  TEXT DEFAULT (datetime('now'))
    );

    -- ── Subscriptions ────────────────────────────────────────────────────────
    -- One subscription per admin account.
    CREATE TABLE IF NOT EXISTS subscriptions (
      id                    TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      admin_id              TEXT NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
      plan                  TEXT NOT NULL DEFAULT 'starter',  -- starter | pro | enterprise
      status                TEXT NOT NULL DEFAULT 'active',   -- active | past_due | canceled | trialing
      stripe_customer_id    TEXT UNIQUE,
      stripe_subscription_id TEXT UNIQUE,
      stripe_price_id       TEXT,
      current_period_start  TEXT,
      current_period_end    TEXT,
      cancel_at_period_end  INTEGER DEFAULT 0,
      created_at            TEXT DEFAULT (datetime('now')),
      updated_at            TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_subs_admin   ON subscriptions(admin_id);
    CREATE INDEX IF NOT EXISTS idx_subs_stripe  ON subscriptions(stripe_subscription_id);
    CREATE INDEX IF NOT EXISTS idx_subs_customer ON subscriptions(stripe_customer_id);

    -- ── Clients ──────────────────────────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS clients (
      id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      first_name      TEXT NOT NULL,
      last_name       TEXT NOT NULL,
      email           TEXT NOT NULL,
      phone           TEXT,
      company         TEXT NOT NULL,
      job_title       TEXT,
      services        TEXT NOT NULL DEFAULT '[]',
      budget_range    TEXT NOT NULL,
      timeline        TEXT NOT NULL,
      project_desc    TEXT,
      files           TEXT DEFAULT '[]',
      agreed_to_terms INTEGER NOT NULL DEFAULT 0,
      signature_name  TEXT,
      status          TEXT NOT NULL DEFAULT 'New',
      notes           TEXT,
      draft_data      TEXT,
      draft_step      INTEGER DEFAULT 1,
      is_draft        INTEGER DEFAULT 0,
      submitted_at    TEXT,
      created_at      TEXT DEFAULT (datetime('now')),
      updated_at      TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_clients_email   ON clients(email);
    CREATE INDEX IF NOT EXISTS idx_clients_status  ON clients(status);
    CREATE INDEX IF NOT EXISTS idx_clients_created ON clients(created_at);
  `);

  logger.info('✅ Database migrated successfully');
}

migrate();
