/**
 * Migration 012: Files and pictures attached to an announcement.
 *   - kind: 'image' (shown in the announcement) or 'file' (offered for download)
 *   - file_name: the name the author uploaded, used as the download name
 * Rows go with their announcement (ON DELETE CASCADE).
 */
module.exports = {
  name: '012_announcement_attachments',
  async up(client) {
    await client.query(`
      CREATE TABLE IF NOT EXISTS announcement_attachments (
        id SERIAL PRIMARY KEY,
        announcement_id INTEGER NOT NULL REFERENCES announcements(id) ON DELETE CASCADE,
        url VARCHAR(500) NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        mime_type VARCHAR(100) NOT NULL,
        size_bytes INTEGER NOT NULL,
        kind VARCHAR(10) NOT NULL CHECK (kind IN ('image', 'file')),
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_announcement_attachments_announcement
        ON announcement_attachments (announcement_id);
    `);
  },
  async down(client) {
    await client.query('DROP TABLE IF EXISTS announcement_attachments;');
  }
};
