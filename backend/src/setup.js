// Creates the tables and the first admin. Safe to run many times.
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const pool = require('./db');

async function setup() {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8');
  await pool.query(sql);

  const email = (process.env.ADMIN_EMAIL || 'admin@gmail.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'Admin@123';
  const hash = await bcrypt.hash(password, 10);
  await pool.query(
    `INSERT INTO users (name, email, password_hash, address, role)
     VALUES ($1, $2, $3, $4, 'ADMIN')
     ON CONFLICT (email) DO NOTHING`,
    ['System Administrator Account', email, hash, 'Head Office, Main Street']
  );
}

module.exports = setup;

if (require.main === module) {
  setup()
    .then(() => { console.log('Database ready'); process.exit(0); })
    .catch((err) => { console.error(err); process.exit(1); });
}
