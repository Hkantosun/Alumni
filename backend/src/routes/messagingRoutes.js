const express = require('express');
const MessagingViews = require('../views/messagingViews');
const { signedIn } = require('../middlewares/accessMiddleware');

/**
 * Web page for direct messages and connection requests: GET /mesajlar
 * (?c=<connectionId> opens a conversation, ?tab=istekler opens the requests tab)
 */
const router = express.Router();

router.get('/mesajlar', signedIn, (req, res) => {
  res.send(MessagingViews.renderInboxPage(req.user));
});

module.exports = router;
