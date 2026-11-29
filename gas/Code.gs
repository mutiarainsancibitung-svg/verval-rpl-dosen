/**
 * PLATFORM PENILAIAN RPL - PPG UIN JAKARTA
 * Google Apps Script Web App + JSON API (doPost)
 *
 * Sheet names expected:
 *   - Tim Penilai
 *   - Nilai RPL
 *   - Indikator
 *
 * The final category is mapped to W, X, Y (columns 23, 24, 25).
 */

const APP_CONFIG = {
  SPREADSHEET_ID: '1pa5Nh309mBgYxkXT_OPPErLad803pYK7YgMhycSy6PA',
  SHEETS: {
    REVIEWERS: 'Tim Penilai',
    STUDENTS: 'Nilai RPL',
    INDICATORS: 'Indikator'
  },
  HEADER_ROW: 1,
  DATA_START_ROW: 2,
  STUDENT_DATA_START_ROW: 3,
  REVIEWER_COLS: {
    ID: 1,       // A
    NAME: 2,     // B
    ACCOUNT: 3,  // C
    PASSWORD: 4  // D
  },
  STUDENT_COLS: {
    ACCOUNT: 2,  // B
    NAME: 3,     // C
    PLOTTING: 10 // J
  },
  INDICATOR_COLS: {
    NAME: 1, // A
    SCORE_90: 2, // B
    SCORE_80: 3, // C
    SCORE_70: 4  // D
  },
  CATEGORIES: [
    {
      id: 'pedagogik',
      title: 'Pengembangan Kompetensi Pedagogik',
      shortTitle: 'Kompetensi Pedagogik',
      documentCol: 4, // D
      scoreCols: [11, 12, 13], // K, L, M
      icon: 'graduation-cap'
    },
    {
      id: 'perangkat',
      title: 'Penyusunan Perangkat Pembelajaran',
      shortTitle: 'Perangkat Pembelajaran',
      documentCol: 5, // E
      scoreCols: [14, 15, 16], // N, O, P
      icon: 'files'
    },
    {
      id: 'profesional',
      title: 'Pengembangan Kompetensi Profesional',
      shortTitle: 'Kompetensi Profesional',
      documentCol: 6, // F
      scoreCols: [17, 18, 19], // Q, R, S
      icon: 'award'
    },
    {
      id: 'administrasi',
      title: 'Pengelolaan Administrasi Pembelajaran',
      shortTitle: 'Administrasi Pembelajaran',
      documentCol: 7, // G
      scoreCols: [20, 21, 22], // T, U, V
      icon: 'clipboard-check'
    },
    {
      id: 'inovasi',
      title: 'Inovasi Pembelajaran',
      shortTitle: 'Inovasi Pembelajaran',
      documentCol: 8, // H
      scoreCols: [23, 24, 25], // W, X, Y
      icon: 'lightbulb'
    }
  ],
  VALID_SCORES: [90, 80, 70],
  SESSION_TTL_SECONDS: 21600 // 6 hours
};

function doGet(e) {
  // HTML disajikan sebagai file statis (tanpa template <? ?>).
  const path = e && e.pathInfo
    ? String(e.pathInfo).replace(/^\/+|\/+$/g, '').toLowerCase()
    : '';
  const queryPage = e && e.parameter && e.parameter.page
    ? String(e.parameter.page).toLowerCase()
    : '';
  const isAdminRoute = path === 'admin' || queryPage === 'admin';
  const fileName = isAdminRoute ? 'Admin' : 'User';
  const pageTitle = isAdminRoute
    ? 'Admin Penilaian RPL | PPG UIN Jakarta'
    : 'Penilaian RPL | PPG UIN Jakarta';

  try {
    return HtmlService.createHtmlOutputFromFile(fileName)
      .setTitle(pageTitle)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  } catch (err) {
    const message = String(err && err.message ? err.message : err)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
    const diagnostic = '<!doctype html><html><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>Kesalahan Memuat Halaman RPL</title></head>' +
      '<body style="margin:0;padding:32px;font-family:Arial,sans-serif;background:#f4f7fb;color:#173b68">' +
      '<main style="max-width:720px;margin:8vh auto;background:#fff;padding:28px;border-radius:16px">' +
      '<h2>Halaman aplikasi belum dapat dimuat</h2>' +
      '<p>Pastikan file HTML bernama persis <b>' + fileName + '</b>.</p>' +
      '<pre style="white-space:pre-wrap;background:#fff1f2;color:#a12b3a;padding:14px;border-radius:8px">' + message + '</pre>' +
      '<p>Perbaiki nama file, simpan project, lalu deploy ulang sebagai New version.</p>' +
      '</main></body></html>';
    return HtmlService.createHtmlOutput(diagnostic)
      .setTitle('Kesalahan Memuat Halaman RPL')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }
}

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('Platform Penilaian RPL')
      .addItem('Atur Username dan Password Admin', 'setAdminCredentials')
      .addItem('Atur Proxy Secret API', 'setProxySecret')
      .addItem('Periksa Konfigurasi Sheet', 'testConfiguration')
      .addItem('Diagnosa Struktur Sheet', 'testConfiguration')
      .addToUi();
  } catch (err) {
    // onOpen is optional when this project is standalone.
  }
}

/** Run once from the bound spreadsheet to configure the admin account. */
function setAdminCredentials() {
  const ui = SpreadsheetApp.getUi();
  const usernameResult = ui.prompt(
    'Konfigurasi Admin',
    'Masukkan username admin:',
    ui.ButtonSet.OK_CANCEL
  );
  if (usernameResult.getSelectedButton() !== ui.Button.OK) return;

  const username = String(usernameResult.getResponseText() || '').trim();
  if (!username) {
    ui.alert('Username admin tidak boleh kosong.');
    return;
  }

  const passwordResult = ui.prompt(
    'Konfigurasi Admin',
    'Masukkan password admin:',
    ui.ButtonSet.OK_CANCEL
  );
  if (passwordResult.getSelectedButton() !== ui.Button.OK) return;

  const password = String(passwordResult.getResponseText() || '');
  if (!password) {
    ui.alert('Password admin tidak boleh kosong.');
    return;
  }

  PropertiesService.getScriptProperties().setProperties({
    ADMIN_USERNAME: username,
    ADMIN_PASSWORD: password
  }, false);
  ui.alert('Akun admin berhasil disimpan pada Script Properties.');
}

/** Run once to configure PROXY_SECRET for Cloudflare Pages / Vite local proxy. */
function setProxySecret() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt(
    'Konfigurasi PROXY_SECRET',
    'Masukkan PROXY_SECRET (harus sama dengan Cloudflare Pages & .env.local):',
    ui.ButtonSet.OK_CANCEL
  );
  if (res.getSelectedButton() !== ui.Button.OK) return;

  const secret = String(res.getResponseText() || '').trim();
  if (!secret) {
    ui.alert('PROXY_SECRET tidak boleh kosong.');
    return;
  }

  PropertiesService.getScriptProperties().setProperty('PROXY_SECRET', secret);
  ui.alert('PROXY_SECRET berhasil disimpan pada Script Properties.');
}

/** Diagnose reviewer sheet structure without exposing passwords. */
function diagnoseReviewers() {
  const reviewers = readReviewers_();
  const report = {
    sheet: APP_CONFIG.SHEETS.REVIEWERS,
    totalReviewerRows: reviewers.length,
    sample: reviewers.slice(0, 10).map(function(item) {
      return { id: item.id, name: item.name, account: item.account, hasPassword: !!item.password };
    })
  };
  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

/** Basic configuration check (read-only). Run from Apps Script editor or menu. */
function testConfiguration() {
  const required = [
    APP_CONFIG.SHEETS.REVIEWERS,
    APP_CONFIG.SHEETS.STUDENTS,
    APP_CONFIG.SHEETS.INDICATORS
  ];
  const sheetLines = required.map(function(name) {
    try {
      const sheet = getSheet_(name);
      return '- ' + name + ': OK (' + sheet.getLastRow() + ' baris)';
    } catch (err) {
      return '- ' + name + ': TIDAK DITEMUKAN';
    }
  });

  const props = PropertiesService.getScriptProperties();
  const propKeys = ['ADMIN_USERNAME', 'ADMIN_PASSWORD', 'PROXY_SECRET'];
  const propLines = propKeys.map(function(key) {
    const hasValue = Boolean(String(props.getProperty(key) || '').trim());
    return '- ' + key + ': ' + (hasValue ? 'TERISI' : 'BELUM DIATUR');
  });

  const summary =
    'Spreadsheet ID: ' + APP_CONFIG.SPREADSHEET_ID + '\n\n' +
    'Status Sheet:\n' + sheetLines.join('\n') + '\n\n' +
    'Script Properties:\n' + propLines.join('\n');

  Logger.log(summary);
  try {
    SpreadsheetApp.getUi().alert('Diagnosa Konfigurasi RPL', summary, SpreadsheetApp.getUi().ButtonSet.OK);
  } catch (err) {
    // Abaikan jika dijalankan langsung dari Apps Script editor tanpa konteks UI.
  }
  return summary;
}

function loginUser(username, password) {
  const loginName = normalize_(username);
  const loginPassword = String(password || '');
  if (!loginName || !loginPassword) {
    return { success: false, message: 'Username dan password wajib diisi.' };
  }

  const props = PropertiesService.getScriptProperties();
  const adminUsername = props.getProperty('ADMIN_USERNAME');
  const adminPassword = props.getProperty('ADMIN_PASSWORD');

  if (adminUsername && adminPassword &&
      loginName === normalize_(adminUsername) &&
      loginPassword === adminPassword) {
    const adminProfile = {
      role: 'admin',
      id: 'ADMIN',
      name: 'Administrator',
      account: adminUsername
    };
    return createSession_(adminProfile);
  }

  const reviewers = readReviewers_();
  const reviewer = reviewers.find(function(item) {
    // Username dapat berupa ID Penilai (kolom A), Akun (kolom C),
    // atau Nama Penilai (kolom B). Password berasal dari kolom D.
    const idMatch = loginName === normalize_(item.id);
    const accountMatch = loginName === normalize_(item.account);
    const nameMatch = loginName === normalize_(item.name);
    return (idMatch || accountMatch || nameMatch) &&
      normalizePassword_(loginPassword) === normalizePassword_(item.password);
  });

  if (!reviewer) {
    return { success: false, message: 'Username atau password tidak sesuai.' };
  }

  return createSession_({
    role: 'reviewer',
    id: reviewer.id,
    name: reviewer.name,
    account: reviewer.account
  });
}

function createSession_(profile) {
  const token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  const session = {
    role: profile.role,
    id: profile.id,
    name: profile.name,
    account: profile.account,
    createdAt: new Date().toISOString()
  };
  CacheService.getScriptCache().put(
    'rpl_session_' + token,
    JSON.stringify(session),
    APP_CONFIG.SESSION_TTL_SECONDS
  );
  return {
    success: true,
    token: token,
    role: profile.role,
    profile: {
      id: profile.id,
      name: profile.name,
      account: profile.account
    }
  };
}

function logoutUser(token) {
  if (token) CacheService.getScriptCache().remove('rpl_session_' + token);
  return { success: true };
}

function getInitialData(token) {
  const session = getSession_(token);
  const common = {
    role: session.role,
    profile: {
      id: session.id,
      name: session.name,
      account: session.account
    },
    categories: getPublicCategories_(),
    indicators: readIndicators_()
  };

  if (session.role === 'admin') {
    common.dashboard = buildAdminDashboard_();
  } else {
    common.students = buildReviewerStudents_(session);
  }
  return common;
}

function getReviewerStudents(token) {
  const session = getSession_(token);
  assertRole_(session, 'reviewer');
  return buildReviewerStudents_(session);
}

function getAdminDashboard(token) {
  const session = getSession_(token);
  assertRole_(session, 'admin');
  return buildAdminDashboard_();
}

function saveScore(token, rowNumber, categoryId, indicatorIndex, score) {
  const session = getSession_(token);
  assertRole_(session, 'reviewer');

  const row = Number(rowNumber);
  const index = Number(indicatorIndex);
  const value = Number(score);
  const category = APP_CONFIG.CATEGORIES.find(function(item) {
    return item.id === String(categoryId);
  });

  if (!category) throw new Error('Kategori penilaian tidak dikenali.');
  if (!Number.isInteger(row) || row < APP_CONFIG.STUDENT_DATA_START_ROW) {
    throw new Error('Baris mahasiswa tidak valid.');
  }
  if (!Number.isInteger(index) || index < 0 || index > 2) {
    throw new Error('Indikator penilaian tidak valid.');
  }
  if (APP_CONFIG.VALID_SCORES.indexOf(value) === -1) {
    throw new Error('Nilai hanya boleh 90, 80, atau 70.');
  }

  const sheet = getSheet_(APP_CONFIG.SHEETS.STUDENTS);
  if (row > sheet.getLastRow()) throw new Error('Data mahasiswa tidak ditemukan.');

  const plotting = sheet.getRange(row, APP_CONFIG.STUDENT_COLS.PLOTTING).getDisplayValue();
  if (!isAssignedToReviewer_(plotting, session)) {
    throw new Error('Anda tidak memiliki akses untuk menilai mahasiswa ini.');
  }

  const targetColumn = category.scoreCols[index];
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    sheet.getRange(row, targetColumn).setValue(value);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  const student = readStudentAtRow_(sheet, row);
  return {
    success: true,
    savedScore: value,
    column: columnLetter_(targetColumn),
    studentComplete: student.complete,
    completedIndicators: student.completedIndicators,
    totalIndicators: 15,
    progress: student.progress
  };
}

/**
 * Simpan tiga indikator dalam satu transaksi kategori.
 * Semua nilai divalidasi terlebih dahulu, lalu ditulis sekaligus ke tiga kolom.
 */
function saveCategoryScores(token, rowNumber, categoryId, scores) {
  const session = getSession_(token);
  assertRole_(session, 'reviewer');

  const row = Number(rowNumber);
  const category = APP_CONFIG.CATEGORIES.find(function(item) {
    return item.id === String(categoryId);
  });
  if (!category) throw new Error('Kategori penilaian tidak dikenali.');
  if (!Number.isInteger(row) || row < APP_CONFIG.STUDENT_DATA_START_ROW) {
    throw new Error('Baris mahasiswa tidak valid.');
  }
  if (!Array.isArray(scores) || scores.length !== 3) {
    throw new Error('Setiap kategori harus memiliki tepat tiga nilai indikator.');
  }

  const values = scores.map(function(score) { return Number(score); });
  if (values.some(function(value) { return APP_CONFIG.VALID_SCORES.indexOf(value) === -1; })) {
    throw new Error('Lengkapi ketiga indikator dengan nilai 90, 80, atau 70 sebelum menyimpan kategori.');
  }

  const sheet = getSheet_(APP_CONFIG.SHEETS.STUDENTS);
  if (row > sheet.getLastRow()) throw new Error('Data mahasiswa tidak ditemukan.');
  const plotting = sheet.getRange(row, APP_CONFIG.STUDENT_COLS.PLOTTING).getDisplayValue();
  if (!isAssignedToReviewer_(plotting, session)) {
    throw new Error('Anda tidak memiliki akses untuk menilai mahasiswa ini.');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    sheet.getRange(row, category.scoreCols[0], 1, 3).setValues([values]);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  const student = readStudentAtRow_(sheet, row);
  return {
    success: true,
    savedScores: values,
    columns: category.scoreCols.map(columnLetter_),
    studentComplete: student.complete,
    completedIndicators: student.completedIndicators,
    totalIndicators: 15,
    progress: student.progress
  };
}

/**
 * Mengosongkan tiga nilai dalam satu kategori untuk satu mahasiswa.
 * Hanya penilai yang mendapat plotting mahasiswa tersebut yang boleh mereset.
 */
function resetCategoryScores(token, rowNumber, categoryId) {
  const session = getSession_(token);
  assertRole_(session, 'reviewer');

  const row = Number(rowNumber);
  const category = APP_CONFIG.CATEGORIES.find(function(item) {
    return item.id === String(categoryId);
  });
  if (!category) throw new Error('Kategori penilaian tidak dikenali.');
  if (!Number.isInteger(row) || row < APP_CONFIG.STUDENT_DATA_START_ROW) {
    throw new Error('Baris mahasiswa tidak valid.');
  }

  const sheet = getSheet_(APP_CONFIG.SHEETS.STUDENTS);
  if (row > sheet.getLastRow()) throw new Error('Data mahasiswa tidak ditemukan.');
  const plotting = sheet.getRange(row, APP_CONFIG.STUDENT_COLS.PLOTTING).getDisplayValue();
  if (!isAssignedToReviewer_(plotting, session)) {
    throw new Error('Anda tidak memiliki akses untuk mengubah mahasiswa ini.');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    sheet.getRange(row, category.scoreCols[0], 1, 3).clearContent();
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  const student = readStudentAtRow_(sheet, row);
  return {
    success: true,
    resetCategory: category.id,
    columns: category.scoreCols.map(columnLetter_),
    studentComplete: student.complete,
    completedIndicators: student.completedIndicators,
    totalIndicators: 15,
    progress: student.progress
  };
}

function getSession_(token) {
  if (!token) throw new Error('Sesi login tidak ditemukan. Silakan login kembali.');
  const raw = CacheService.getScriptCache().get('rpl_session_' + token);
  if (!raw) throw new Error('Sesi login telah berakhir. Silakan login kembali.');
  return JSON.parse(raw);
}

function assertRole_(session, role) {
  if (!session || session.role !== role) {
    throw new Error('Anda tidak memiliki hak akses untuk fitur ini.');
  }
}

function getSpreadsheet_() {
  return SpreadsheetApp.openById(APP_CONFIG.SPREADSHEET_ID);
}

function getSheet_(name) {
  const target = String(name || '').trim().toLowerCase();
  const sheet = getSpreadsheet_().getSheets().find(function(item) {
    return item.getName().trim().toLowerCase() === target;
  });
  if (!sheet) throw new Error('Sheet "' + name + '" tidak ditemukan. Periksa nama sheet.');
  return sheet;
}

function readReviewers_() {
  const sheet = getSheet_(APP_CONFIG.SHEETS.REVIEWERS);
  const lastRow = sheet.getLastRow();
  if (lastRow < APP_CONFIG.DATA_START_ROW) return [];

  const width = APP_CONFIG.REVIEWER_COLS.PASSWORD;
  // Mulai dari baris 1 agar tetap bekerja jika sheet tidak memiliki header.
  const values = sheet.getRange(1, 1, lastRow, width).getDisplayValues();

  return values.map(function(row) {
    return {
      id: String(row[APP_CONFIG.REVIEWER_COLS.ID - 1] || '').trim(),
      name: String(row[APP_CONFIG.REVIEWER_COLS.NAME - 1] || '').trim(),
      account: String(row[APP_CONFIG.REVIEWER_COLS.ACCOUNT - 1] || '').trim(),
      password: String(row[APP_CONFIG.REVIEWER_COLS.PASSWORD - 1] || '').trim()
    };
  }).filter(function(item) {
    return item.id || item.name || item.account;
  });
}

function readIndicators_() {
  const sheet = getSheet_(APP_CONFIG.SHEETS.INDICATORS);
  const lastRow = sheet.getLastRow();
  if (lastRow < APP_CONFIG.DATA_START_ROW) return [];

  const values = sheet.getRange(
    APP_CONFIG.DATA_START_ROW,
    1,
    lastRow - APP_CONFIG.DATA_START_ROW + 1,
    4
  ).getDisplayValues();

  return values.filter(function(row) {
    return String(row[APP_CONFIG.INDICATOR_COLS.NAME - 1] || '').trim();
  }).slice(0, 3).map(function(row, index) {
    return {
      index: index,
      name: String(row[APP_CONFIG.INDICATOR_COLS.NAME - 1] || '').trim(),
      score90: String(row[APP_CONFIG.INDICATOR_COLS.SCORE_90 - 1] || '').trim(),
      score80: String(row[APP_CONFIG.INDICATOR_COLS.SCORE_80 - 1] || '').trim(),
      score70: String(row[APP_CONFIG.INDICATOR_COLS.SCORE_70 - 1] || '').trim()
    };
  });
}

function getPublicCategories_() {
  return APP_CONFIG.CATEGORIES.map(function(item) {
    return {
      id: item.id,
      title: item.title,
      shortTitle: item.shortTitle,
      icon: item.icon
    };
  });
}

function readStudentData_() {
  const sheet = getSheet_(APP_CONFIG.SHEETS.STUDENTS);
  const lastRow = sheet.getLastRow();
  if (lastRow < APP_CONFIG.STUDENT_DATA_START_ROW) {
    return { sheet: sheet, rows: [] };
  }

  const rowCount = lastRow - APP_CONFIG.STUDENT_DATA_START_ROW + 1;
  const width = 25; // Through column Y
  const range = sheet.getRange(APP_CONFIG.STUDENT_DATA_START_ROW, 1, rowCount, width);
  const values = range.getValues();
  const displayValues = range.getDisplayValues();
  const formulas = range.getFormulas();
  const richText = range.getRichTextValues();

  const rows = values.map(function(row, index) {
    return {
      rowNumber: APP_CONFIG.STUDENT_DATA_START_ROW + index,
      values: row,
      display: displayValues[index],
      formulas: formulas[index],
      richText: richText[index]
    };
  });
  return { sheet: sheet, rows: rows };
}

function buildReviewerStudents_(session) {
  const data = readStudentData_();
  return data.rows.filter(function(row) {
    const studentName = String(row.display[APP_CONFIG.STUDENT_COLS.NAME - 1] || '').trim();
    const plotting = String(row.display[APP_CONFIG.STUDENT_COLS.PLOTTING - 1] || '').trim();
    return studentName && isAssignedToReviewer_(plotting, session);
  }).map(function(row) {
    return studentObjectFromRow_(row);
  }).sort(function(a, b) {
    return a.name.localeCompare(b.name, 'id');
  });
}

function buildAdminDashboard_() {
  const data = readStudentData_();
  const students = data.rows.filter(function(row) {
    return String(row.display[APP_CONFIG.STUDENT_COLS.NAME - 1] || '').trim();
  }).map(function(row) {
    const student = studentObjectFromRow_(row);
    return {
      rowNumber: student.rowNumber,
      account: student.account,
      name: student.name,
      plotting: student.plotting,
      completedIndicators: student.completedIndicators,
      totalIndicators: 15,
      progress: student.progress,
      complete: student.complete,
      status: student.complete ? 'Selesai' : 'Belum selesai'
    };
  });

  const reviewers = readReviewers_().map(function(reviewer) {
    const assigned = students.filter(function(student) {
      return isAssignedToReviewer_(student.plotting, reviewer);
    });
    const completed = assigned.filter(function(student) { return student.complete; }).length;
    const total = assigned.length;
    return {
      id: reviewer.id,
      name: reviewer.name || reviewer.account || reviewer.id,
      account: reviewer.account,
      total: total,
      completed: completed,
      pending: total - completed,
      percent: total ? Math.round((completed / total) * 100) : 0
    };
  }).sort(function(a, b) {
    return a.name.localeCompare(b.name, 'id');
  });

  const totalStudents = students.length;
  const completedStudents = students.filter(function(student) { return student.complete; }).length;
  const assignedStudents = students.filter(function(student) { return String(student.plotting || '').trim(); }).length;

  return {
    totals: {
      students: totalStudents,
      completed: completedStudents,
      pending: totalStudents - completedStudents,
      assigned: assignedStudents,
      reviewers: reviewers.length,
      percent: totalStudents ? Math.round((completedStudents / totalStudents) * 100) : 0
    },
    reviewers: reviewers,
    students: students
  };
}

function studentObjectFromRow_(row) {
  const values = row.values;
  const display = row.display;
  const scores = {};
  let completedIndicators = 0;

  APP_CONFIG.CATEGORIES.forEach(function(category) {
    scores[category.id] = category.scoreCols.map(function(column) {
      const value = values[column - 1];
      const numeric = value === '' || value === null ? null : Number(value);
      if (APP_CONFIG.VALID_SCORES.indexOf(numeric) !== -1) completedIndicators++;
      return APP_CONFIG.VALID_SCORES.indexOf(numeric) !== -1 ? numeric : null;
    });
  });

  const docs = {};
  APP_CONFIG.CATEGORIES.forEach(function(category) {
    const index = category.documentCol - 1;
    const link = extractCellLink_(row.richText[index], row.formulas[index], display[index]);
    docs[category.id] = {
      url: link,
      previewUrl: makePreviewUrl_(link),
      label: display[index] || (link ? 'Lihat dokumen' : 'Dokumen belum tersedia')
    };
  });

  const name = String(display[APP_CONFIG.STUDENT_COLS.NAME - 1] || '').trim();
  const account = String(display[APP_CONFIG.STUDENT_COLS.ACCOUNT - 1] || '').trim();
  const plotting = String(display[APP_CONFIG.STUDENT_COLS.PLOTTING - 1] || '').trim();
  const complete = completedIndicators === 15;

  return {
    rowNumber: row.rowNumber,
    name: name,
    account: account,
    plotting: plotting,
    scores: scores,
    docs: docs,
    completedIndicators: completedIndicators,
    totalIndicators: 15,
    progress: Math.round((completedIndicators / 15) * 100),
    complete: complete,
    status: complete ? 'Selesai' : 'Belum selesai'
  };
}

function readStudentAtRow_(sheet, rowNumber) {
  const width = 25;
  const range = sheet.getRange(rowNumber, 1, 1, width);
  const values = range.getValues()[0];
  let completedIndicators = 0;
  APP_CONFIG.CATEGORIES.forEach(function(category) {
    category.scoreCols.forEach(function(column) {
      const numeric = values[column - 1] === '' || values[column - 1] === null
        ? null
        : Number(values[column - 1]);
      if (APP_CONFIG.VALID_SCORES.indexOf(numeric) !== -1) completedIndicators++;
    });
  });
  return {
    complete: completedIndicators === 15,
    completedIndicators: completedIndicators,
    progress: Math.round((completedIndicators / 15) * 100)
  };
}

function isAssignedToReviewer_(plottingValue, reviewer) {
  const plotting = normalize_(plottingValue);
  if (!plotting) return false;

  const identities = [reviewer.id, reviewer.name, reviewer.account]
    .map(normalize_)
    .filter(function(value) { return value && value !== 'undefined'; });

  if (!identities.length) return false;
  if (identities.some(function(identity) { return plotting === identity; })) return true;

  const parts = plotting.split(/[\n,;|/]+/).map(normalize_).filter(Boolean);
  if (parts.some(function(part) { return identities.indexOf(part) !== -1; })) return true;

  // Also support common plotting formats such as "ID - Nama Penilai".
  return identities.some(function(identity) {
    return identity.length >= 3 && plotting.indexOf(identity) !== -1;
  });
}

function extractCellLink_(richTextValue, formula, displayValue) {
  try {
    if (richTextValue) {
      const direct = richTextValue.getLinkUrl();
      if (direct) return sanitizeUrl_(direct);
      const runs = richTextValue.getRuns();
      for (let i = 0; i < runs.length; i++) {
        const runUrl = runs[i].getLinkUrl();
        if (runUrl) return sanitizeUrl_(runUrl);
      }
    }
  } catch (err) {
    // Continue to formula and display-value fallbacks.
  }

  const formulaText = String(formula || '');
  const formulaMatch = formulaText.match(/HYPERLINK\s*\(\s*["']([^"']+)["']/i);
  if (formulaMatch && formulaMatch[1]) return sanitizeUrl_(formulaMatch[1]);

  const displayText = String(displayValue || '').trim();
  if (/^https?:\/\//i.test(displayText)) return sanitizeUrl_(displayText);
  return '';
}

function sanitizeUrl_(url) {
  const value = String(url || '').trim();
  return /^https?:\/\//i.test(value) ? value : '';
}

function makePreviewUrl_(url) {
  const value = sanitizeUrl_(url);
  if (!value) return '';

  // Folder Drive ditampilkan lewat embeddedfolderview; tanpa DriveApp.
  let match = value.match(/drive\.google\.com\/(?:drive\/)?(?:u\/\d+\/)?folders\/([a-zA-Z0-9_-]+)/i);
  if (!match) match = value.match(/drive\.google\.com\/u\/\d+\/drive\/folders\/([a-zA-Z0-9_-]+)/i);
  if (match) {
    return makeFolderPreviewUrl_(match[1], value);
  }

  match = value.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (match) return 'https://drive.google.com/file/d/' + match[1] + '/preview';

  match = value.match(/docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/i);
  if (match) return 'https://docs.google.com/document/d/' + match[1] + '/preview';

  match = value.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/i);
  if (match) return 'https://docs.google.com/spreadsheets/d/' + match[1] + '/preview';

  match = value.match(/docs\.google\.com\/presentation\/d\/([a-zA-Z0-9_-]+)/i);
  if (match) return 'https://docs.google.com/presentation/d/' + match[1] + '/embed';

  match = value.match(/[?&]id=([a-zA-Z0-9_-]+)/i);
  if (match && /drive\.google\.com/i.test(value)) {
    const keyMatch = value.match(/[?&]resourcekey=([^&#]+)/i);
    let filePreview = 'https://drive.google.com/file/d/' + match[1] + '/preview';
    if (keyMatch && keyMatch[1]) filePreview += '?resourcekey=' + keyMatch[1];
    return filePreview;
  }

  return value;
}

function makeFolderPreviewUrl_(folderId, sourceUrl) {
  let previewUrl = 'https://drive.google.com/embeddedfolderview?id=' + folderId;
  const resourceKeyMatch = String(sourceUrl || '').match(/[?&]resourcekey=([^&#]+)/i);
  if (resourceKeyMatch && resourceKeyMatch[1]) {
    previewUrl += '&resourcekey=' + resourceKeyMatch[1];
  }
  return previewUrl + '#list';
}

function normalize_(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/[\u00a0\u200b\ufeff]/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function normalizePassword_(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/[\u00a0\u200b\ufeff]/g, ' ')
    .trim();
}

function columnLetter_(column) {
  let temp = Number(column);
  let letter = '';
  while (temp > 0) {
    const remainder = (temp - 1) % 26;
    letter = String.fromCharCode(65 + remainder) + letter;
    temp = Math.floor((temp - 1) / 26);
  }
  return letter;
}

/* =========================================================================
 * TAMBAHAN JSON API (doPost) UNTUK REACT + CLOUDFLARE PAGES (CARA B)
 * Tidak mengubah logika bisnis maupun struktur Google Sheet di atas.
 * ========================================================================= */

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return apiJsonResponse_({
        success: false,
        errorCode: 'VALIDATION_ERROR',
        message: 'Body permintaan JSON tidak ditemukan.'
      });
    }

    let payload;
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return apiJsonResponse_({
        success: false,
        errorCode: 'VALIDATION_ERROR',
        message: 'Format JSON permintaan tidak valid.'
      });
    }

    const expectedSecret = String(PropertiesService.getScriptProperties().getProperty('PROXY_SECRET') || '').trim();
    const providedSecret = payload && payload._proxySecret ? String(payload._proxySecret).trim() : '';
    if (!expectedSecret) {
      return apiJsonResponse_({
        success: false,
        errorCode: 'INVALID_PROXY_SECRET',
        message: 'PROXY_SECRET belum diatur pada Script Properties Apps Script.'
      });
    }
    if (!constantTimeEquals_(providedSecret, expectedSecret)) {
      return apiJsonResponse_({
        success: false,
        errorCode: 'INVALID_PROXY_SECRET',
        message: 'Akses ditolak. PROXY_SECRET di Apps Script tidak cocok dengan Cloudflare Pages.'
      });
    }

    const action = String(payload.action || '').trim();
    const clientIp = String(payload._clientIp || '').trim();
    let result;

    if (action === 'loginUser') {
      const rateKey = buildApiRateLimitKey_(payload.username, clientIp);
      const cache = CacheService.getScriptCache();
      const failCount = Number(cache.get(rateKey) || 0);
      if (failCount >= 5) {
        return apiJsonResponse_({
          success: false,
          errorCode: 'RATE_LIMITED',
          message: 'Terlalu banyak percobaan. Coba lagi nanti.'
        });
      }
      result = loginUser(payload.username, payload.password);
      if (!result || !result.success) {
        cache.put(rateKey, String(failCount + 1), 900);
        return apiJsonResponse_({
          success: false,
          errorCode: 'INVALID_CREDENTIALS',
          message: (result && result.message) || 'Username atau password tidak sesuai.'
        });
      }
      cache.remove(rateKey);
      return apiJsonResponse_(result);
    }

    if (action === 'logoutUser') {
      return apiJsonResponse_(logoutUser(payload.token));
    }

    if (action === 'getInitialData') {
      result = getInitialData(payload.token);
      result.success = true;
      return apiJsonResponse_(result);
    }

    if (action === 'getReviewerStudents') {
      const students = getReviewerStudents(payload.token);
      return apiJsonResponse_({ success: true, students: students });
    }

    if (action === 'getAdminDashboard') {
      result = getAdminDashboard(payload.token);
      result.success = true;
      return apiJsonResponse_(result);
    }

    if (action === 'saveCategoryScores') {
      verifyStudentRowAccount_(payload.rowNumber, payload.account);
      return apiJsonResponse_(saveCategoryScores(payload.token, payload.rowNumber, payload.categoryId, payload.scores));
    }

    if (action === 'resetCategoryScores') {
      verifyStudentRowAccount_(payload.rowNumber, payload.account);
      return apiJsonResponse_(resetCategoryScores(payload.token, payload.rowNumber, payload.categoryId));
    }

    return apiJsonResponse_({
      success: false,
      errorCode: 'VALIDATION_ERROR',
      message: 'Aksi API tidak dikenali.'
    });
  } catch (err) {
    const message = err && err.message ? String(err.message) : 'Terjadi kesalahan pada server.';
    let errorCode = (err && err.errorCode) ? err.errorCode : 'INTERNAL_ERROR';
    if (!err || !err.errorCode) {
      if (/sesi login/i.test(message)) errorCode = 'SESSION_EXPIRED';
      else if (/tidak memiliki hak akses|tidak memiliki akses/i.test(message)) errorCode = 'FORBIDDEN';
      else if (/tidak ditemukan/i.test(message)) errorCode = 'NOT_FOUND';
      else if (/lock|terlalu banyak/i.test(message)) errorCode = 'LOCK_TIMEOUT';
      else if (/wajib|tidak valid|tidak dikenali|harus memiliki|lengkapi/i.test(message)) errorCode = 'VALIDATION_ERROR';
    }
    return apiJsonResponse_({
      success: false,
      errorCode: errorCode,
      message: message
    });
  }
}

function verifyStudentRowAccount_(rowNumber, expectedAccount) {
  if (expectedAccount === undefined || expectedAccount === null) return;
  const row = Number(rowNumber);
  if (!Number.isInteger(row) || row < APP_CONFIG.STUDENT_DATA_START_ROW) return;
  const sheet = getSheet_(APP_CONFIG.SHEETS.STUDENTS);
  if (row > sheet.getLastRow()) return;
  const rowAccount = String(sheet.getRange(row, APP_CONFIG.STUDENT_COLS.ACCOUNT).getDisplayValue() || '').trim();
  if (rowAccount.toLowerCase() !== String(expectedAccount).trim().toLowerCase()) {
    const err = new Error('Posisi baris peserta di Google Sheet berubah. Silakan klik Perbarui Data.');
    err.errorCode = 'ROW_MISMATCH';
    throw err;
  }
}

function buildApiRateLimitKey_(username, clientIp) {
  const u = Utilities.base64EncodeWebSafe(normalize_(username || '')).slice(0, 40);
  const ip = clientIp ? Utilities.base64EncodeWebSafe(clientIp).slice(0, 32) : 'noip';
  return 'api_login_fail_' + u + '_' + ip;
}

function constantTimeEquals_(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function apiJsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
