/**
 * Inserts the postings from data/jobPostings.js. Used by seed.js and, run on its own,
 * replaces the postings in a live database without touching users or other tables:
 *   npm run db:seed:jobs
 * Replacing deletes every existing posting, and its applications with it (ON DELETE CASCADE).
 */
const jobPostings = require('../data/jobPostings');

async function insertJobPostings(client, { departmentIdsByCode, posterIds }) {
  const ids = [];
  for (let i = 0; i < jobPostings.length; i++) {
    const job = jobPostings[i];
    const expiresAt = new Date(Date.now() + job.days * 24 * 3600 * 1000).toISOString();
    const { rows } = await client.query(`
      INSERT INTO job_postings (posted_by_user_id, department_id, title, company, location, job_type, description, application_link, is_active, expires_at, questions)
      VALUES ($1, $2, $3, $4, $5, $6, $7, NULL, TRUE, $8, $9)
      RETURNING id;
    `, [posterIds[i % posterIds.length], departmentIdsByCode[job.deptCode] || null, job.title, job.company, job.location, job.job_type, job.description, expiresAt, JSON.stringify(job.questions || [])]);
    ids.push(rows[0].id);
  }
  return ids;
}

async function replaceJobPostings() {
  const { pool } = require('./db');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: depts } = await client.query('SELECT id, code FROM departments');
    const { rows: posters } = await client.query(`SELECT id FROM users WHERE role = 'alumni' AND is_active ORDER BY id`);
    const { rows: admins } = await client.query(`SELECT id FROM users WHERE role = 'admin' ORDER BY id LIMIT 1`);
    const posterIds = (posters.length ? posters : admins).map(r => r.id);
    if (!posterIds.length) throw new Error('No alumni or admin user to post the jobs as.');

    const { rowCount } = await client.query('DELETE FROM job_postings');
    const ids = await insertJobPostings(client, {
      departmentIdsByCode: Object.fromEntries(depts.map(d => [d.code, d.id])),
      posterIds
    });
    await client.query('COMMIT');
    console.log(`✅ Replaced ${rowCount} job postings with ${ids.length} new ones.`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Replacing job postings failed:', err);
    throw err;
  } finally {
    client.release();
  }
}

// Demo data (fake users, postings) must never land in the live database by accident.
// ALLOW_DEMO_SEED=true overrides this for a production-mode demo instance.
function refuseInProduction() {
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_DEMO_SEED !== 'true') {
    console.error('Refusing to seed demo data: NODE_ENV=production. Set ALLOW_DEMO_SEED=true to override.');
    process.exit(1);
  }
}

if (require.main === module) {
  refuseInProduction();
  replaceJobPostings()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = insertJobPostings;
