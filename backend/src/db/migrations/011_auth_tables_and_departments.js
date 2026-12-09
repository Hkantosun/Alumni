/**
 * Migration 011: Tables that existed only in schema.sql, so a database built from migrations
 * alone (production) has everything the app uses.
 *   - users.resume_url: the user's own CV link
 *   - email_verification_tokens / password_reset_tokens: 6-digit code + link token, one-time use
 *   - oauth_accounts: GitHub / Google sign-in linked to a user
 *   - departments: the five İktisat Fakültesi departments registration needs (left alone if present)
 * Every statement is IF NOT EXISTS / ON CONFLICT DO NOTHING, so databases created from schema.sql
 * pass through unchanged.
 */
module.exports = {
  name: '011_auth_tables_and_departments',
  async up(client) {
    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS resume_url VARCHAR(500);

      CREATE TABLE IF NOT EXISTS email_verification_tokens (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        code VARCHAR(6) NOT NULL,
        token VARCHAR(128) NOT NULL UNIQUE,
        expires_at TIMESTAMP NOT NULL,
        used_at TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        code VARCHAR(6) NOT NULL,
        token VARCHAR(128) NOT NULL UNIQUE,
        expires_at TIMESTAMP NOT NULL,
        used_at TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS oauth_accounts (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        provider VARCHAR(30) NOT NULL CHECK (provider IN ('github', 'google')),
        provider_user_id VARCHAR(150) NOT NULL,
        provider_email VARCHAR(255),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT uq_oauth_provider_user UNIQUE (provider, provider_user_id)
      );

      INSERT INTO departments (code, name, faculty, description) VALUES
        ('YBS', 'Yönetim Bilişim Sistemleri', 'İktisat Fakültesi', 'İşletme ile bilişimin kesiştiği alan: bilgi sistemleri, veri yönetimi ve dijital dönüşüm.'),
        ('IKT', 'İktisat', 'İktisat Fakültesi', 'Üretim, tüketim, piyasalar ve para politikası üzerine iktisat kuramı ve uygulaması.'),
        ('EKO', 'Ekonometri', 'İktisat Fakültesi', 'İktisadi verinin istatistik ve matematikle ölçülmesi, modellenmesi ve öngörülmesi.'),
        ('MLY', 'Maliye', 'İktisat Fakültesi', 'Kamu gelirleri, bütçe, vergi sistemi ve kamu ekonomisi.'),
        ('ISL', 'İşletme', 'İktisat Fakültesi', 'Yönetim, finans, pazarlama, muhasebe ve girişimcilik.')
      ON CONFLICT (code) DO NOTHING;
    `);
  },
  async down(client) {
    // Departments stay: users and postings reference them
    await client.query(`
      DROP TABLE IF EXISTS oauth_accounts;
      DROP TABLE IF EXISTS password_reset_tokens;
      DROP TABLE IF EXISTS email_verification_tokens;
      ALTER TABLE users DROP COLUMN IF EXISTS resume_url;
    `);
  }
};
