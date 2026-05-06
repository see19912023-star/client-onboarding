const nodemailer = require('nodemailer');
const logger = require('../config/logger');

function transport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST, port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

async function send(opts) {
  if (!process.env.SMTP_USER) { logger.warn('Email not configured'); return; }
  try {
    await transport().sendMail({ from: process.env.EMAIL_FROM, ...opts });
    logger.info('Email sent', { to: opts.to, subject: opts.subject });
  } catch (err) {
    logger.error('Email failed', { error: err.message });
  }
}

async function sendNewClientNotification(client) {
  const services = (client.services || []).join(', ');
  await send({
    to: process.env.ADMIN_NOTIFY_EMAIL,
    subject: `New Client: ${client.first_name} ${client.last_name} — ${client.company}`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;background:#f9fafb;padding:32px;border-radius:12px;">
        <h2 style="color:#1e293b">🎉 New Client Onboarding</h2>
        <p style="color:#64748b">A new client has completed the onboarding form.</p>
        <table style="width:100%;background:#fff;border-radius:8px;border-collapse:collapse;overflow:hidden;">
          ${[['Name', `${client.first_name} ${client.last_name}`], ['Email', client.email],
             ['Company', client.company], ['Services', services],
             ['Budget', client.budget_range], ['Timeline', client.timeline]]
            .map(([l, v]) => `<tr><td style="padding:12px 16px;color:#64748b;border-bottom:1px solid #f1f5f9;width:140px">${l}</td>
                              <td style="padding:12px 16px;color:#1e293b;font-weight:600;border-bottom:1px solid #f1f5f9">${v}</td></tr>`).join('')}
        </table>
        <div style="text-align:center;margin-top:24px">
          <a href="${process.env.FRONTEND_URL}/admin/clients/${client.id}"
             style="background:#7c3aed;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600">
            View in Dashboard →
          </a>
        </div>
      </div>`,
  });
}

async function sendClientConfirmation(client) {
  await send({
    to: client.email,
    subject: 'We received your onboarding — next steps',
    html: `<div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:32px">
      <h2>Hi ${client.first_name}, we've received your submission!</h2>
      <p>Our team will review your details and be in touch within 1–2 business days.</p>
      <p style="color:#94a3b8;font-size:12px">— The Team</p>
    </div>`,
  });
}

async function sendSubscriptionConfirmation(admin, planName) {
  await send({
    to: admin.email,
    subject: `You're now on the ${planName} plan 🎉`,
    html: `<div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:32px">
      <h2>Welcome to ${planName}, ${admin.name}!</h2>
      <p>Your subscription is now active. All ${planName} features are unlocked.</p>
      <a href="${process.env.FRONTEND_URL}/admin"
         style="background:#7c3aed;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;display:inline-block;margin-top:16px">
        Go to Dashboard →
      </a>
    </div>`,
  });
}

module.exports = { sendNewClientNotification, sendClientConfirmation, sendSubscriptionConfirmation };
