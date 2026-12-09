const test = require('node:test');
const assert = require('node:assert/strict');
const CloudinaryService = require('../src/services/cloudinaryService');

const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(16)]);
const pdf = Buffer.concat([Buffer.from('%PDF-1.7\n'), Buffer.alloc(16)]);
const zip = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.alloc(16)]);
const html = Buffer.from('<html><script>alert(1)</script></html>');

test('attachment type comes from the file bytes, not its name', () => {
  assert.equal(CloudinaryService.checkAnnouncementFile({ buffer: png, originalName: 'afis.png' }).kind, 'image');
  // A PNG named .pdf is stored as a PNG
  const renamed = CloudinaryService.checkAnnouncementFile({ buffer: png, originalName: 'x.pdf' });
  assert.equal(renamed.ext, '.png');
  assert.equal(renamed.fileName, 'x.png');
  assert.equal(CloudinaryService.checkAnnouncementFile({ buffer: pdf, originalName: 'program.pdf' }).mime, 'application/pdf');
  assert.equal(CloudinaryService.checkAnnouncementFile({ buffer: zip, originalName: 'liste.xlsx' }).kind, 'file');
});

test('HTML, plain ZIP and oversize files are refused', () => {
  assert.throws(() => CloudinaryService.checkAnnouncementFile({ buffer: html, originalName: 'a.png' }), /desteklenmiyor/);
  assert.throws(() => CloudinaryService.checkAnnouncementFile({ buffer: zip, originalName: 'a.zip' }), /desteklenmiyor/);
  const big = Buffer.concat([pdf, Buffer.alloc(CloudinaryService.ATTACHMENT_MAX_BYTES)]);
  assert.throws(() => CloudinaryService.checkAnnouncementFile({ buffer: big, originalName: 'a.pdf' }), /10 MB/);
});

test('stored name has no path or markup', () => {
  const { fileName } = CloudinaryService.checkAnnouncementFile({ buffer: pdf, originalName: '../../<b>"rapor".pdf' });
  assert.equal(fileName, 'brapor.pdf');
});
