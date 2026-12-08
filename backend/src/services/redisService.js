/**
 * RedisService - Lightweight Zero-Dependency RESP2 Client for Redis 7
 * Provides Cache (getJson/setJson/del), Atomic Rate Limiting (incrementWithWindow) and PUBLISH
 * (the long-lived SUBSCRIBE socket lives in messageBus.js)
 * with graceful degradation if Redis is temporarily unavailable.
 */

const net = require('net');

const REDIS_HOST = process.env.REDIS_HOST || 'redis';
const REDIS_PORT = parseInt(process.env.REDIS_PORT || '6379', 10);

function encodeCommand(args) {
  let out = `*${args.length}\r\n`;
  for (const arg of args) {
    const str = String(arg);
    const byteLen = Buffer.byteLength(str, 'utf8');
    out += `$${byteLen}\r\n${str}\r\n`;
  }
  return out;
}

function parseResp(buffer) {
  if (!buffer || buffer.length === 0) return { incomplete: true };
  const prefix = String.fromCharCode(buffer[0]);
  const lineEnd = buffer.indexOf('\r\n');
  if (lineEnd === -1) return { incomplete: true };

  if (prefix === '+' || prefix === '-' || prefix === ':') {
    const line = buffer.slice(1, lineEnd).toString('utf8');
    if (prefix === '-') return { error: new Error(line) };
    if (prefix === ':') return { value: parseInt(line, 10) };
    return { value: line };
  }

  if (prefix === '$') {
    const len = parseInt(buffer.slice(1, lineEnd).toString('utf8'), 10);
    if (len === -1) return { value: null };
    const start = lineEnd + 2;
    const end = start + len;
    if (buffer.length < end + 2) return { incomplete: true };
    return { value: buffer.slice(start, end).toString('utf8') };
  }

  return { value: buffer.toString('utf8') };
}

function sendCommand(args, timeoutMs = 1500) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host: REDIS_HOST, port: REDIS_PORT });
    let chunks = Buffer.alloc(0);
    let settled = false;

    const finish = (err, val) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      if (err) reject(err);
      else resolve(val);
    };

    socket.setTimeout(timeoutMs);

    socket.on('connect', () => {
      socket.write(encodeCommand(args));
    });

    socket.on('data', (chunk) => {
      chunks = Buffer.concat([chunks, chunk]);
      const parsed = parseResp(chunks);
      if (parsed.incomplete) return;
      if (parsed.error) return finish(parsed.error);
      return finish(null, parsed.value);
    });

    socket.on('timeout', () => finish(new Error('Redis command timeout')));
    socket.on('error', (err) => finish(err));
  });
}

const RedisService = {
  async ping() {
    try {
      const res = await sendCommand(['PING']);
      return res === 'PONG';
    } catch {
      return false;
    }
  },

  async getJson(key) {
    try {
      const raw = await sendCommand(['GET', key]);
      if (raw === null || raw === undefined) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  async setJson(key, value, ttlSeconds = 30) {
    try {
      const serialized = JSON.stringify(value);
      await sendCommand(['SET', key, serialized, 'EX', String(ttlSeconds)]);
      return true;
    } catch {
      return false;
    }
  },

  async del(...keys) {
    if (!keys.length) return 0;
    try {
      return await sendCommand(['DEL', ...keys]);
    } catch {
      return 0;
    }
  },

  /**
   * Fixed-window atomic counter for rate limiting.
   * Returns { count, ttl } or null if Redis is unreachable.
   */
  async incrementWithWindow(key, windowSeconds) {
    try {
      const count = await sendCommand(['INCR', key]);
      let ttl = await sendCommand(['TTL', key]);
      if (count === 1 || ttl < 0) {
        await sendCommand(['EXPIRE', key, String(windowSeconds)]);
        ttl = windowSeconds;
      }
      return { count, ttl };
    } catch {
      return null;
    }
  },

  /** Publishes to a pub/sub channel; throws when Redis is unreachable so callers can fall back */
  async publish(channel, message) {
    return sendCommand(['PUBLISH', channel, message]);
  }
};

module.exports = RedisService;
