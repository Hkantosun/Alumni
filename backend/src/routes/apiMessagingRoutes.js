const express = require('express');
const ApiMessagingController = require('../controllers/apiMessagingController');
const { signedIn } = require('../middlewares/accessMiddleware');
const { createRateLimiter } = require('../middlewares/rateLimitMiddleware');

/**
 * Messaging API: two routers, mounted at /api/connections and /api/messages.
 * Limits count per signed-in user, not per IP.
 */

const byUser = req => (req.user ? `u${req.user.id}` : null);
const requestLimit = createRateLimiter({
  prefix: 'rl:connreq',
  maxRequests: 20,
  windowSeconds: 24 * 60 * 60,
  keyBy: byUser,
  message: 'Bugün çok fazla bağlantı isteği gönderdiniz. Yarın tekrar deneyebilirsiniz.'
});
const sendLimit = createRateLimiter({
  prefix: 'rl:msg',
  maxRequests: 30,
  windowSeconds: 60,
  keyBy: byUser,
  message: 'Çok hızlı mesaj gönderiyorsunuz. Biraz bekleyip tekrar deneyin.'
});

const connections = express.Router();
connections.use(signedIn);
connections.get('/', ApiMessagingController.list);
connections.get('/status/:userId', ApiMessagingController.status);
connections.post('/', requestLimit, ApiMessagingController.request);
connections.post('/block', ApiMessagingController.block);
connections.delete('/block/:userId', ApiMessagingController.unblock);
connections.post('/:id/accept', ApiMessagingController.accept);
connections.post('/:id/decline', ApiMessagingController.decline);
connections.delete('/:id', ApiMessagingController.remove);

const messages = express.Router();
messages.use(signedIn);
messages.get('/summary', ApiMessagingController.summary);
messages.get('/stream', ApiMessagingController.stream);
messages.get('/:id', ApiMessagingController.history);
messages.post('/:id', sendLimit, ApiMessagingController.send);
messages.post('/:id/read', ApiMessagingController.read);

module.exports = { connections, messages };
