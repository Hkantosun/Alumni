const test = require('node:test');
const assert = require('node:assert/strict');
const { buildTags } = require('../src/utils/seo');

const req = path => ({ path, protocol: 'https', get: () => 'ybsalumni.com.tr' });
const page = '<html><head><title>İlanlar — İÜ YBS</title></head><body></body></html>';

test('public pages get description, canonical and share tags', () => {
  const tags = buildTags(page, req('/job-postings'));
  assert.match(tags, /<meta name="description" content="Mezunlarımız/);
  assert.match(tags, /<link rel="canonical" href="https:\/\/ybsalumni\.com\.tr\/job-postings">/);
  assert.match(tags, /og:title" content="İlanlar — İÜ YBS"/);
  assert.match(tags, /og:image" content="https:\/\/ybsalumni\.com\.tr\/images\/kampus_poster\.jpg"/);
});

test('private pages are kept out of search results; an existing description is kept', () => {
  assert.match(buildTags(page, req('/mesajlar')), /<meta name="robots" content="noindex">/);
  const own = '<head><title>x</title><meta name="description" content="Kendi metni"></head>';
  const tags = buildTags(own, req('/gizlilik'));
  assert.doesNotMatch(tags, /<meta name="description"/);
  assert.match(tags, /og:description" content="Kendi metni"/);
});
