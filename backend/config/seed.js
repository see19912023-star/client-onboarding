require('dotenv').config();
const bcrypt = require('bcryptjs');
const { getDb } = require('./database');
const logger = require('./logger');

async function seed() {
  const db = getDb();

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin1234!';
  const hash = await bcrypt.hash(adminPassword, 12);

  let adminId;
  const existing = db.prepare('SELECT id FROM admins WHERE email = ?').get(adminEmail);
  if (!existing) {
    adminId = require('uuid').v4();
    db.prepare('INSERT INTO admins (id, email, password, name) VALUES (?, ?, ?, ?)').run(
      adminId, adminEmail, hash, 'Admin User'
    );
    logger.info(`Admin seeded: ${adminEmail}`);
  } else {
    adminId = existing.id;
    logger.info(`Admin already exists: ${adminEmail}`);
  }

  // Seed a Pro subscription for the admin (dev only — no real Stripe IDs)
  const hasSub = db.prepare('SELECT id FROM subscriptions WHERE admin_id = ?').get(adminId);
  if (!hasSub) {
    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + 1);
    db.prepare(`
      INSERT INTO subscriptions (admin_id, plan, status, current_period_start, current_period_end)
      VALUES (?, 'pro', 'active', ?, ?)
    `).run(adminId, now.toISOString(), periodEnd.toISOString());
    logger.info('Pro subscription seeded for admin (dev only)');
  }

  // Sample clients
  const clients = [
    {
      first_name: 'Sarah', last_name: 'Mitchell', email: 'sarah@techflow.io',
      phone: '+44 7700 900123', company: 'TechFlow Ltd', job_title: 'CTO',
      services: JSON.stringify(['Web Development', 'UX Design']),
      budget_range: '10000-25000', timeline: '3 months',
      project_desc: 'Rebuild our client portal.',
      agreed_to_terms: 1, signature_name: 'Sarah Mitchell',
      status: 'In Progress', is_draft: 0,
      submitted_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      first_name: 'James', last_name: 'Okonkwo', email: 'james@brandcraft.co',
      phone: '+44 7700 900456', company: 'BrandCraft Agency', job_title: 'Founder',
      services: JSON.stringify(['Brand Strategy', 'Logo Design']),
      budget_range: '5000-10000', timeline: '6 weeks',
      project_desc: 'Full rebrand ahead of Q3 launch.',
      agreed_to_terms: 1, signature_name: 'James Okonkwo',
      status: 'New', is_draft: 0,
      submitted_at: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      first_name: 'Elena', last_name: 'Vasquez', email: 'elena@novaretail.com',
      phone: null, company: 'Nova Retail Group', job_title: 'Digital Director',
      services: JSON.stringify(['E-commerce', 'SEO']),
      budget_range: '25000-50000', timeline: '6 months',
      project_desc: 'Scale e-commerce to 10x traffic.',
      agreed_to_terms: 1, signature_name: 'Elena Vasquez',
      status: 'Completed', is_draft: 0,
      submitted_at: new Date(Date.now() - 7 * 86400000).toISOString(),
    },
  ];

  const insert = db.prepare(`
    INSERT OR IGNORE INTO clients
      (first_name, last_name, email, phone, company, job_title,
       services, budget_range, timeline, project_desc,
       agreed_to_terms, signature_name, status, is_draft, submitted_at)
    VALUES
      (@first_name, @last_name, @email, @phone, @company, @job_title,
       @services, @budget_range, @timeline, @project_desc,
       @agreed_to_terms, @signature_name, @status, @is_draft, @submitted_at)
  `);
  clients.forEach(c => insert.run(c));
  logger.info(`${clients.length} sample clients seeded`);
}

seed().catch(err => { console.error(err); process.exit(1); });
