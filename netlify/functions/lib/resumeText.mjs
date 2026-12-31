// resumeText.mjs
// Pure helpers for resumes the admin pastes in: remove private details
// before anything is stored, and turn the saved resumes into the text block
// the chat assistant reads. No database or network code here, so it is easy
// to test.

export const MAX_RESUME_CHARS = 12_000; // per resume
export const MAX_RESUMES = 30; // saved history
export const CHAT_BUDGET_CHARS = 30_000; // total resume text sent to the chat

const PATTERNS = [
  ['email address', /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g],
  ['phone number', /(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g],
  ['postal code', /\b[A-Za-z]\d[A-Za-z][\s-]?\d[A-Za-z]\d\b/g],
  [
    'street address',
    /\b\d{1,6}[A-Za-z]?\s+(?:[A-Za-z0-9.'-]+\s+){0,3}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Court|Ct|Crescent|Cres|Way|Place|Pl|Terrace|Circle|Cir)\b\.?(?:,?\s*(?:Unit|Apt|Suite|#)\s*\w+)?/gi,
  ],
  ['ID number', /\b\d{9}\b/g],
];

// A line that mentions any of these is dropped completely
const PRIVATE_LINE =
  /\b(date of birth|d\.?o\.?b\.?|born on|social insurance|SIN\b|passport|driver'?s?\s+licen[cs]e|health card|student\s+(?:id|number|no))\b/i;
const REFERENCES = /^\s*[#*_\s]*(references?|referees)\b/i;

export function redactResume(input) {
  const removed = new Set();
  let text = String(input || '').replace(/\r\n?/g, '\n').slice(0, MAX_RESUME_CHARS * 2);

  // 1) Whole lines: birth dates and ID words, and a References block
  const kept = [];
  let skippingReferences = false;
  for (const line of text.split('\n')) {
    if (skippingReferences) {
      if (line.trim() === '') skippingReferences = false;
      continue;
    }
    if (REFERENCES.test(line)) {
      removed.add('references');
      skippingReferences = true;
      continue;
    }
    if (PRIVATE_LINE.test(line)) {
      removed.add('birth date or ID line');
      continue;
    }
    kept.push(line);
  }
  text = kept.join('\n');

  // 2) Patterns inside lines
  for (const [label, re] of PATTERNS) {
    text = text.replace(re, () => {
      removed.add(label);
      return '';
    });
  }

  // 3) Tidy what the removals leave behind: empty separators and blank runs
  text = text
    .split('\n')
    .map((l) => l.replace(/\s*[|•·,;]\s*(?=[|•·,;]|$)/g, '').replace(/^[\s|•·,;-]+$/, '').trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, MAX_RESUME_CHARS);

  return { text, removed: [...removed] };
}

// Newest first; stops when the budget is used so the prompt stays small.
export function formatResumes(resumes, budget = CHAT_BUDGET_CHARS) {
  const parts = [];
  let used = 0;
  for (const r of resumes || []) {
    if (!r || typeof r.text !== 'string' || !r.text.trim()) continue;
    const when = r.createdAt ? new Date(r.createdAt).toISOString().slice(0, 10) : 'unknown date';
    const block = `--- Resume "${String(r.label || 'Resume').slice(0, 80)}" (saved ${when}) ---\n${r.text.trim()}`;
    if (used + block.length > budget) break;
    parts.push(block);
    used += block.length;
  }
  return parts.join('\n\n');
}
