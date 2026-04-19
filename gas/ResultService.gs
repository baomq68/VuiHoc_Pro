// ============================================================
// VuiHoc Pro — Result & Quiz Setting Services (ResultService.gs)
// ============================================================

var ResultService = {

  save: function(data) {
    var sheet = getSheet(SHEET_NAMES.RESULTS);

    var result = {
      id: _uuid(),
      studentId: data.studentId || '',
      studentName: data.studentName || '',
      subjectId: data.subjectId || '',
      subjectName: data.subjectName || '',
      examPeriodId: data.examPeriodId || '',
      classId: data.classId || '',
      date: data.date || new Date().toISOString().split('T')[0],
      startTime: data.startTime || '',
      endTime: data.endTime || '',
      durationSeconds: data.durationSeconds || 0,
      totalQuestions: data.totalQuestions || 0,
      correctCount: data.correctCount || 0,
      wrongCount: data.wrongCount || 0,
      score: data.score || 0,
      percentage: data.percentage || 0,
      createdAt: new Date().toISOString(),
    };

    _appendRow(sheet, result);
    return { success: true, id: result.id };
  },

  getByStudent: function(studentId) {
    var sheet = getSheet(SHEET_NAMES.RESULTS);
    var results = _sheetToObjects(sheet);

    return results.filter(function(r) {
      return r.studentId === studentId;
    });
  },

  getByClass: function(classId) {
    var sheet = getSheet(SHEET_NAMES.RESULTS);
    var results = _sheetToObjects(sheet);

    if (classId) {
      return results.filter(function(r) {
        return r.classId === classId;
      });
    }

    return results;
  },
};

// ============================================================
// Quiz Setting Service
// ============================================================
var QuizSettingService = {

  getAll: function(params) {
    var sheet = getSheet(SHEET_NAMES.QUIZ_SETTINGS);
    var settings = _sheetToObjects(sheet);

    if (params && params.teacherId) {
      settings = settings.filter(function(s) { return s.teacherId === params.teacherId; });
    }

    return settings;
  },

  save: function(data) {
    var sheet = getSheet(SHEET_NAMES.QUIZ_SETTINGS);

    // If data.id is provided from frontend, we do a direct update
    if (data.id) {
      var rowIndex = _findRowIndex(sheet, 'id', data.id);
      if (rowIndex > 0) {
        _updateRow(sheet, rowIndex, { 
           subjectId: data.subjectId,
           examPeriodId: data.examPeriodId,
           minQuestions: data.minQuestions || 10 
        });
        return { success: true, id: data.id };
      }
    }

    // Check if setting already exists for this combination
    var existing = _sheetToObjects(sheet);
    var found = null;
    var tId = data.teacherId || '';
    var sId = data.subjectId || '';
    var epId = data.examPeriodId || '';
    var cId = data.classId || '';

    for (var i = 0; i < existing.length; i++) {
      var s = existing[i];
      if ((s.teacherId || '') === tId &&
          (s.subjectId || '') === sId &&
          (s.examPeriodId || '') === epId &&
          (s.classId || '') === cId) {
        found = s;
        break;
      }
    }

    if (found) {
      // Update existing
      var rowIndex = _findRowIndex(sheet, 'id', found.id);
      if (rowIndex > 0) {
        _updateRow(sheet, rowIndex, { minQuestions: data.minQuestions || 10 });
      }
      return { success: true, id: found.id };
    }

    // Create new
    var setting = {
      id: _uuid(),
      teacherId: tId,
      subjectId: sId,
      examPeriodId: epId,
      classId: cId,
      minQuestions: data.minQuestions || 10,
      createdAt: new Date().toISOString(),
    };

    _appendRow(sheet, setting);
    return { success: true, id: setting.id };
  },

  delete: function(id) {
    if (!id) return { success: false, error: 'Thiếu ID' };
    var sheet = getSheet(SHEET_NAMES.QUIZ_SETTINGS);
    var rowIndex = _findRowIndex(sheet, 'id', id);
    if (rowIndex > 0) {
      sheet.deleteRow(rowIndex);
      return { success: true };
    }
    return { success: false, error: 'Không tìm thấy cấu hình' };
  }
};

// ============================================================
// Stats Service
// ============================================================
var StatsService = {

  getAdminStats: function() {
    var users = _sheetToObjects(getSheet(SHEET_NAMES.USERS));
    var questions = _sheetToObjects(getSheet(SHEET_NAMES.QUESTIONS));
    var subjects = _sheetToObjects(getSheet(SHEET_NAMES.SUBJECTS));

    return {
      totalTeachers: users.filter(function(u) { return u.role === 'teacher' && u.status === 'active'; }).length,
      totalStudents: users.filter(function(u) { return u.role === 'student' && u.status === 'active'; }).length,
      totalQuestions: questions.filter(function(q) { return q.status === 'active'; }).length,
      totalSubjects: subjects.filter(function(s) { return s.status === 'active'; }).length,
    };
  },

  getTeacherStats: function(teacherId) {
    var subjects = _sheetToObjects(getSheet(SHEET_NAMES.SUBJECTS));
    var questions = _sheetToObjects(getSheet(SHEET_NAMES.QUESTIONS));
    var results = _sheetToObjects(getSheet(SHEET_NAMES.RESULTS));
    var users = _sheetToObjects(getSheet(SHEET_NAMES.USERS));

    // Questions by subject
    var subjectStats = subjects.map(function(s) {
      var subjectQuestions = questions.filter(function(q) {
        return q.subjectId === s.id && q.status === 'active';
      });
      var subjectResults = results.filter(function(r) {
        return r.subjectId === s.id;
      });
      return {
        subjectId: s.id,
        subjectName: s.name,
        totalQuestions: subjectQuestions.length,
        totalAttempts: subjectResults.length,
      };
    });

    // Top students by avg score
    var studentResults = {};
    results.forEach(function(r) {
      if (!studentResults[r.studentId]) {
        studentResults[r.studentId] = { name: r.studentName, scores: [], totalTime: 0 };
      }
      studentResults[r.studentId].scores.push(r.score);
      studentResults[r.studentId].totalTime += (parseInt(r.durationSeconds) || 0);
    });

    var topStudents = Object.keys(studentResults).map(function(id) {
      var data = studentResults[id];
      var avg = data.scores.reduce(function(a, b) { return a + parseFloat(b); }, 0) / data.scores.length;
      return {
        id: id,
        name: data.name,
        avgScore: avg.toFixed(1),
        totalTime: data.totalTime,
      };
    }).sort(function(a, b) { return b.avgScore - a.avgScore; }).slice(0, 5);

    // Most practiced subject
    var subjectCounts = {};
    results.forEach(function(r) {
      subjectCounts[r.subjectName] = (subjectCounts[r.subjectName] || 0) + 1;
    });
    var mostPracticed = '';
    var maxCount = 0;
    Object.keys(subjectCounts).forEach(function(name) {
      if (subjectCounts[name] > maxCount) {
        maxCount = subjectCounts[name];
        mostPracticed = name;
      }
    });

    return {
      subjectStats: subjectStats,
      topStudents: topStudents,
      mostPracticed: mostPracticed || 'N/A',
    };
  },
};
