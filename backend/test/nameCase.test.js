const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeName } = require('../src/utils/nameCase');

test('capital names become title case with Turkish rules', () => {
  assert.equal(normalizeName('HAKAN'), 'Hakan');
  assert.equal(normalizeName('TOSUN'), 'Tosun');
  assert.equal(normalizeName('İLKER IŞIK'), 'İlker Işık');
  assert.equal(normalizeName('  ŞÜKRÜ   ÇAĞLAR '), 'Şükrü Çağlar');
  assert.equal(normalizeName('AYŞE-NUR'), 'Ayşe-Nur');
});

test('lowercase names are capitalised, mixed case is kept', () => {
  assert.equal(normalizeName('zeynep kaya'), 'Zeynep Kaya');
  assert.equal(normalizeName('McDonald'), 'McDonald');
  assert.equal(normalizeName('Hakan'), 'Hakan');
});
