const { test, mock, after, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const db = require('../src/db/db');
const MessagingModel = require('../src/models/messagingModel');
const MessageBus = require('../src/services/messageBus');
const Controller = require('../src/controllers/apiMessagingController');
const m = require('../src/utils/messaging');

after(() => db.pool.end());
afterEach(() => mock.restoreAll());

const ali = { id: 3, name: 'Ali', role: 'alumni' };
const ece = { id: 4, name: 'Ece', role: 'student' };
const pending = { id: 9, requester_id: 4, addressee_id: 3, status: 'pending' };
const accepted = { id: 9, requester_id: 4, addressee_id: 3, status: 'accepted' };

function fakeRes() {
  return {
    statusCode: 200,
    body: null,
    headersSent: false,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; this.headersSent = true; return this; }
  };
}

async function call(handler, req) {
  const res = fakeRes();
  await handler({ params: {}, query: {}, body: {}, ...req }, res);
  return res;
}

function quietBus() {
  return mock.method(MessageBus, 'publish', async () => {});
}

test('message and note text: trimmed, plain, limited', () => {
  assert.deepEqual(m.cleanBody('  merhaba \r\n\r\n\r\n\r\n dünya  '), { text: 'merhaba \n\n dünya', error: null });
  assert.equal(m.cleanBody('   ').text, '');
  assert.equal(m.cleanBody('a'.repeat(2000)).error, null);
  assert.match(m.cleanBody('a'.repeat(2001)).error, /2000/);
  assert.match(m.cleanNote('a'.repeat(301)).error, /300/);
  assert.equal(m.cleanBody('a\u0000b').text, 'ab');
});

test('connection state as each side sees it', () => {
  assert.equal(m.connectionState(null, 3, 3), 'self');
  assert.equal(m.connectionState(null, 3, 4), 'none');
  assert.equal(m.connectionState(pending, 4, 3), 'outgoing');
  assert.equal(m.connectionState(pending, 3, 4), 'incoming');
  assert.equal(m.connectionState(accepted, 3, 4), 'connected');
  assert.equal(m.connectionState(accepted, 3, 4, true), 'blocked');
  assert.equal(m.otherSideId(accepted, 3), 4);
  assert.equal(m.isSide(accepted, 5), false);
});

test('Redis replies are read even when split across chunks', () => {
  const push = '*3\r\n$7\r\nmessage\r\n$16\r\nalumni:messaging\r\n$16\r\n{"to":[3],"x":1}\r\n';
  const whole = MessageBus.parseReplies(Buffer.from(push));
  assert.deepEqual(whole.values, [['message', 'alumni:messaging', '{"to":[3],"x":1}']]);
  const cut = MessageBus.parseReplies(Buffer.from(push.slice(0, 30)));
  assert.deepEqual(cut.values, []);
  assert.equal(cut.rest.length, 30);
  const two = MessageBus.parseReplies(Buffer.from('*3\r\n$9\r\nsubscribe\r\n$1\r\nc\r\n:1\r\n' + push));
  assert.equal(two.values.length, 2);
  assert.deepEqual(two.values[0], ['subscribe', 'c', 1]);
});

test('a request to yourself or a blocked user is refused', async () => {
  quietBus();
  assert.equal((await call(Controller.request, { user: ali, body: { user_id: 3 } })).statusCode, 400);
  mock.method(MessagingModel, 'getActiveUser', async () => ({ id: 4, first_name: 'Ece', last_name: 'Kaya' }));
  mock.method(MessagingModel, 'isBlocked', async () => true);
  assert.equal((await call(Controller.request, { user: ali, body: { user_id: 4 } })).statusCode, 403);
});

test('asking someone who already asked you connects you', async () => {
  const bus = quietBus();
  mock.method(MessagingModel, 'getActiveUser', async () => ({ id: 4, first_name: 'Ece', last_name: 'Kaya' }));
  mock.method(MessagingModel, 'isBlocked', async () => false);
  mock.method(MessagingModel, 'getPair', async () => pending);
  const accept = mock.method(MessagingModel, 'accept', async () => accepted);
  const res = await call(Controller.request, { user: ali, body: { user_id: 4 } });
  assert.equal(res.body.state, 'connected');
  assert.equal(accept.mock.callCount(), 1);
  assert.equal(bus.mock.calls[0].arguments[1].type, 'accepted');
});

test('only the addressee accepts; nobody else sees the connection', async () => {
  quietBus();
  mock.method(MessagingModel, 'getById', async () => pending);
  const accept = mock.method(MessagingModel, 'accept', async () => accepted);
  assert.equal((await call(Controller.accept, { user: ece, params: { id: '9' } })).statusCode, 409);
  assert.equal((await call(Controller.accept, { user: { id: 5, role: 'alumni' }, params: { id: '9' } })).statusCode, 404);
  assert.equal(accept.mock.callCount(), 0);
  assert.equal((await call(Controller.accept, { user: ali, params: { id: '9' } })).body.state, 'connected');
});

test('messages need an accepted connection and a non-empty body', async () => {
  quietBus();
  const add = mock.method(MessagingModel, 'addMessage', async (cid, sender, body) => ({ id: 1, connection_id: cid, sender_id: sender, body, created_at: new Date() }));
  mock.method(MessagingModel, 'isBlocked', async () => false);

  mock.method(MessagingModel, 'getById', async () => pending);
  assert.equal((await call(Controller.send, { user: ece, params: { id: '9' }, body: { body: 'selam' } })).statusCode, 409);

  mock.restoreAll();
  quietBus();
  mock.method(MessagingModel, 'getById', async () => accepted);
  mock.method(MessagingModel, 'isBlocked', async () => false);
  const add2 = mock.method(MessagingModel, 'addMessage', async (cid, sender, body) => ({ id: 1, connection_id: cid, sender_id: sender, body, created_at: new Date() }));
  assert.equal((await call(Controller.send, { user: ece, params: { id: '9' }, body: { body: '   ' } })).statusCode, 400);
  assert.equal((await call(Controller.send, { user: { id: 5 }, params: { id: '9' }, body: { body: 'x' } })).statusCode, 404);
  const ok = await call(Controller.send, { user: ece, params: { id: '9' }, body: { body: 'selam' } });
  assert.equal(ok.statusCode, 201);
  assert.equal(ok.body.message.mine, true);
  assert.equal(add.mock.callCount() + add2.mock.callCount(), 1);
});

test('each side gets the new message from its own point of view', async () => {
  const bus = quietBus();
  mock.method(MessagingModel, 'getById', async () => accepted);
  mock.method(MessagingModel, 'isBlocked', async () => false);
  mock.method(MessagingModel, 'addMessage', async (cid, sender, body) => ({ id: 2, connection_id: cid, sender_id: sender, body, created_at: new Date() }));
  await call(Controller.send, { user: ali, params: { id: '9' }, body: { body: 'merhaba' } });
  const [toSelf, toOther] = bus.mock.calls.map(c => c.arguments);
  assert.deepEqual(toSelf[0], [3]);
  assert.equal(toSelf[1].message.mine, true);
  assert.deepEqual(toOther[0], [4]);
  assert.equal(toOther[1].message.mine, false);
});
