const test = require('node:test');
const assert = require('node:assert');

process.env.GITHUB_CLIENT_ID = 'gh-id';
process.env.GITHUB_CLIENT_SECRET = 'gh-secret';
process.env.GOOGLE_CLIENT_ID = 'g-id';
process.env.GOOGLE_CLIENT_SECRET = 'g-secret';
process.env.APP_BASE_URL = 'https://example.test';

const OAuthService = require('../src/services/oauthService');

const req = { protocol: 'https', get: () => 'example.test' };

// Answers each provider URL with the given JSON body
function mockFetch(routes) {
  return async (url) => {
    const key = Object.keys(routes).find(k => String(url).startsWith(k));
    const body = routes[key];
    return { ok: body !== undefined, status: body === undefined ? 404 : 200, json: async () => body };
  };
}

async function withFetch(routes, fn) {
  const original = global.fetch;
  global.fetch = mockFetch(routes);
  try { return await fn(); } finally { global.fetch = original; }
}

const githubToken = { 'https://github.com/login/oauth/access_token': { access_token: 't' } };

test('GitHub: uses the primary verified email', async () => {
  const profile = await withFetch({
    ...githubToken,
    'https://api.github.com/user/emails': [
      { email: 'other@x.test', primary: false, verified: true },
      { email: 'Me@X.test', primary: true, verified: true }
    ],
    'https://api.github.com/user': { id: 1, login: 'me', name: 'Me Person', email: null }
  }, () => OAuthService.exchangeCodeForProfile('github', 'code', req));
  assert.strictEqual(profile.email, 'me@x.test');
});

test('GitHub: never falls back to an unverified email', async () => {
  await assert.rejects(withFetch({
    ...githubToken,
    'https://api.github.com/user/emails': [{ email: 'victim@x.test', primary: true, verified: false }],
    'https://api.github.com/user': { id: 2, login: 'attacker', email: null }
  }, () => OAuthService.exchangeCodeForProfile('github', 'code', req)));
});

test('GitHub: ignores an unverified public profile email', async () => {
  const profile = await withFetch({
    ...githubToken,
    'https://api.github.com/user/emails': [{ email: 'real@x.test', primary: true, verified: true }],
    'https://api.github.com/user': { id: 3, login: 'me', email: 'victim@x.test' }
  }, () => OAuthService.exchangeCodeForProfile('github', 'code', req));
  assert.strictEqual(profile.email, 'real@x.test');
});

const googleToken = { 'https://oauth2.googleapis.com/token': { access_token: 't' } };

test('Google: rejects an unverified email', async () => {
  await assert.rejects(withFetch({
    ...googleToken,
    'https://www.googleapis.com/oauth2/v3/userinfo': { sub: '9', email: 'victim@x.test', email_verified: false }
  }, () => OAuthService.exchangeCodeForProfile('google', 'code', req)));
});

test('Google: accepts a verified email', async () => {
  const profile = await withFetch({
    ...googleToken,
    'https://www.googleapis.com/oauth2/v3/userinfo': { sub: '9', email: 'Me@X.test', email_verified: true, given_name: 'Me' }
  }, () => OAuthService.exchangeCodeForProfile('google', 'code', req));
  assert.strictEqual(profile.email, 'me@x.test');
});
