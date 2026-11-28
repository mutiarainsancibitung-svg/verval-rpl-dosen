import { CATEGORY_DEFINITIONS } from '../constants/categories.js';
import { computeStudentSummary } from './format.js';

const VALID_SCORES = [70, 80, 90];

function normalizeScores(raw) {
  const arr = Array.isArray(raw) ? raw : [];
  return [0, 1, 2].map((i) => {
    const val = arr[i];
    const n = val === '' || val === null || val === undefined ? null : Number(val);
    return VALID_SCORES.includes(n) ? n : null;
  });
}

function isPositiveInteger(value) {
  if (value === null || value === '' || typeof value === 'boolean') return false;
  const num = Number(value);
  return Number.isInteger(num) && num > 0;
}

/**
 * Normalizes a student payload from the API so detail and list views
 * always receive safe numeric row numbers, 3-item score arrays, and string docs.
 */
export function normalizeStudent(raw, categoryIds = CATEGORY_DEFINITIONS.map((c) => c.id)) {
  const student = raw && typeof raw === 'object' ? raw : {};
  const scores = {};
  const docs = {};

  for (const id of categoryIds) {
    scores[id] = normalizeScores(student.scores?.[id]);
    const rawDoc = student.docs?.[id];
    const doc = rawDoc && typeof rawDoc === 'object' ? rawDoc : {};
    docs[id] = {
      url: typeof doc.url === 'string' ? doc.url : '',
      previewUrl: typeof doc.previewUrl === 'string' ? doc.previewUrl : '',
      label: typeof doc.label === 'string' ? doc.label : '',
    };
  }

  const summary = computeStudentSummary(scores, categoryIds);
  const completedNum = Number(student.completedIndicators);
  const totalNum = Number(student.totalIndicators);
  const progressNum = Number(student.progress);

  return {
    ...student,
    rowNumber: Number(student.rowNumber),
    name: String(student.name ?? ''),
    account: String(student.account ?? ''),
    scores,
    docs,
    completedIndicators:
      student.completedIndicators !== null &&
      student.completedIndicators !== '' &&
      Number.isFinite(completedNum)
        ? completedNum
        : summary.completedIndicators,
    totalIndicators:
      student.totalIndicators !== null &&
      student.totalIndicators !== '' &&
      Number.isFinite(totalNum) &&
      totalNum > 0
        ? totalNum
        : summary.totalIndicators,
    progress:
      student.progress !== null &&
      student.progress !== '' &&
      Number.isFinite(progressNum)
        ? progressNum
        : summary.progress,
    complete:
      typeof student.complete === 'boolean' ? student.complete : summary.complete,
    status: typeof student.status === 'string' && student.status ? student.status : summary.status,
  };
}

export function normalizeStudents(list, categoryIds) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((s) => s && typeof s === 'object' && isPositiveInteger(s.rowNumber))
    .map((s) => normalizeStudent(s, categoryIds));
}
