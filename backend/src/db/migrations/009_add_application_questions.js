/**
 * Migration 009: Screening questions and richer applications
 *   - job_postings.questions: questions the poster asks every applicant (JSON array of
 *     { id, label, type: yes_no | number | select | text, options?, required })
 *   - applications.answers: the applicant's answers, saved with the question text so later
 *     edits to the posting do not change what was answered (JSON array of { id, label, answer })
 *   - applications.contact_phone: phone number given on the application
 */
module.exports = {
  name: '009_add_application_questions',
  async up(client) {
    await client.query(`
      ALTER TABLE job_postings ADD COLUMN IF NOT EXISTS questions JSONB NOT NULL DEFAULT '[]'::jsonb;
      ALTER TABLE applications ADD COLUMN IF NOT EXISTS answers JSONB NOT NULL DEFAULT '[]'::jsonb;
      ALTER TABLE applications ADD COLUMN IF NOT EXISTS contact_phone VARCHAR(30);
    `);
  },
  async down(client) {
    await client.query(`
      ALTER TABLE applications DROP COLUMN IF EXISTS contact_phone;
      ALTER TABLE applications DROP COLUMN IF EXISTS answers;
      ALTER TABLE job_postings DROP COLUMN IF EXISTS questions;
    `);
  }
};
