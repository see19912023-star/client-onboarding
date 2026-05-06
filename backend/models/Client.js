const { getDb } = require('../config/database');
const { v4: uuidv4 } = require('uuid');

function parse(row) {
  if (!row) return null;
  return {
    ...row,
    services: JSON.parse(row.services || '[]'),
    files: JSON.parse(row.files || '[]'),
    draft_data: row.draft_data ? JSON.parse(row.draft_data) : null,
    agreed_to_terms: Boolean(row.agreed_to_terms),
    is_draft: Boolean(row.is_draft),
  };
}

const ClientModel = {
  findAll({ search = '', status = '', limit = 50, offset = 0 } = {}) {
    const db = getDb();
    const conds = ['is_draft = 0'];
    const params = [];
    if (status) { conds.push('status = ?'); params.push(status); }
    if (search) {
      conds.push('(first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR company LIKE ?)');
      const l = `%${search}%`;
      params.push(l, l, l, l);
    }
    const where = conds.join(' AND ');
    const rows = getDb().prepare(`SELECT * FROM clients WHERE ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`).all(...params, limit, offset);
    const total = getDb().prepare(`SELECT COUNT(*) as c FROM clients WHERE ${where}`).get(...params).c;
    return { clients: rows.map(parse), total };
  },

  findById(id) { return parse(getDb().prepare('SELECT * FROM clients WHERE id = ?').get(id)); },

  findDraftByEmail(email) {
    return parse(getDb().prepare('SELECT * FROM clients WHERE email = ? AND is_draft = 1').get(email));
  },

  create(data) {
    const db = getDb();
    const id = uuidv4();
    db.prepare(`
      INSERT INTO clients
        (id, first_name, last_name, email, phone, company, job_title,
         services, budget_range, timeline, project_desc,
         files, agreed_to_terms, signature_name, status, is_draft, submitted_at)
      VALUES (@id,@first_name,@last_name,@email,@phone,@company,@job_title,
              @services,@budget_range,@timeline,@project_desc,
              @files,@agreed_to_terms,@signature_name,@status,@is_draft,@submitted_at)
    `).run({
      id, ...data,
      services: JSON.stringify(data.services || []),
      files: JSON.stringify(data.files || []),
      agreed_to_terms: data.agreed_to_terms ? 1 : 0,
      is_draft: data.is_draft ? 1 : 0,
      status: data.status || 'New',
      submitted_at: data.is_draft ? null : new Date().toISOString(),
    });
    return this.findById(id);
  },

  saveDraft(data) {
    const db = getDb();
    const existing = this.findDraftByEmail(data.email);
    if (existing) {
      db.prepare(`UPDATE clients SET draft_data=@draft_data, draft_step=@draft_step, updated_at=datetime('now') WHERE id=@id`)
        .run({ id: existing.id, draft_data: JSON.stringify(data.draft_data), draft_step: data.draft_step });
      return this.findById(existing.id);
    }
    return this.create({ ...data, is_draft: true });
  },

  updateStatus(id, status) {
    getDb().prepare(`UPDATE clients SET status=?, updated_at=datetime('now') WHERE id=?`).run(status, id);
    return this.findById(id);
  },

  updateNotes(id, notes) {
    getDb().prepare(`UPDATE clients SET notes=?, updated_at=datetime('now') WHERE id=?`).run(notes, id);
    return this.findById(id);
  },

  appendFile(id, fileMeta) {
    const client = this.findById(id);
    if (!client) throw new Error('Client not found');
    const files = [...client.files, fileMeta];
    getDb().prepare(`UPDATE clients SET files=?, updated_at=datetime('now') WHERE id=?`).run(JSON.stringify(files), id);
    return files;
  },

  delete(id) { getDb().prepare('DELETE FROM clients WHERE id = ?').run(id); },

  stats() {
    return getDb().prepare(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status='New' THEN 1 ELSE 0 END) as new_count,
        SUM(CASE WHEN status='In Progress' THEN 1 ELSE 0 END) as in_progress_count,
        SUM(CASE WHEN status='Completed' THEN 1 ELSE 0 END) as completed_count,
        SUM(CASE WHEN is_draft=0 THEN 1 ELSE 0 END) as submitted_count
      FROM clients
    `).get();
  },
};

module.exports = ClientModel;
