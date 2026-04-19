// ============================================================
// VuiHoc Pro — Google Apps Script Backend (Code.gs)
// Main Router & Initialization
// ============================================================

// ── Sheet Names ──
const SHEET_NAMES = {
  USERS: 'Users',
  CLASSES: 'Classes',
  SUBJECTS: 'Subjects',
  EXAM_PERIODS: 'ExamPeriods',
  QUESTIONS: 'Questions',
  QUIZ_SETTINGS: 'QuizSettings',
  RESULTS: 'Results',
  APP_SETTINGS: 'AppSettings',
};

// ── Spreadsheet ID (from Google Sheets URL) ──
// URL: https://docs.google.com/spreadsheets/d/{THIS_IS_THE_ID}/edit
const SPREADSHEET_ID = '1TCWFX5XLzm5f1QIZDRD6XYIMESX1-N-DzBg3Z9xmh2c';

// ── Default credentials ──
const DEFAULT_ADMIN_PASSWORD = 'admin@123';

// ── Get Spreadsheet by ID ──
function getDB() {
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

// ── Get Sheet by Name ──
function getSheet(name) {
  var ss = getDB();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    _initSheetHeaders(sheet, name);
  } else if (sheet.getLastColumn() === 0) {
    // Sheet exists but has no headers — initialize them
    _initSheetHeaders(sheet, name);
  }
  return sheet;
}

// ── Initialize sheet headers ──
function _initSheetHeaders(sheet, name) {
  const headers = {
    [SHEET_NAMES.USERS]: ['id', 'code', 'name', 'email', 'role', 'classId', 'teacherId', 'status', 'createdAt', 'updatedAt'],
    [SHEET_NAMES.CLASSES]: ['id', 'name', 'gradeLevel', 'teacherId', 'status', 'createdAt'],
    [SHEET_NAMES.SUBJECTS]: ['id', 'name', 'gradeLevel', 'icon', 'color', 'status', 'createdAt'],
    [SHEET_NAMES.EXAM_PERIODS]: ['id', 'name', 'gradeLevel', 'status', 'createdAt'],
    [SHEET_NAMES.QUESTIONS]: ['id', 'subjectId', 'examPeriodId', 'teacherId', 'type', 'questionText', 'questionImage', 'optionsJson', 'correctAnswer', 'matchingPairsJson', 'explanation', 'hint', 'difficulty', 'status', 'validFrom', 'validTo', 'createdAt', 'updatedAt'],
    [SHEET_NAMES.QUIZ_SETTINGS]: ['id', 'teacherId', 'subjectId', 'examPeriodId', 'classId', 'minQuestions', 'createdAt'],
    [SHEET_NAMES.RESULTS]: ['id', 'studentId', 'studentName', 'subjectId', 'subjectName', 'examPeriodId', 'classId', 'date', 'startTime', 'endTime', 'durationSeconds', 'totalQuestions', 'correctCount', 'wrongCount', 'score', 'percentage', 'createdAt'],
    [SHEET_NAMES.APP_SETTINGS]: ['key', 'value', 'updatedAt'],
  };

  if (headers[name]) {
    sheet.getRange(1, 1, 1, headers[name].length).setValues([headers[name]]);
    sheet.getRange(1, 1, 1, headers[name].length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
}

// ============================================================
// HTTP Handlers (GET & POST)
// ============================================================
function doGet(e) {
  return _handleRequest(e);
}

function doPost(e) {
  return _handleRequest(e);
}

function _handleRequest(e) {
  try {
    let action, payload;

    if (e.postData) {
      // POST request
      const body = JSON.parse(e.postData.contents);
      action = body.action;
      payload = body;
    } else {
      // GET request
      action = e.parameter.action;
      payload = e.parameter;
    }

    if (!action) {
      return _jsonResponse({ error: 'Missing action parameter' });
    }

    // Route to handler
    const result = _routeAction(action, payload);
    return _jsonResponse({ data: result });

  } catch (error) {
    Logger.log('Error: ' + error.message + '\n' + error.stack);
    return _jsonResponse({ error: error.message });
  }
}

function _routeAction(action, payload) {
  switch (action) {
    // ── Auth ──
    case 'login':              return AuthService.loginWithCode(payload.code);
    case 'adminLogin':         return AuthService.adminLogin(payload.username, payload.password);
    case 'changePassword':     return AuthService.changePassword(payload.currentPassword, payload.newPassword);

    // ── Users ──
    case 'getUsers':           return UserService.getAll();
    case 'createUser':         return UserService.create(payload);
    case 'updateUser':         return UserService.update(payload.id, payload);
    case 'deleteUser':         return UserService.remove(payload.id);
    case 'resetCode':          return UserService.resetCode(payload.userId);

    // ── Classes ──
    case 'getClasses':         return ClassService.getAll();
    case 'createClass':        return ClassService.create(payload);
    case 'updateClass':        return ClassService.update(payload.id, payload);

    // ── Subjects ──
    case 'getSubjects':        return SubjectService.getAll(payload.gradeLevel);
    case 'createSubject':      return SubjectService.create(payload);
    case 'updateSubject':      return SubjectService.update(payload.id, payload);

    // ── Exam Periods ──
    case 'getExamPeriods':     return ExamPeriodService.getAll();
    case 'createExamPeriod':   return ExamPeriodService.create(payload);
    case 'updateExamPeriod':   return ExamPeriodService.update(payload.id, payload);

    // ── Questions ──
    case 'getQuestions':       return QuestionService.getAll(payload);
    case 'getRandomQuestions': return QuestionService.getRandom(payload);
    case 'createQuestion':     return QuestionService.create(payload);
    case 'updateQuestion':     return QuestionService.update(payload.id, payload);
    case 'deleteQuestion':     return QuestionService.remove(payload.id);
    case 'bulkCreateQuestions':return QuestionService.bulkCreate(payload.questions);
    case 'uploadQuestionImage':return QuestionService.uploadImage(payload.id, payload.filename, payload.mimeType, payload.base64);
    case 'getQuestionCountsByPeriod': return QuestionService.getCountsByPeriod(payload.examPeriodId);

    // ── Quiz Settings ──
    case 'getQuizSettings':    return QuizSettingService.getAll(payload);
    case 'saveQuizSetting':    return QuizSettingService.save(payload);
    case 'deleteQuizSetting':  return QuizSettingService.delete(payload.id);

    // ── Results ──
    case 'saveResult':         return ResultService.save(payload);
    case 'getStudentResults':  return ResultService.getByStudent(payload.studentId);
    case 'getClassResults':    return ResultService.getByClass(payload.classId);

    // ── Dashboard Stats ──
    case 'getAdminStats':      return StatsService.getAdminStats();
    case 'getTeacherStats':    return StatsService.getTeacherStats(payload.teacherId);

    // ── System ──
    case 'initDB':             return initDatabase();
    case 'ping':               return { status: 'ok', timestamp: new Date().toISOString() };

    default:
      throw new Error('Unknown action: ' + action);
  }
}

// ── JSON Response Helper ──
function _jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── UUID Generator ──
function _uuid() {
  return Utilities.getUuid();
}

// ── Generate Random Code (6 chars) ──
function _generateCode(length) {
  length = length || 6;
  var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  var code = '';
  for (var i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// ── Sheet to Array of Objects ──
function _sheetToObjects(sheet) {
  var data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];

  var headers = data[0];
  var objects = [];
  for (var i = 1; i < data.length; i++) {
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      obj[headers[j]] = data[i][j];
    }
    objects.push(obj);
  }
  return objects;
}

// ── Find Row Index by Column Value ──
function _findRowIndex(sheet, column, value) {
  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var colIndex = headers.indexOf(column);
  if (colIndex === -1) return -1;

  for (var i = 1; i < data.length; i++) {
    if (String(data[i][colIndex]) === String(value)) {
      return i + 1; // 1-based row number
    }
  }
  return -1;
}

// ── Append Row from Object ──
function _appendRow(sheet, obj) {
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var row = headers.map(function(h) { return obj[h] !== undefined ? obj[h] : ''; });
  sheet.appendRow(row);
}

// ── Update Row from Object ──
function _updateRow(sheet, rowIndex, obj) {
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var currentRow = sheet.getRange(rowIndex, 1, 1, headers.length).getValues()[0];
  var newRow = headers.map(function(h, i) {
    return obj[h] !== undefined ? obj[h] : currentRow[i];
  });
  sheet.getRange(rowIndex, 1, 1, headers.length).setValues([newRow]);
}

// ============================================================
// Initialize Database with Default Data
// ============================================================
function initDatabase() {
  // Ensure all sheets exist with headers
  Object.values(SHEET_NAMES).forEach(function(name) {
    getSheet(name);
  });

  // Create default admin settings if not exists
  var settingsSheet = getSheet(SHEET_NAMES.APP_SETTINGS);
  var settings = _sheetToObjects(settingsSheet);
  var hasAdminPass = settings.some(function(s) { return s.key === 'admin_password'; });

  if (!hasAdminPass) {
    _appendRow(settingsSheet, {
      key: 'admin_password',
      value: DEFAULT_ADMIN_PASSWORD,
      updatedAt: new Date().toISOString(),
    });
    _appendRow(settingsSheet, {
      key: 'admin_email',
      value: 'admin@vuihoc.pro',
      updatedAt: new Date().toISOString(),
    });
  }

  return { success: true, message: 'Database initialized' };
}
