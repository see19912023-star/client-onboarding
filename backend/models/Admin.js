const { getDb } = require('../config/database');

const AdminModel = {
  findByEmail(email) {
    return getDb().prepare('SELECT * FROM admins WHERE email = ?').get(email);
  },
  findById(id) {
    return getDb().prepare('SELECT id, email, name, created_at FROM admins WHERE id = ?').get(id);
  },
};

module.exports = AdminModel;
