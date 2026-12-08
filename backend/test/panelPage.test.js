const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

function loadWithDir(dir) {
  process.env.PANEL_DIR = dir;
  const modPath = require.resolve('../src/utils/panelPage');
  delete require.cache[modPath];
  return require('../src/utils/panelPage');
}

function makeRes() {
  const res = { headers: {}, sent: null };
  res.setHeader = (k, v) => { res.headers[k] = v; };
  res.sendFile = (p) => { res.sent = p; };
  return res;
}

test('sendPanel calls fallback once when index.html is missing', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'panel-'));
  const { sendPanel } = loadWithDir(dir);
  const res = makeRes();
  let calls = 0;
  sendPanel(res, () => { calls += 1; });
  assert.equal(calls, 1);
  assert.equal(res.sent, null);
});

test('sendPanel sends index.html with no-store when it exists', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'panel-'));
  fs.writeFileSync(path.join(dir, 'index.html'), '<html></html>');
  const { sendPanel } = loadWithDir(dir);
  const res = makeRes();
  let calls = 0;
  sendPanel(res, () => { calls += 1; });
  assert.equal(calls, 0);
  assert.equal(res.sent, path.join(dir, 'index.html'));
  assert.equal(res.headers['Cache-Control'], 'no-store');
});
