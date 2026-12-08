/**
 * Messaging rules that need no database: text limits, the state of a connection
 * as one side sees it, and the shape the API sends to the browser.
 */

const MAX_BODY = 2000;
const MAX_NOTE = 300;

// Plain text only: trims, unifies line breaks and keeps at most one empty line in a row
function cleanText(value, max) {
  const text = String(value == null ? '' : value)
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (!text) return { text: '', error: null };
  if (text.length > max) return { text, error: `En fazla ${max} karakter yazabilirsiniz.` };
  return { text, error: null };
}

const cleanBody = value => cleanText(value, MAX_BODY);
const cleanNote = value => cleanText(value, MAX_NOTE);

function isSide(conn, userId) {
  return Boolean(conn) && (conn.requester_id === userId || conn.addressee_id === userId);
}

function otherSideId(conn, userId) {
  return conn.requester_id === userId ? conn.addressee_id : conn.requester_id;
}

/**
 * How the viewer stands with another user:
 * 'self' | 'blocked' | 'none' | 'outgoing' (viewer asked) | 'incoming' (viewer was asked) | 'connected'
 */
function connectionState(conn, viewerId, otherId, blocked = false) {
  if (viewerId === otherId) return 'self';
  if (blocked) return 'blocked';
  if (!conn) return 'none';
  if (conn.status === 'accepted') return 'connected';
  return conn.requester_id === viewerId ? 'outgoing' : 'incoming';
}

function fullName(row) {
  return `${row.first_name || ''} ${row.last_name || ''}`.trim();
}

// One row of MessagingModel.listForUser, as the viewer sees it
function shapeConnection(row, viewerId) {
  return {
    id: row.id,
    state: connectionState(row, viewerId, row.other_id),
    note: row.note || null,
    createdAt: row.created_at,
    lastMessageAt: row.last_message_at || null,
    unread: row.unread || 0,
    lastMessage: row.last_body == null ? null : {
      body: row.last_body.length > 120 ? `${row.last_body.slice(0, 117)}...` : row.last_body,
      mine: row.last_sender_id === viewerId,
      createdAt: row.last_created_at
    },
    user: {
      id: row.other_id,
      name: fullName(row),
      role: row.role,
      photo: row.profile_image_url || null
    }
  };
}

function shapeMessage(row, viewerId) {
  return {
    id: row.id,
    connectionId: row.connection_id,
    body: row.body,
    mine: row.sender_id === viewerId,
    senderId: row.sender_id,
    createdAt: row.created_at,
    readAt: row.read_at || null
  };
}

module.exports = {
  MAX_BODY, MAX_NOTE, cleanBody, cleanNote, isSide, otherSideId,
  connectionState, fullName, shapeConnection, shapeMessage
};
