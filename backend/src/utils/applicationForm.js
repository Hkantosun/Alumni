/**
 * Application form rules, kept free of Express and the database so they can be tested alone.
 *   - readQuestions: turns the poster's question fields into the stored question list
 *   - readApplication: checks an applicant's form against the posting's questions
 */

const QUESTION_TYPES = ['yes_no', 'number', 'select', 'text'];
const MAX_QUESTIONS = 5;
const MAX_ANSWER = 500;
const MAX_LETTER = 4000;

const clean = (value, max) => String(value == null ? '' : value).trim().slice(0, max);

/**
 * Poster's form sends question_label_N, question_type_N, question_options_N (comma separated)
 * and question_required_N for N = 1..MAX_QUESTIONS. Rows without a label are skipped.
 */
function readQuestions(fields = {}) {
  const questions = [];
  for (let n = 1; n <= MAX_QUESTIONS; n++) {
    const label = clean(fields[`question_label_${n}`], 200);
    if (!label) continue;
    const type = QUESTION_TYPES.includes(fields[`question_type_${n}`]) ? fields[`question_type_${n}`] : 'yes_no';
    const question = { id: `q${questions.length + 1}`, label, type, required: fields[`question_required_${n}`] !== '0' };
    if (type === 'select') {
      const options = String(fields[`question_options_${n}`] || '').split(',').map(o => clean(o, 80)).filter(Boolean);
      if (options.length < 2) continue;
      question.options = [...new Set(options)].slice(0, 10);
    }
    questions.push(question);
  }
  return questions;
}

// Turkish numbers may use a comma as the decimal separator
function parseNumber(value) {
  const n = Number(String(value).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

/**
 * Checks the form fields of one application. Returns the values to store and, per field,
 * an error message in Turkish. `hasProfileResume` says whether "use my profile CV" is possible.
 */
function readApplication(questions = [], fields = {}, { hasProfileResume = false, hasUpload = false } = {}) {
  const errors = {};
  const phone = clean(fields.contact_phone, 30);
  if (!phone) errors.contact_phone = 'Telefon numaranızı yazın.';
  else if (!/^\+?[0-9\s()-]{10,20}$/.test(phone)) errors.contact_phone = 'Telefon numarası 10 ile 20 rakam arasında olmalı, örnek: 0532 123 45 67.';

  const resumeChoice = fields.resume_choice === 'profile' && hasProfileResume ? 'profile' : 'upload';
  if (resumeChoice === 'upload' && !hasUpload) errors.resume = hasProfileResume
    ? 'Yeni bir PDF seçin ya da profilinizdeki CV ile devam edin.'
    : 'Başvuru için PDF biçiminde bir CV yükleyin.';

  const answers = [];
  questions.forEach(q => {
    const raw = clean(fields[`answer_${q.id}`], MAX_ANSWER);
    const key = `answer_${q.id}`;
    if (!raw) {
      if (q.required) errors[key] = 'Bu soruyu yanıtlayın.';
      return;
    }
    if (q.type === 'yes_no' && !['Evet', 'Hayır'].includes(raw)) errors[key] = 'Evet ya da Hayır seçin.';
    else if (q.type === 'select' && !(q.options || []).includes(raw)) errors[key] = 'Listeden bir seçenek seçin.';
    else if (q.type === 'number' && (parseNumber(raw) === null || parseNumber(raw) < 0)) errors[key] = 'Sıfır ya da daha büyük bir sayı yazın.';
    answers.push({ id: q.id, label: q.label, answer: q.type === 'number' && q.unit && parseNumber(raw) !== null ? `${raw} ${q.unit}` : raw });
  });

  const coverLetter = clean(fields.cover_letter, MAX_LETTER);

  return {
    errors,
    ok: Object.keys(errors).length === 0,
    values: { contact_phone: phone, resume_choice: resumeChoice, answers, cover_letter: coverLetter, save_to_profile: fields.save_to_profile === '1' }
  };
}

// A real PDF starts with "%PDF-"; the browser's MIME type alone can be faked
function isPdf(buffer) {
  return Boolean(buffer) && buffer.length > 5 && buffer.slice(0, 5).toString('latin1') === '%PDF-';
}

module.exports = { readQuestions, readApplication, isPdf, QUESTION_TYPES, MAX_QUESTIONS };
