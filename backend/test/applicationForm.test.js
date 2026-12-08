const { test } = require('node:test');
const assert = require('node:assert/strict');

const { readQuestions, readApplication, isPdf } = require('../src/utils/applicationForm');

const questions = [
  { id: 'q1', label: 'SQL biliyor musunuz?', type: 'yes_no', required: true },
  { id: 'q2', label: 'Deneyim', type: 'number', unit: 'yıl', required: true },
  { id: 'q3', label: 'Sınıf', type: 'select', options: ['3. sınıf', '4. sınıf'], required: true },
  { id: 'q4', label: 'Not', type: 'text', required: false }
];
const good = { contact_phone: '0532 123 45 67', resume_choice: 'upload', answer_q1: 'Evet', answer_q2: '2,5', answer_q3: '4. sınıf' };

test('a complete application passes and keeps the question text with each answer', () => {
  const r = readApplication(questions, good, { hasUpload: true });
  assert.equal(r.ok, true);
  assert.deepEqual(r.values.answers, [
    { id: 'q1', label: 'SQL biliyor musunuz?', answer: 'Evet' },
    { id: 'q2', label: 'Deneyim', answer: '2,5 yıl' },
    { id: 'q3', label: 'Sınıf', answer: '4. sınıf' }
  ]);
});

test('missing required answers, a bad phone and no CV are reported per field', () => {
  const r = readApplication(questions, { contact_phone: '12' }, {});
  assert.equal(r.ok, false);
  assert.ok(r.errors.contact_phone);
  assert.ok(r.errors.resume);
  assert.ok(r.errors.answer_q1 && r.errors.answer_q2 && r.errors.answer_q3);
  assert.equal(r.errors.answer_q4, undefined);
});

test('answers outside the allowed values are refused', () => {
  const r = readApplication(questions, { ...good, answer_q1: 'Belki', answer_q2: '-1', answer_q3: '1. sınıf' }, { hasUpload: true });
  assert.ok(r.errors.answer_q1 && r.errors.answer_q2 && r.errors.answer_q3);
});

test('the profile CV counts only when the applicant has one', () => {
  assert.equal(readApplication([], { ...good, resume_choice: 'profile' }, { hasProfileResume: true }).ok, true);
  assert.ok(readApplication([], { ...good, resume_choice: 'profile' }, { hasProfileResume: false }).errors.resume);
});

test('readQuestions skips empty rows and select questions with fewer than two options', () => {
  const q = readQuestions({
    question_label_1: 'Ehliyetiniz var mı?', question_type_1: 'yes_no',
    question_label_2: '', question_type_2: 'text',
    question_label_3: 'Şehir', question_type_3: 'select', question_options_3: 'İstanbul',
    question_label_4: 'Dil', question_type_4: 'select', question_options_4: 'İngilizce, Almanca, İngilizce', question_required_4: '0'
  });
  assert.deepEqual(q, [
    { id: 'q1', label: 'Ehliyetiniz var mı?', type: 'yes_no', required: true },
    { id: 'q2', label: 'Dil', type: 'select', required: false, options: ['İngilizce', 'Almanca'] }
  ]);
});

test('isPdf checks the file header, not the name', () => {
  assert.equal(isPdf(Buffer.from('%PDF-1.7\n...')), true);
  assert.equal(isPdf(Buffer.from('<html>not a pdf')), false);
});
