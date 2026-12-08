/**
 * PostgreSQL Messaging Model
 * Connections (requests and accepted pairs), the messages inside them, and user blocks.
 * One row per pair of users: uq_connections_pair keys on (LEAST, GREATEST) of the two ids.
 */

const db = require('../db/db');

const MessagingModel = {
  // The other user of a request: only active accounts can be asked
  async getActiveUser(id) {
    const { rows } = await db.query(
      `SELECT id, first_name, last_name, role, profile_image_url FROM users
       WHERE id = $1 AND is_active = TRUE`,
      [id]
    );
    return rows[0] || null;
  },

  async getById(id) {
    const { rows } = await db.query('SELECT * FROM connections WHERE id = $1', [id]);
    return rows[0] || null;
  },

  async getPair(a, b) {
    const { rows } = await db.query(
      `SELECT * FROM connections
       WHERE LEAST(requester_id, addressee_id) = LEAST($1::int, $2::int)
         AND GREATEST(requester_id, addressee_id) = GREATEST($1::int, $2::int)`,
      [a, b]
    );
    return rows[0] || null;
  },

  // True when either user blocked the other
  async isBlocked(a, b) {
    const { rows } = await db.query(
      `SELECT 1 FROM user_blocks
       WHERE (blocker_id = $1 AND blocked_id = $2) OR (blocker_id = $2 AND blocked_id = $1)
       LIMIT 1`,
      [a, b]
    );
    return rows.length > 0;
  },

  async createRequest(requesterId, addresseeId, note) {
    const { rows } = await db.query(
      `INSERT INTO connections (requester_id, addressee_id, note)
       VALUES ($1, $2, $3) RETURNING *`,
      [requesterId, addresseeId, note || null]
    );
    return rows[0];
  },

  async accept(id) {
    const { rows } = await db.query(
      `UPDATE connections SET status = 'accepted', responded_at = NOW()
       WHERE id = $1 AND status = 'pending' RETURNING *`,
      [id]
    );
    return rows[0] || null;
  },

  async remove(id) {
    const { rowCount } = await db.query('DELETE FROM connections WHERE id = $1', [id]);
    return rowCount > 0;
  },

  /**
   * Every connection of the user (pending both ways and accepted), with the other user,
   * the last message and how many messages the user has not read yet.
   */
  async listForUser(userId) {
    const { rows } = await db.query(
      `SELECT c.*, u.id AS other_id, u.first_name, u.last_name, u.role, u.profile_image_url,
              lm.body AS last_body, lm.sender_id AS last_sender_id, lm.created_at AS last_created_at,
              (SELECT COUNT(*)::int FROM messages m
                WHERE m.connection_id = c.id AND m.sender_id <> $1 AND m.read_at IS NULL) AS unread
       FROM connections c
       JOIN users u ON u.id = CASE WHEN c.requester_id = $1 THEN c.addressee_id ELSE c.requester_id END
       LEFT JOIN LATERAL (
         SELECT body, sender_id, created_at FROM messages
         WHERE connection_id = c.id ORDER BY id DESC LIMIT 1
       ) lm ON TRUE
       WHERE (c.requester_id = $1 OR c.addressee_id = $1) AND u.is_active = TRUE
       ORDER BY COALESCE(c.last_message_at, c.responded_at, c.created_at) DESC, c.id DESC`,
      [userId]
    );
    return rows;
  },

  // Counts for the header bell
  async summary(userId) {
    const { rows } = await db.query(
      `SELECT
         (SELECT COUNT(*)::int FROM messages m JOIN connections c ON c.id = m.connection_id
           WHERE (c.requester_id = $1 OR c.addressee_id = $1) AND c.status = 'accepted'
             AND m.sender_id <> $1 AND m.read_at IS NULL) AS unread,
         (SELECT COUNT(*)::int FROM connections c JOIN users u ON u.id = c.requester_id
           WHERE c.addressee_id = $1 AND c.status = 'pending' AND u.is_active = TRUE) AS requests`,
      [userId]
    );
    return rows[0];
  },

  // Newest first in the query, returned oldest first for display
  async listMessages(connectionId, { beforeId = null, limit = 40 } = {}) {
    const { rows } = await db.query(
      `SELECT id, connection_id, sender_id, body, created_at, read_at FROM messages
       WHERE connection_id = $1 AND ($2::int IS NULL OR id < $2::int)
       ORDER BY id DESC LIMIT $3`,
      [connectionId, beforeId, limit + 1]
    );
    const hasMore = rows.length > limit;
    return { messages: rows.slice(0, limit).reverse(), hasMore };
  },

  async addMessage(connectionId, senderId, body) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query(
        `INSERT INTO messages (connection_id, sender_id, body) VALUES ($1, $2, $3)
         RETURNING id, connection_id, sender_id, body, created_at, read_at`,
        [connectionId, senderId, body]
      );
      await client.query('UPDATE connections SET last_message_at = $2 WHERE id = $1', [connectionId, rows[0].created_at]);
      await client.query('COMMIT');
      return rows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  // Marks the other side's messages as read; returns how many changed
  async markRead(connectionId, readerId) {
    const { rowCount } = await db.query(
      `UPDATE messages SET read_at = NOW()
       WHERE connection_id = $1 AND sender_id <> $2 AND read_at IS NULL`,
      [connectionId, readerId]
    );
    return rowCount;
  },

  // Blocking also ends any request or connection between the two
  async block(blockerId, blockedId) {
    await db.query(
      'INSERT INTO user_blocks (blocker_id, blocked_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [blockerId, blockedId]
    );
    const pair = await MessagingModel.getPair(blockerId, blockedId);
    if (pair) await MessagingModel.remove(pair.id);
    return pair;
  },

  async unblock(blockerId, blockedId) {
    const { rowCount } = await db.query(
      'DELETE FROM user_blocks WHERE blocker_id = $1 AND blocked_id = $2',
      [blockerId, blockedId]
    );
    return rowCount > 0;
  },

  async hasBlocked(blockerId, blockedId) {
    const { rows } = await db.query(
      'SELECT 1 FROM user_blocks WHERE blocker_id = $1 AND blocked_id = $2',
      [blockerId, blockedId]
    );
    return rows.length > 0;
  }
};

module.exports = MessagingModel;
