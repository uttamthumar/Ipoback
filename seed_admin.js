/**
 * Run: npm run seed-admin
 * It will insert an admin user (if not exists).
 * Edit ADMIN credentials via environment variables or .env file.
 */
require('dotenv').config();
const pool = require('./db');
const bcrypt = require('bcrypt');

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'password123';

(async () => {
  try {
    const hashed = await bcrypt.hash(ADMIN_PASSWORD, 10);
    const [rows] = await pool.query('SELECT * FROM admins WHERE username = ?', [ADMIN_USERNAME]);
    if (rows && rows.length > 0) {
      console.log('Admin already exists. Updating password...');
      await pool.query('UPDATE admins SET password = ? WHERE username = ?', [hashed, ADMIN_USERNAME]);
      console.log('Password updated for admin:', ADMIN_USERNAME);
    } else {
      await pool.query('INSERT INTO admins (username, password) VALUES (?, ?)', [ADMIN_USERNAME, hashed]);
      console.log('Admin user created:', ADMIN_USERNAME);
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
