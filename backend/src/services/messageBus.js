/**
 * MessageBus - delivers messaging events to the browsers of the users they concern.
 *
 * Each open browser tab keeps one Server-Sent Events stream (GET /api/messages/stream),
 * registered here under its user id. Events go through a Redis channel, so with several
 * backend processes a message reaches the user whichever process holds the stream.
 * Without Redis, events are delivered inside this process only.
 *
 * Zero-dependency like RedisService: a long-lived socket speaks RESP2 SUBSCRIBE itself.
 */

const net = require('net');
const RedisService = require('./redisService');

const CHANNEL = 'alumni:messaging';
const REDIS_HOST = process.env.REDIS_HOST || 'redis';
const REDIS_PORT = parseInt(process.env.REDIS_PORT || '6379', 10);

const streams = new Map(); // userId -> Set of res
let subscriberReady = false;
let subscriberStarted = false;
let retryMs = 1000;

/**
 * Reads complete RESP2 replies off the front of a buffer.
 * Returns { values, rest }: parsed replies (arrays become JS arrays) and the unread bytes.
 */
function parseReplies(buffer) {
  const values = [];
  let offset = 0;

  function readLine(at) {
    const end = buffer.indexOf('\r\n', at);
    return end === -1 ? null : { line: buffer.slice(at, end).toString('utf8'), next: end + 2 };
  }

  function readValue(at) {
    if (at >= buffer.length) return null;
    const head = readLine(at + 1);
    if (!head) return null;
    const type = String.fromCharCode(buffer[at]);
    if (type === '+' || type === '-') return { value: head.line, next: head.next };
    if (type === ':') return { value: parseInt(head.line, 10), next: head.next };
    if (type === '$') {
      const len = parseInt(head.line, 10);
      if (len === -1) return { value: null, next: head.next };
      if (buffer.length < head.next + len + 2) return null;
      return { value: buffer.slice(head.next, head.next + len).toString('utf8'), next: head.next + len + 2 };
    }
    if (type === '*') {
      const count = parseInt(head.line, 10);
      const items = [];
      let next = head.next;
      for (let i = 0; i < count; i += 1) {
        const item = readValue(next);
        if (!item) return null;
        items.push(item.value);
        next = item.next;
      }
      return { value: items, next };
    }
    throw new Error(`Unexpected RESP type ${type}`);
  }

  for (;;) {
    const item = readValue(offset);
    if (!item) break;
    values.push(item.value);
    offset = item.next;
  }
  return { values, rest: buffer.slice(offset) };
}

function writeEvent(res, event) {
  res.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
}

function deliverLocal(userIds, event) {
  for (const id of userIds) {
    const set = streams.get(Number(id));
    if (!set) continue;
    for (const res of set) writeEvent(res, event);
  }
}

function startSubscriber() {
  if (subscriberStarted) return;
  subscriberStarted = true;
  const connect = () => {
    const socket = net.createConnection({ host: REDIS_HOST, port: REDIS_PORT });
    let pending = Buffer.alloc(0);
    socket.on('connect', () => {
      socket.write(`*2\r\n$9\r\nSUBSCRIBE\r\n$${Buffer.byteLength(CHANNEL)}\r\n${CHANNEL}\r\n`);
    });
    socket.on('data', chunk => {
      pending = Buffer.concat([pending, chunk]);
      let parsed;
      try {
        parsed = parseReplies(pending);
      } catch (err) {
        socket.destroy(err);
        return;
      }
      pending = parsed.rest;
      for (const reply of parsed.values) {
        if (!Array.isArray(reply)) continue;
        if (reply[0] === 'subscribe') {
          subscriberReady = true;
          retryMs = 1000;
        } else if (reply[0] === 'message' && reply[1] === CHANNEL) {
          try {
            const { to, event } = JSON.parse(reply[2]);
            deliverLocal(to, event);
          } catch {
            // ignore malformed payloads
          }
        }
      }
    });
    const retry = () => {
      if (!subscriberReady && socket.destroyed === false) socket.destroy();
      subscriberReady = false;
      setTimeout(connect, retryMs).unref();
      retryMs = Math.min(retryMs * 2, 30000);
    };
    socket.once('close', retry);
    socket.on('error', () => {}); // 'close' follows and retries
  };
  connect();
}

const MessageBus = {
  CHANNEL,
  parseReplies,

  /** Sends one event to every open stream of the given users */
  async publish(userIds, event) {
    const to = [...new Set(userIds.map(Number))];
    if (subscriberReady) {
      try {
        await RedisService.publish(CHANNEL, JSON.stringify({ to, event }));
        return;
      } catch {
        // fall back to this process
      }
    }
    deliverLocal(to, event);
  },

  /** Turns the response into an SSE stream for the user until the browser goes away */
  openStream(req, res, userId) {
    startSubscriber();
    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();
    res.write('retry: 5000\n\n');
    writeEvent(res, { type: 'ready' });

    const id = Number(userId);
    if (!streams.has(id)) streams.set(id, new Set());
    streams.get(id).add(res);

    // Proxies close idle connections; a comment line every 25 s keeps it open
    const heartbeat = setInterval(() => res.write(': ping\n\n'), 25000);
    req.on('close', () => {
      clearInterval(heartbeat);
      const set = streams.get(id);
      if (set) {
        set.delete(res);
        if (!set.size) streams.delete(id);
      }
    });
  },

  openStreamCount(userId) {
    const set = streams.get(Number(userId));
    return set ? set.size : 0;
  }
};

module.exports = MessageBus;
