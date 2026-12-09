/**
 * Creates the first admin account on a fresh (production) database, or promotes an existing user.
 *
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a-long-password' node src/db/createAdmin.js
 *
 * Optional: ADMIN_FIRST_NAME, ADMIN_LAST_NAME. An existing user with that email becomes an
 * admin and gets the new password. The password is never printed.
 */

require('dotenv').config();
const crypto = require('crypto');
const { pool } = require('./db');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derivedKey}`;
}

async function createAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const firstName = (process.env.ADMIN_FIRST_NAME || 'Site').trim();
  const lastName = (process.env.ADMIN_LAST_NAME || 'Yöneticisi').trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('ADMIN_EMAIL must be a valid email address.');
  }
  if (password.length < 12) {
    throw new Error('ADMIN_PASSWORD must be at least 12 characters.');
  }

  const { rows } = await pool.query(
    `INSERT INTO users (email, password_hash, role, first_name, last_name, is_active, is_verified, created_at, updated_at)
     VALUES ($1, $2, 'admin', $3, $4, TRUE, TRUE, NOW(), NOW())
     ON CONFLICT (email) DO UPDATE
       SET password_hash = EXCLUDED.password_hash, role = 'admin', is_active = TRUE, is_verified = TRUE, updated_at = NOW()
     RETURNING id, (xmax = 0) AS created;`,
    [email, hashPassword(password), firstName, lastName]
  );

  const { id, created } = rows[0];
  console.log(created ? `Admin created (id ${id}): ${email}` : `Existing user promoted to admin (id ${id}): ${email}`);
}

createAdmin()
  .then(() => pool.end())
  .catch(async (err) => {
    console.error('createAdmin failed:', err.message);
    await pool.end();
    process.exit(1);
  });
