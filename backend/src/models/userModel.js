/**
 * PostgreSQL User Model
 * Encapsulates data storage and CRUD operations for Users using PostgreSQL database.
 */

const crypto = require('crypto');
const { normalizeName } = require('../utils/nameCase');
const db = require('../db/db');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derivedKey}`;
}

function verifyPassword(password, storedHash) {
  if (!password || !storedHash || typeof storedHash !== 'string') return false;
  if (!storedHash.startsWith('scrypt:')) return false;

  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;

  const [, salt, expectedHex] = parts;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');

  if (derivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

function formatUserRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: `${row.first_name || ''} ${row.last_name || ''}`.trim() || row.email,
    first_name: row.first_name,
    last_name: row.last_name,
    email: row.email,
    role: row.role,
    phone: row.phone,
    profile_image_url: row.profile_image_url,
    resume_url: row.resume_url || null,
    is_active: row.is_active,
    is_verified: row.is_verified,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

function parseName(name, fallbackFirst = '', fallbackLast = '') {
  if (!name) return { firstName: fallbackFirst, lastName: fallbackLast };
  const parts = name.trim().split(' ');
  if (parts.length === 1) {
    return { firstName: parts[0], lastName: fallbackLast || parts[0] };
  }
  const lastName = parts.pop();
  const firstName = parts.join(' ');
  return { firstName, lastName };
}

function normalizeRole(role) {
  if (!role) return 'alumni';
  const r = role.toLowerCase().replace(/[\s-]/g, '_');
  if (['alumni', 'student', 'academic_staff', 'admin'].includes(r)) {
    return r;
  }
  return 'alumni';
}

const UserModel = {
  /**
   * Retrieve all users, optionally sorted by a specific field and order.
   */
  async getAll({ sortBy = 'id', order = 'asc' } = {}) {
    const validSortFields = {
      id: 'id',
      name: 'first_name',
      email: 'email',
      role: 'role',
      createdat: 'created_at',
      created_at: 'created_at'
    };

    const sortColumn = validSortFields[sortBy.toLowerCase()] || 'id';
    const sortDirection = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    const query = `
      SELECT id, email, role, first_name, last_name, phone, profile_image_url, is_active, is_verified, created_at, updated_at
      FROM users
      ORDER BY ${sortColumn} ${sortDirection};
    `;

    const { rows } = await db.query(query);
    return rows.map(formatUserRow);
  },

  /**
   * Everyone with the public profile fields shown in the directory.
   */
  async getDirectory() {
    const { rows } = await db.query(`
      SELECT u.id, u.email, u.role, u.first_name, u.last_name, u.profile_image_url, u.is_active,
             d.name AS department, COALESCE(ap.graduation_year, sp.enrollment_year) AS year,
             ap.current_job_title AS job, ap.current_company AS company, ap.current_city AS city,
             COALESCE(ap.available_for_mentorship, FALSE) AS mentor,
             sp.interests, ac.academic_title AS title, ac.research_areas AS research
      FROM users u
      LEFT JOIN alumni_profiles ap ON ap.user_id = u.id AND u.role = 'alumni'
      LEFT JOIN student_profiles sp ON sp.user_id = u.id AND u.role = 'student'
      LEFT JOIN academic_profiles ac ON ac.user_id = u.id AND u.role = 'academic_staff'
      LEFT JOIN departments d ON d.id = COALESCE(ap.department_id, sp.department_id, ac.department_id)
      ORDER BY u.first_name COLLATE "tr-x-icu", u.last_name COLLATE "tr-x-icu";
    `);
    return rows.map(r => ({ ...r, name: `${r.first_name || ''} ${r.last_name || ''}`.trim() || r.email }));
  },

  /**
   * Find a user by their unique ID.
   */
  async getById(id) {
    const numId = parseInt(id, 10);
    if (isNaN(numId)) return null;

    const { rows } = await db.query(
      `SELECT id, email, role, first_name, last_name, phone, profile_image_url, resume_url, is_active, is_verified, created_at, updated_at
       FROM users WHERE id = $1;`,
      [numId]
    );

    return rows.length > 0 ? formatUserRow(rows[0]) : null;
  },

  /**
   * Create and store a new user entity in PostgreSQL.
   */
  async create(payload) {
    const { firstName, lastName } = parseName(payload.name, payload.first_name, payload.last_name);
    const email = payload.email || `user${Date.now()}@alumni.edu`;
    const passwordHash = payload.password_hash || '$2b$10$w8/0k8ZgY7xV0ZgZ0ZgZ0.e7VvO2JqU5/7qY7xV0ZgZ0ZgZ0ZgZ0';
    const role = normalizeRole(payload.role);
    const phone = payload.phone || null;
    const profileImage = payload.profile_image_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(firstName || email)}`;

    const { rows } = await db.query(
      `INSERT INTO users (email, password_hash, role, first_name, last_name, phone, profile_image_url, is_active, is_verified, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE, TRUE, NOW(), NOW())
       RETURNING id, email, role, first_name, last_name, phone, profile_image_url, is_active, is_verified, created_at, updated_at;`,
      [email, passwordHash, role, firstName, lastName, phone, profileImage]
    );

    return formatUserRow(rows[0]);
  },

  /**
   * Fully update (PUT) an existing user entity by ID.
   */
  async update(id, payload) {
    const numId = parseInt(id, 10);
    if (isNaN(numId)) return null;

    const existing = await this.getById(numId);
    if (!existing) return null;

    const { firstName, lastName } = parseName(payload.name, payload.first_name || existing.first_name, payload.last_name || existing.last_name);
    const email = payload.email || existing.email;
    const role = payload.role ? normalizeRole(payload.role) : existing.role;
    const phone = payload.phone !== undefined ? payload.phone : existing.phone;
    const profileImage = payload.profile_image_url || existing.profile_image_url;

    const { rows } = await db.query(
      `UPDATE users
       SET email = $1, role = $2, first_name = $3, last_name = $4, phone = $5, profile_image_url = $6, updated_at = NOW()
       WHERE id = $7
       RETURNING id, email, role, first_name, last_name, phone, profile_image_url, is_active, is_verified, created_at, updated_at;`,
      [email, role, firstName, lastName, phone, profileImage, numId]
    );

    return rows.length > 0 ? formatUserRow(rows[0]) : null;
  },

  /**
   * Partially update (PATCH) specific fields of an existing user entity by ID.
   */
  async patch(id, payload) {
    const numId = parseInt(id, 10);
    if (isNaN(numId)) return null;

    const existing = await this.getById(numId);
    if (!existing) return null;

    let firstName = existing.first_name;
    let lastName = existing.last_name;

    if (payload.name) {
      const parsed = parseName(payload.name);
      firstName = parsed.firstName;
      lastName = parsed.lastName;
    } else {
      if (payload.first_name !== undefined) firstName = payload.first_name;
      if (payload.last_name !== undefined) lastName = payload.last_name;
    }

    const email = payload.email !== undefined ? payload.email : existing.email;
    const role = payload.role !== undefined ? normalizeRole(payload.role) : existing.role;
    const phone = payload.phone !== undefined ? payload.phone : existing.phone;
    const profileImage = payload.profile_image_url !== undefined ? payload.profile_image_url : existing.profile_image_url;

    const { rows } = await db.query(
      `UPDATE users
       SET email = $1, role = $2, first_name = $3, last_name = $4, phone = $5, profile_image_url = $6, updated_at = NOW()
       WHERE id = $7
       RETURNING id, email, role, first_name, last_name, phone, profile_image_url, is_active, is_verified, created_at, updated_at;`,
      [email, role, firstName, lastName, phone, profileImage, numId]
    );

    return rows.length > 0 ? formatUserRow(rows[0]) : null;
  },

  /**
   * Delete a user entity by ID.
   */
  async delete(id) {
    const numId = parseInt(id, 10);
    if (isNaN(numId)) return null;

    const { rows } = await db.query(
      `DELETE FROM users WHERE id = $1
       RETURNING id, email, role, first_name, last_name, phone, profile_image_url, is_active, is_verified, created_at, updated_at;`,
      [numId]
    );

    return rows.length > 0 ? formatUserRow(rows[0]) : null;
  },

  /**
   * Find a user by email address.
   */
  async findByEmail(email) {
    if (!email) return null;
    const { rows } = await db.query(
      `SELECT id, email, role, first_name, last_name, phone, profile_image_url, is_active, is_verified, created_at, updated_at
       FROM users WHERE LOWER(email) = LOWER($1);`,
      [email.trim()]
    );
    return rows.length > 0 ? formatUserRow(rows[0]) : null;
  },

  /**
   * Find a user with password_hash for authentication.
   */
  async findAuthByEmail(email) {
    if (!email) return null;
    const { rows } = await db.query(
      `SELECT id, email, password_hash, role, first_name, last_name, phone, profile_image_url, is_active, is_verified, created_at, updated_at
       FROM users WHERE LOWER(email) = LOWER($1);`,
      [email.trim()]
    );
    if (rows.length === 0) return null;
    const formatted = formatUserRow(rows[0]);
    formatted.password_hash = rows[0].password_hash;
    return formatted;
  },

  verifyPassword,

  /**
   * Register a new user along with their role-specific profile inside a transaction.
   */
  async registerWithProfile(payload) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      const firstName = normalizeName(payload.first_name);
      const lastName = normalizeName(payload.last_name);
      const email = payload.email.trim().toLowerCase();
      const passwordHash = hashPassword(payload.password);
      const role = normalizeRole(payload.role);
      const phone = payload.phone ? payload.phone.trim() : null;
      const profileImage = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(`${firstName} ${lastName}`)}`;

      const userResult = await client.query(
        `INSERT INTO users (email, password_hash, role, first_name, last_name, phone, profile_image_url, is_active, is_verified, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE, FALSE, NOW(), NOW())
         RETURNING id, email, role, first_name, last_name, phone, profile_image_url, is_active, is_verified, created_at, updated_at;`,
        [email, passwordHash, role, firstName, lastName, phone, profileImage]
      );
      const user = formatUserRow(userResult.rows[0]);

      const departmentId = parseInt(payload.department_id, 10);
      let profile = null;

      if (role === 'alumni') {
        const gradYear = parseInt(payload.graduation_year, 10);
        const degree = (payload.degree || 'Bachelor').trim();
        const jobTitle = payload.current_job_title ? payload.current_job_title.trim() : null;
        const company = payload.current_company ? payload.current_company.trim() : null;
        const city = payload.current_city ? payload.current_city.trim() : null;
        const availableForMentorship = payload.available_for_mentorship === true || payload.available_for_mentorship === 'on' || payload.available_for_mentorship === 'true';

        const profResult = await client.query(
          `INSERT INTO alumni_profiles (user_id, department_id, graduation_year, degree, current_job_title, current_company, current_city, available_for_mentorship, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
           RETURNING *;`,
          [user.id, departmentId, gradYear, degree, jobTitle, company, city, availableForMentorship]
        );
        profile = profResult.rows[0];
      } else if (role === 'student') {
        const studentNumber = payload.student_number.trim();
        const enrollmentYear = parseInt(payload.enrollment_year, 10);
        const expectedGradYear = parseInt(payload.expected_graduation_year, 10);
        const degree = (payload.degree || 'Bachelor').trim();
        const interests = payload.interests ? payload.interests.trim() : null;

        const profResult = await client.query(
          `INSERT INTO student_profiles (user_id, department_id, student_number, enrollment_year, expected_graduation_year, degree, interests, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
           RETURNING *;`,
          [user.id, departmentId, studentNumber, enrollmentYear, expectedGradYear, degree, interests]
        );
        profile = profResult.rows[0];
      } else if (role === 'academic_staff') {
        const academicTitle = payload.academic_title.trim();
        const officeLocation = payload.office_location ? payload.office_location.trim() : null;
        const researchAreas = payload.research_areas ? payload.research_areas.trim() : null;

        const profResult = await client.query(
          `INSERT INTO academic_profiles (user_id, department_id, academic_title, office_location, research_areas, updated_at)
           VALUES ($1, $2, $3, $4, $5, NOW())
           RETURNING *;`,
          [user.id, departmentId, academicTitle, officeLocation, researchAreas]
        );
        profile = profResult.rows[0];
      }

      await client.query(`
        CREATE TABLE IF NOT EXISTS email_verification_tokens (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          code VARCHAR(6) NOT NULL,
          token VARCHAR(128) NOT NULL UNIQUE,
          expires_at TIMESTAMP NOT NULL,
          used_at TIMESTAMP,
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
      `);

      const verificationCode = String(crypto.randomInt(100000, 1000000));
      const verificationToken = crypto.randomBytes(32).toString('hex');
      await client.query(
        `INSERT INTO email_verification_tokens (user_id, code, token, expires_at, created_at)
         VALUES ($1, $2, $3, NOW() + INTERVAL '24 hours', NOW());`,
        [user.id, verificationCode, verificationToken]
      );

      await client.query('COMMIT');
      return { user, profile, verification: { code: verificationCode, token: verificationToken } };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  /**
   * Fetch role-specific profile + department info for a user.
   */
  async getRoleProfile(user) {
    if (!user) return null;
    const role = String(user.role || '').toLowerCase();

    if (role === 'alumni') {
      const { rows } = await db.query(
        `SELECT ap.*, d.code AS department_code, d.name AS department_name, d.faculty AS department_faculty
         FROM alumni_profiles ap
         LEFT JOIN departments d ON ap.department_id = d.id
         WHERE ap.user_id = $1;`,
        [user.id]
      );
      return rows[0] || null;
    }

    if (role === 'student') {
      const { rows } = await db.query(
        `SELECT sp.*, d.code AS department_code, d.name AS department_name, d.faculty AS department_faculty
         FROM student_profiles sp
         LEFT JOIN departments d ON sp.department_id = d.id
         WHERE sp.user_id = $1;`,
        [user.id]
      );
      return rows[0] || null;
    }

    if (role === 'academic_staff') {
      const { rows } = await db.query(
        `SELECT acp.*, d.code AS department_code, d.name AS department_name, d.faculty AS department_faculty
         FROM academic_profiles acp
         LEFT JOIN departments d ON acp.department_id = d.id
         WHERE acp.user_id = $1;`,
        [user.id]
      );
      return rows[0] || null;
    }

    return null;
  },

  /**
   * Create a fresh email verification code + token for an existing unverified user.
   */
  async createVerificationToken(userId) {
    await db.query(`
      CREATE TABLE IF NOT EXISTS email_verification_tokens (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        code VARCHAR(6) NOT NULL,
        token VARCHAR(128) NOT NULL UNIQUE,
        expires_at TIMESTAMP NOT NULL,
        used_at TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    const code = String(crypto.randomInt(100000, 1000000));
    const token = crypto.randomBytes(32).toString('hex');

    await db.query(
      `INSERT INTO email_verification_tokens (user_id, code, token, expires_at, created_at)
       VALUES ($1, $2, $3, NOW() + INTERVAL '24 hours', NOW());`,
      [userId, code, token]
    );

    return { code, token };
  },

  /**
   * Verify a user's email using the clickable token link.
   */
  async verifyEmailByToken(token) {
    if (!token) return null;
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query(
        `SELECT id, user_id FROM email_verification_tokens
         WHERE token = $1 AND used_at IS NULL AND expires_at > NOW()
         LIMIT 1;`,
        [token.trim()]
      );
      if (rows.length === 0) {
        await client.query('ROLLBACK');
        return null;
      }

      const record = rows[0];
      await client.query(
        'UPDATE email_verification_tokens SET used_at = NOW() WHERE user_id = $1 AND used_at IS NULL;',
        [record.user_id]
      );
      const userRes = await client.query(
        `UPDATE users SET is_verified = TRUE, updated_at = NOW()
         WHERE id = $1
         RETURNING id, email, role, first_name, last_name, phone, profile_image_url, is_active, is_verified, created_at, updated_at;`,
        [record.user_id]
      );

      await client.query('COMMIT');
      return userRes.rows.length > 0 ? formatUserRow(userRes.rows[0]) : null;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  /**
   * Verify a user's email using their email address + 6-digit code.
   */
  async verifyEmailByCode(email, code) {
    if (!email || !code) return null;
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query(
        `SELECT evt.id, evt.user_id
         FROM email_verification_tokens evt
         JOIN users u ON evt.user_id = u.id
         WHERE LOWER(u.email) = LOWER($1)
           AND evt.code = $2
           AND evt.used_at IS NULL
           AND evt.expires_at > NOW()
         ORDER BY evt.created_at DESC
         LIMIT 1;`,
        [email.trim(), String(code).trim()]
      );
      if (rows.length === 0) {
        await client.query('ROLLBACK');
        return null;
      }

      const record = rows[0];
      await client.query(
        'UPDATE email_verification_tokens SET used_at = NOW() WHERE user_id = $1 AND used_at IS NULL;',
        [record.user_id]
      );
      const userRes = await client.query(
        `UPDATE users SET is_verified = TRUE, updated_at = NOW()
         WHERE id = $1
         RETURNING id, email, role, first_name, last_name, phone, profile_image_url, is_active, is_verified, created_at, updated_at;`,
        [record.user_id]
      );

      await client.query('COMMIT');
      return userRes.rows.length > 0 ? formatUserRow(userRes.rows[0]) : null;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  /**
   * Create a password reset code + token valid for 1 hour.
   */
  async createPasswordResetToken(userId) {
    await db.query(`
      CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        code VARCHAR(6) NOT NULL,
        token VARCHAR(128) NOT NULL UNIQUE,
        expires_at TIMESTAMP NOT NULL,
        used_at TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    const code = String(crypto.randomInt(100000, 1000000));
    const token = crypto.randomBytes(32).toString('hex');

    await db.query(
      `INSERT INTO password_reset_tokens (user_id, code, token, expires_at, created_at)
       VALUES ($1, $2, $3, NOW() + INTERVAL '1 hour', NOW());`,
      [userId, code, token]
    );

    return { code, token };
  },

  /**
   * Reset user password using either clickable token or (email + 6-digit code).
   */
  async resetPassword({ email, code, token, newPassword }) {
    if (!newPassword) return null;
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      let record = null;
      if (token && token.trim()) {
        const { rows } = await client.query(
          `SELECT id, user_id FROM password_reset_tokens
           WHERE token = $1 AND used_at IS NULL AND expires_at > NOW()
           LIMIT 1;`,
          [token.trim()]
        );
        record = rows[0] || null;
      } else if (email && code) {
        const { rows } = await client.query(
          `SELECT prt.id, prt.user_id
           FROM password_reset_tokens prt
           JOIN users u ON prt.user_id = u.id
           WHERE LOWER(u.email) = LOWER($1)
             AND prt.code = $2
             AND prt.used_at IS NULL
             AND prt.expires_at > NOW()
           ORDER BY prt.created_at DESC
           LIMIT 1;`,
          [email.trim(), String(code).trim()]
        );
        record = rows[0] || null;
      }

      if (!record) {
        await client.query('ROLLBACK');
        return null;
      }

      const newHash = hashPassword(newPassword);
      await client.query(
        'UPDATE password_reset_tokens SET used_at = NOW() WHERE user_id = $1 AND used_at IS NULL;',
        [record.user_id]
      );
      const userRes = await client.query(
        `UPDATE users SET password_hash = $1, updated_at = NOW()
         WHERE id = $2
         RETURNING id, email, role, first_name, last_name, phone, profile_image_url, is_active, is_verified, created_at, updated_at;`,
        [newHash, record.user_id]
      );

      await client.query('COMMIT');
      return userRes.rows.length > 0 ? formatUserRow(userRes.rows[0]) : null;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  /**
   * Find the user for an OAuth 2.0 (GitHub / Google) sign-in inside a transaction: the account
   * already linked to this provider id, or an existing account with the same (verified) email,
   * which then gets linked. Returns null for a new person: they must first choose a role and
   * fill in their profile (see createOAuthUser), so no account is created with a guessed role.
   */
  async findOAuthUser({ provider, providerUserId, email, avatarUrl }) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      await client.query(`
        CREATE TABLE IF NOT EXISTS oauth_accounts (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          provider VARCHAR(30) NOT NULL CHECK (provider IN ('github', 'google')),
          provider_user_id VARCHAR(150) NOT NULL,
          provider_email VARCHAR(255),
          created_at TIMESTAMP NOT NULL DEFAULT NOW(),
          CONSTRAINT uq_oauth_provider_user UNIQUE (provider, provider_user_id)
        );
      `);

      // 1. Check existing OAuth link
      const linkRes = await client.query(
        `SELECT u.id, u.email, u.role, u.first_name, u.last_name, u.phone, u.profile_image_url, u.is_active, u.is_verified, u.created_at, u.updated_at
         FROM oauth_accounts oa
         JOIN users u ON oa.user_id = u.id
         WHERE oa.provider = $1 AND oa.provider_user_id = $2
         LIMIT 1;`,
        [provider, providerUserId]
      );

      if (linkRes.rows.length > 0) {
        await client.query('COMMIT');
        return formatUserRow(linkRes.rows[0]);
      }

      // 2. Check existing user by email and link OAuth account
      const existingRes = await client.query(
        `SELECT id, email, role, first_name, last_name, phone, profile_image_url, is_active, is_verified, created_at, updated_at
         FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1;`,
        [email]
      );

      let userRow = existingRes.rows[0] || null;
      if (!userRow) {
        await client.query('COMMIT');
        return null;
      }
      {
        const updatedRes = await client.query(
          `UPDATE users
           SET is_verified = TRUE,
               profile_image_url = COALESCE(profile_image_url, $1),
               updated_at = NOW()
           WHERE id = $2
           RETURNING id, email, role, first_name, last_name, phone, profile_image_url, is_active, is_verified, created_at, updated_at;`,
          [avatarUrl || null, userRow.id]
        );
        userRow = updatedRes.rows[0];
      }

      await client.query(
        `INSERT INTO oauth_accounts (user_id, provider, provider_user_id, provider_email, created_at)
         VALUES ($1, $2, $3, $4, NOW())
         ON CONFLICT (provider, provider_user_id) DO NOTHING;`,
        [userRow.id, provider, providerUserId, email.toLowerCase()]
      );

      await client.query('COMMIT');
      return formatUserRow(userRow);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  /**
   * Creates the account for a first-time OAuth sign-in once the person has chosen a role and
   * filled in their profile: same records as normal registration, already verified (the provider
   * verified the email), with a random password they never need, linked to the provider.
   */
  async createOAuthUser(oauth, formData) {
    const { user, verification } = await UserModel.registerWithProfile({
      ...formData,
      email: oauth.email,
      password: crypto.randomBytes(24).toString('hex')
    });
    const verified = await UserModel.verifyEmailByToken(verification.token);
    await db.query(
      `INSERT INTO oauth_accounts (user_id, provider, provider_user_id, provider_email, created_at)
       VALUES ($1, $2, $3, $4, NOW())
       ON CONFLICT (provider, provider_user_id) DO NOTHING;`,
      [user.id, oauth.provider, oauth.providerUserId, oauth.email]
    );
    if (oauth.avatarUrl) {
      await db.query('UPDATE users SET profile_image_url = $1 WHERE id = $2', [oauth.avatarUrl, user.id]);
    }
    return { ...(verified || user), profile_image_url: oauth.avatarUrl || (verified || user).profile_image_url };
  },

  /**
   * Update a user's avatar URL (profile_image_url).
   */
  async updateAvatar(userId, imageUrl) {
    const { rows } = await db.query(
      `UPDATE users SET profile_image_url = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, email, role, first_name, last_name, phone, profile_image_url, resume_url, is_active, is_verified, created_at, updated_at;`,
      [imageUrl, parseInt(userId, 10)]
    );
    return rows.length > 0 ? formatUserRow(rows[0]) : null;
  },

  /**
   * Update a user's PDF resume URL (resume_url).
   */
  async updateResume(userId, resumeUrl) {
    const { rows } = await db.query(
      `UPDATE users SET resume_url = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, email, role, first_name, last_name, phone, profile_image_url, resume_url, is_active, is_verified, created_at, updated_at;`,
      [resumeUrl, parseInt(userId, 10)]
    );
    return rows.length > 0 ? formatUserRow(rows[0]) : null;
  },

  /**
   * Update user's core personal settings and role-specific profile details atomically.
   */
  async updateProfileSettings(userId, payload) {
    const numId = parseInt(userId, 10);
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      const existingRes = await client.query(
        'SELECT id, role, first_name, last_name, phone FROM users WHERE id = $1;',
        [numId]
      );
      if (existingRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return null;
      }
      const existing = existingRes.rows[0];

      const firstName = (payload.first_name || existing.first_name || '').trim();
      const lastName = (payload.last_name || existing.last_name || '').trim();
      const phone = payload.phone !== undefined ? (payload.phone.trim() || null) : existing.phone;

      const userRes = await client.query(
        `UPDATE users
         SET first_name = $1, last_name = $2, phone = $3, updated_at = NOW()
         WHERE id = $4
         RETURNING id, email, role, first_name, last_name, phone, profile_image_url, resume_url, is_active, is_verified, created_at, updated_at;`,
        [firstName, lastName, phone, numId]
      );

      const role = String(existing.role || '').toLowerCase();
      if (role === 'alumni') {
        const availableForMentorship =
          payload.available_for_mentorship === 'on' ||
          payload.available_for_mentorship === 'true' ||
          payload.available_for_mentorship === true;
        await client.query(
          `UPDATE alumni_profiles
           SET current_job_title = $1,
               current_company = $2,
               current_city = $3,
               linkedin_url = $4,
               bio = $5,
               available_for_mentorship = $6,
               updated_at = NOW()
           WHERE user_id = $7;`,
          [
            payload.current_job_title ? payload.current_job_title.trim() : null,
            payload.current_company ? payload.current_company.trim() : null,
            payload.current_city ? payload.current_city.trim() : null,
            payload.linkedin_url ? payload.linkedin_url.trim() : null,
            payload.bio ? payload.bio.trim() : null,
            availableForMentorship,
            numId
          ]
        );
      } else if (role === 'student') {
        await client.query(
          `UPDATE student_profiles
           SET interests = $1,
               career_goals = $2,
               updated_at = NOW()
           WHERE user_id = $3;`,
          [
            payload.interests ? payload.interests.trim() : null,
            payload.career_goals ? payload.career_goals.trim() : null,
            numId
          ]
        );
      } else if (role === 'academic_staff') {
        await client.query(
          `UPDATE academic_profiles
           SET academic_title = COALESCE(NULLIF($1, ''), academic_title),
               office_location = $2,
               research_areas = $3,
               office_hours = $4,
               updated_at = NOW()
           WHERE user_id = $5;`,
          [
            payload.academic_title ? payload.academic_title.trim() : '',
            payload.office_location ? payload.office_location.trim() : null,
            payload.research_areas ? payload.research_areas.trim() : null,
            payload.office_hours ? payload.office_hours.trim() : null,
            numId
          ]
        );
      }

      await client.query('COMMIT');
      return formatUserRow(userRes.rows[0]);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  /**
   * Get total count of users.
   */
  async count() {
    const { rows } = await db.query('SELECT count(*)::int as count FROM users;');
    return rows[0].count;
  }
};

module.exports = UserModel;
