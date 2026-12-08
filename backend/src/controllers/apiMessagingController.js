/**
 * ApiMessagingController - connection requests and direct messages (LinkedIn-style).
 *
 * A user sends a connection request (with an optional note). When the other side accepts,
 * the connection becomes a conversation and both can message each other. Every change is
 * pushed to the browsers of both users over Server-Sent Events (MessageBus).
 *
 * Routes:
 *   /api/connections          GET list, POST request
 *   /api/connections/:id      accept, decline, DELETE (withdraw or remove)
 *   /api/connections/block    POST block, DELETE /block/:userId unblock
 *   /api/messages/summary     counts and recent items for the header bell
 *   /api/messages/stream      SSE stream
 *   /api/messages/:id         GET history (marks read), POST send, POST /:id/read
 */

const MessagingModel = require('../models/messagingModel');
const MessageBus = require('../services/messageBus');
const {
  cleanBody, cleanNote, isSide, otherSideId, connectionState, fullName, shapeConnection, shapeMessage
} = require('../utils/messaging');

function toId(value) {
  const id = Number.parseInt(value, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function fail(res, status, error) {
  return res.status(status).json({ error });
}

function handle(name, fn) {
  return async (req, res) => {
    try {
      await fn(req, res);
    } catch (err) {
      console.error(`Error in messaging ${name}:`, err);
      if (!res.headersSent) fail(res, 500, 'Mesajlaşma işlemi sırasında bir hata oluştu.');
    }
  };
}

// Loads the connection and checks the signed-in user is one of its two sides
async function loadOwnConnection(req, res) {
  const id = toId(req.params.id);
  const conn = id && await MessagingModel.getById(id);
  if (!conn || !isSide(conn, req.user.id)) {
    fail(res, 404, 'Bağlantı bulunamadı.');
    return null;
  }
  return conn;
}

function senderBrief(user) {
  return { id: user.id, name: user.name };
}

const ApiMessagingController = {
  list: handle('list', async (req, res) => {
    const rows = await MessagingModel.listForUser(req.user.id);
    const all = rows.map(r => shapeConnection(r, req.user.id));
    res.json({
      connections: all.filter(c => c.state === 'connected'),
      incoming: all.filter(c => c.state === 'incoming'),
      outgoing: all.filter(c => c.state === 'outgoing')
    });
  }),

  // State with one user, for the button on their profile
  status: handle('status', async (req, res) => {
    const otherId = toId(req.params.userId);
    if (!otherId) return fail(res, 400, 'Geçersiz kullanıcı.');
    const [conn, blocked, iBlocked] = await Promise.all([
      MessagingModel.getPair(req.user.id, otherId),
      MessagingModel.isBlocked(req.user.id, otherId),
      MessagingModel.hasBlocked(req.user.id, otherId)
    ]);
    res.json({
      state: connectionState(conn, req.user.id, otherId, blocked),
      connectionId: conn ? conn.id : null,
      blockedByMe: iBlocked
    });
  }),

  request: handle('request', async (req, res) => {
    const me = req.user.id;
    const otherId = toId((req.body || {}).user_id);
    if (!otherId || otherId === me) return fail(res, 400, 'Kendinize bağlantı isteği gönderemezsiniz.');
    const note = cleanNote((req.body || {}).note);
    if (note.error) return fail(res, 400, note.error);

    const other = await MessagingModel.getActiveUser(otherId);
    if (!other) return fail(res, 404, 'Kullanıcı bulunamadı.');
    if (await MessagingModel.isBlocked(me, otherId)) return fail(res, 403, 'Bu kullanıcıya istek gönderilemiyor.');

    const existing = await MessagingModel.getPair(me, otherId);
    if (existing) {
      if (existing.status === 'accepted') return fail(res, 409, 'Bu kişiyle zaten bağlantınız var.');
      if (existing.requester_id === me) return fail(res, 409, 'İsteğiniz zaten gönderildi.');
      // They had already asked you: sending back means yes
      const accepted = await MessagingModel.accept(existing.id);
      await MessageBus.publish([me, otherId], { type: 'accepted', connectionId: existing.id, by: senderBrief(req.user) });
      return res.status(200).json({ state: 'connected', connectionId: accepted.id, message: 'Bağlantı kuruldu.' });
    }

    let conn;
    try {
      conn = await MessagingModel.createRequest(me, otherId, note.text);
    } catch (err) {
      if (err.code === '23505') return fail(res, 409, 'İsteğiniz zaten gönderildi.');
      throw err;
    }
    await MessageBus.publish([otherId, me], { type: 'request', connectionId: conn.id, from: senderBrief(req.user) });
    res.status(201).json({ state: 'outgoing', connectionId: conn.id, message: `Bağlantı isteği ${fullName(other)} kişisine gönderildi.` });
  }),

  accept: handle('accept', async (req, res) => {
    const conn = await loadOwnConnection(req, res);
    if (!conn) return;
    if (conn.status !== 'pending' || conn.addressee_id !== req.user.id) return fail(res, 409, 'Bu isteği kabul edemezsiniz.');
    await MessagingModel.accept(conn.id);
    await MessageBus.publish([conn.requester_id, conn.addressee_id], { type: 'accepted', connectionId: conn.id, by: senderBrief(req.user) });
    res.json({ state: 'connected', connectionId: conn.id, message: 'Bağlantı isteği kabul edildi.' });
  }),

  decline: handle('decline', async (req, res) => {
    const conn = await loadOwnConnection(req, res);
    if (!conn) return;
    if (conn.status !== 'pending' || conn.addressee_id !== req.user.id) return fail(res, 409, 'Bu isteği reddedemezsiniz.');
    await MessagingModel.remove(conn.id);
    // The requester is not told; their request just disappears from your list
    await MessageBus.publish([req.user.id], { type: 'removed', connectionId: conn.id });
    res.json({ state: 'none', message: 'İstek kaldırıldı.' });
  }),

  // Withdraw your own pending request, or end an accepted connection (its messages go too)
  remove: handle('remove', async (req, res) => {
    const conn = await loadOwnConnection(req, res);
    if (!conn) return;
    if (conn.status === 'pending' && conn.requester_id !== req.user.id) {
      return fail(res, 409, 'Gelen bir isteği reddetmek için "Reddet" seçeneğini kullanın.');
    }
    await MessagingModel.remove(conn.id);
    await MessageBus.publish([conn.requester_id, conn.addressee_id], { type: 'removed', connectionId: conn.id });
    res.json({ state: 'none', message: conn.status === 'pending' ? 'İstek geri çekildi.' : 'Bağlantı kaldırıldı.' });
  }),

  block: handle('block', async (req, res) => {
    const otherId = toId((req.body || {}).user_id);
    if (!otherId || otherId === req.user.id) return fail(res, 400, 'Geçersiz kullanıcı.');
    if (!await MessagingModel.getActiveUser(otherId)) return fail(res, 404, 'Kullanıcı bulunamadı.');
    const removed = await MessagingModel.block(req.user.id, otherId);
    if (removed) await MessageBus.publish([removed.requester_id, removed.addressee_id], { type: 'removed', connectionId: removed.id });
    res.json({ state: 'blocked', message: 'Kullanıcı engellendi. Size istek ve mesaj gönderemez.' });
  }),

  unblock: handle('unblock', async (req, res) => {
    const otherId = toId(req.params.userId);
    if (!otherId) return fail(res, 400, 'Geçersiz kullanıcı.');
    await MessagingModel.unblock(req.user.id, otherId);
    res.json({ state: 'none', message: 'Engel kaldırıldı.' });
  }),

  // Header bell: totals plus the latest incoming requests and unread conversations
  summary: handle('summary', async (req, res) => {
    const [counts, rows] = await Promise.all([
      MessagingModel.summary(req.user.id),
      MessagingModel.listForUser(req.user.id)
    ]);
    const all = rows.map(r => shapeConnection(r, req.user.id));
    const requests = all.filter(c => c.state === 'incoming').slice(0, 5);
    const unread = all.filter(c => c.state === 'connected' && c.unread > 0).slice(0, 5);
    const recent = all.filter(c => c.state === 'connected' && c.unread === 0 && c.lastMessage).slice(0, Math.max(0, 5 - unread.length));
    res.json({
      unread: counts.unread,
      requests: counts.requests,
      total: counts.unread + counts.requests,
      items: { requests, unread, recent }
    });
  }),

  stream(req, res) {
    MessageBus.openStream(req, res, req.user.id);
  },

  history: handle('history', async (req, res) => {
    const conn = await loadOwnConnection(req, res);
    if (!conn) return;
    if (conn.status !== 'accepted') return fail(res, 409, 'Mesajlaşmak için bağlantı isteğinin kabul edilmesi gerekir.');
    const beforeId = toId(req.query.before);
    const [{ messages, hasMore }, other] = await Promise.all([
      MessagingModel.listMessages(conn.id, { beforeId }),
      MessagingModel.getActiveUser(otherSideId(conn, req.user.id))
    ]);
    if (!beforeId) {
      const changed = await MessagingModel.markRead(conn.id, req.user.id);
      if (changed) await MessageBus.publish([conn.requester_id, conn.addressee_id], { type: 'read', connectionId: conn.id, readerId: req.user.id });
    }
    res.json({
      connection: {
        id: conn.id,
        user: other ? { id: other.id, name: fullName(other), role: other.role, photo: other.profile_image_url || null } : null
      },
      messages: messages.map(m => shapeMessage(m, req.user.id)),
      hasMore
    });
  }),

  send: handle('send', async (req, res) => {
    const conn = await loadOwnConnection(req, res);
    if (!conn) return;
    if (conn.status !== 'accepted') return fail(res, 409, 'Mesajlaşmak için bağlantı isteğinin kabul edilmesi gerekir.');
    const otherId = otherSideId(conn, req.user.id);
    if (await MessagingModel.isBlocked(req.user.id, otherId)) return fail(res, 403, 'Bu kullanıcıya mesaj gönderilemiyor.');
    const body = cleanBody((req.body || {}).body);
    if (body.error) return fail(res, 400, body.error);
    if (!body.text) return fail(res, 400, 'Boş mesaj gönderilemez.');

    const row = await MessagingModel.addMessage(conn.id, req.user.id, body.text);
    // Each side gets the message from its own point of view (mine true / false)
    await MessageBus.publish([req.user.id], { type: 'message', connectionId: conn.id, message: shapeMessage(row, req.user.id) });
    await MessageBus.publish([otherId], { type: 'message', connectionId: conn.id, message: shapeMessage(row, otherId), from: senderBrief(req.user) });
    res.status(201).json({ message: shapeMessage(row, req.user.id) });
  }),

  read: handle('read', async (req, res) => {
    const conn = await loadOwnConnection(req, res);
    if (!conn) return;
    const changed = await MessagingModel.markRead(conn.id, req.user.id);
    if (changed) await MessageBus.publish([conn.requester_id, conn.addressee_id], { type: 'read', connectionId: conn.id, readerId: req.user.id });
    res.json({ read: changed });
  })
};

module.exports = ApiMessagingController;
