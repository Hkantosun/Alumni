const fs = require('fs');
const path = require('path');

const PANEL_DIR = process.env.PANEL_DIR || path.join(__dirname, '../../panel');

/**
 * Serve the built React panel; call fallback() (old server-rendered view) when no build exists.
 */
function sendPanel(res, fallback) {
  const indexFile = path.join(PANEL_DIR, 'index.html');
  if (!fs.existsSync(indexFile)) return fallback();
  res.setHeader('Cache-Control', 'no-store');
  return res.sendFile(indexFile);
}

module.exports = { sendPanel, PANEL_DIR };
