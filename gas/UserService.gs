// ============================================================
// VuiHoc Pro — User Service (UserService.gs)
// ============================================================

var UserService = {

  getAll: function() {
    var sheet = getSheet(SHEET_NAMES.USERS);
    return _sheetToObjects(sheet);
  },

  create: function(data) {
    var sheet = getSheet(SHEET_NAMES.USERS);

    // Validate required fields
    if (!data.name) throw new Error('Tên không được để trống!');
    if (!data.role) throw new Error('Vai trò không được để trống!');

    var code = _generateCode(6);

    // Ensure code is unique
    var existing = _sheetToObjects(sheet);
    var attempts = 0;
    while (existing.some(function(u) { return u.code === code; }) && attempts < 10) {
      code = _generateCode(6);
      attempts++;
    }

    var user = {
      id: _uuid(),
      code: code,
      name: data.name,
      email: data.email || '',
      role: data.role,
      classId: data.classId || '',
      teacherId: data.teacherId || '',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    _appendRow(sheet, user);

    // Send email with login code if email provided
    if (data.email) {
      try {
        EmailService.sendLoginCode(data.email, data.name, code, data.role);
      } catch (e) {
        Logger.log('Email send failed: ' + e.message);
      }
    }

    return { success: true, id: user.id, code: code };
  },

  update: function(id, data) {
    var sheet = getSheet(SHEET_NAMES.USERS);
    var rowIndex = _findRowIndex(sheet, 'id', id);
    if (rowIndex < 0) throw new Error('Không tìm thấy người dùng!');

    data.updatedAt = new Date().toISOString();
    _updateRow(sheet, rowIndex, data);
    return { success: true };
  },

  remove: function(id) {
    var sheet = getSheet(SHEET_NAMES.USERS);
    var rowIndex = _findRowIndex(sheet, 'id', id);
    if (rowIndex < 0) throw new Error('Không tìm thấy người dùng!');

    // Soft delete: set status to inactive
    _updateRow(sheet, rowIndex, { status: 'inactive', updatedAt: new Date().toISOString() });
    return { success: true };
  },

  resetCode: function(userId) {
    var sheet = getSheet(SHEET_NAMES.USERS);
    var rowIndex = _findRowIndex(sheet, 'id', userId);
    if (rowIndex < 0) throw new Error('Không tìm thấy người dùng!');

    var newCode = _generateCode(6);

    // Ensure uniqueness
    var existing = _sheetToObjects(sheet);
    var attempts = 0;
    while (existing.some(function(u) { return u.code === newCode; }) && attempts < 10) {
      newCode = _generateCode(6);
      attempts++;
    }

    _updateRow(sheet, rowIndex, { code: newCode, updatedAt: new Date().toISOString() });

    // Get user info for email
    var users = _sheetToObjects(sheet);
    var user = null;
    for (var i = 0; i < users.length; i++) {
      if (users[i].id === userId) { user = users[i]; break; }
    }

    if (user && user.email) {
      try {
        EmailService.sendLoginCode(user.email, user.name, newCode, user.role);
      } catch (e) {
        Logger.log('Email send failed: ' + e.message);
      }
    }

    return { success: true, newCode: newCode };
  },
};

// ============================================================
// Class Service
// ============================================================
var ClassService = {

  getAll: function() {
    var sheet = getSheet(SHEET_NAMES.CLASSES);
    return _sheetToObjects(sheet);
  },

  create: function(data) {
    var sheet = getSheet(SHEET_NAMES.CLASSES);
    if (!data.name) throw new Error('Tên lớp không được để trống!');

    var classObj = {
      id: _uuid(),
      name: data.name,
      gradeLevel: data.gradeLevel || 6,
      teacherId: data.teacherId || '',
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    _appendRow(sheet, classObj);
    return { success: true, id: classObj.id };
  },

  update: function(id, data) {
    var sheet = getSheet(SHEET_NAMES.CLASSES);
    var rowIndex = _findRowIndex(sheet, 'id', id);
    if (rowIndex < 0) throw new Error('Không tìm thấy lớp!');

    _updateRow(sheet, rowIndex, data);
    return { success: true };
  },
};

// ============================================================
// Subject Service
// ============================================================
var SubjectService = {

  getAll: function(gradeLevel) {
    var sheet = getSheet(SHEET_NAMES.SUBJECTS);
    var subjects = _sheetToObjects(sheet);

    if (gradeLevel) {
      subjects = subjects.filter(function(s) {
        return String(s.gradeLevel) === String(gradeLevel);
      });
    }

    return subjects;
  },

  create: function(data) {
    var sheet = getSheet(SHEET_NAMES.SUBJECTS);
    if (!data.name) throw new Error('Tên môn học không được để trống!');

    var subject = {
      id: _uuid(),
      name: data.name,
      gradeLevel: data.gradeLevel || 6,
      icon: data.icon || '📚',
      color: data.color || 'var(--primary)',
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    _appendRow(sheet, subject);
    return { success: true, id: subject.id };
  },

  update: function(id, data) {
    var sheet = getSheet(SHEET_NAMES.SUBJECTS);
    var rowIndex = _findRowIndex(sheet, 'id', id);
    if (rowIndex < 0) throw new Error('Không tìm thấy môn học!');

    _updateRow(sheet, rowIndex, data);
    return { success: true };
  },
};

// ============================================================
// Exam Period Service
// ============================================================
var ExamPeriodService = {

  getAll: function() {
    var sheet = getSheet(SHEET_NAMES.EXAM_PERIODS);
    return _sheetToObjects(sheet);
  },

  create: function(data) {
    var sheet = getSheet(SHEET_NAMES.EXAM_PERIODS);
    if (!data.name) throw new Error('Tên kỳ thi không được để trống!');

    var period = {
      id: _uuid(),
      name: data.name,
      gradeLevel: data.gradeLevel || 6,
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    _appendRow(sheet, period);
    return { success: true, id: period.id };
  },

  update: function(id, data) {
    var sheet = getSheet(SHEET_NAMES.EXAM_PERIODS);
    var rowIndex = _findRowIndex(sheet, 'id', id);
    if (rowIndex < 0) throw new Error('Không tìm thấy kỳ thi!');

    _updateRow(sheet, rowIndex, data);
    return { success: true };
  },
};
