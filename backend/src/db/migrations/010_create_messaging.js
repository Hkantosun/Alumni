/**
 * Migration 010: Connections and direct messages (LinkedIn-style)
 *   - connections: one row per pair of users. A request starts as 'pending'; the addressee
 *     accepts it ('accepted') or declines it (the row is deleted, so it can be sent again later).
 *     An accepted connection is also the conversation that messages belong to.
 *   - messages: plain-text messages inside an accepted connection; read_at marks when the
 *     other side opened them.
 *   - user_blocks: a blocked user cannot send a request or a message to the blocker.
 */
module.exports = {
  name: '010_create_messaging',
  async up(client) {
    await client.query(`
      CREATE TABLE IF NOT EXISTS connections (
        id SERIAL PRIMARY KEY,
        requester_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        addressee_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted')),
        note VARCHAR(300),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        responded_at TIMESTAMP,
        last_message_at TIMESTAMP,
        CHECK (requester_id <> addressee_id)
      );
      CREATE UNIQUE INDEX IF NOT EXISTS uq_connections_pair
        ON connections (LEAST(requester_id, addressee_id), GREATEST(requester_id, addressee_id));
      CREATE INDEX IF NOT EXISTS idx_connections_requester ON connections(requester_id, status);
      CREATE INDEX IF NOT EXISTS idx_connections_addressee ON connections(addressee_id, status);

      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        connection_id INTEGER NOT NULL REFERENCES connections(id) ON DELETE CASCADE,
        sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        read_at TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_messages_connection ON messages(connection_id, id DESC);
      CREATE INDEX IF NOT EXISTS idx_messages_unread ON messages(connection_id, sender_id) WHERE read_at IS NULL;

      CREATE TABLE IF NOT EXISTS user_blocks (
        blocker_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        blocked_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        PRIMARY KEY (blocker_id, blocked_id),
        CHECK (blocker_id <> blocked_id)
      );
    `);
  },
  async down(client) {
    await client.query(`
      DROP TABLE IF EXISTS user_blocks;
      DROP TABLE IF EXISTS messages;
      DROP TABLE IF EXISTS connections;
    `);
  }
};
