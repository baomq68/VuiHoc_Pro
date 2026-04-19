// ============================================================
// VuiHoc Pro — Question Service (QuestionService.gs)
// ============================================================

var QuestionService = {

  getAll: function(filters) {
    var sheet = getSheet(SHEET_NAMES.QUESTIONS);
    var questions = _sheetToObjects(sheet);

    // Apply filters
    if (filters.subjectId) {
      questions = questions.filter(function(q) { return q.subjectId === filters.subjectId; });
    }
    if (filters.examPeriodId) {
      questions = questions.filter(function(q) { return q.examPeriodId === filters.examPeriodId; });
    }
    if (filters.teacherId) {
      questions = questions.filter(function(q) { return q.teacherId === filters.teacherId; });
    }
    if (filters.type) {
      questions = questions.filter(function(q) { return q.type === filters.type; });
    }

    // Parse JSON fields
    return questions.map(function(q) { return QuestionService._parseQuestion(q); });
  },

  getRandom: function(params) {
    var sheet = getSheet(SHEET_NAMES.QUESTIONS);
    var questions = _sheetToObjects(sheet);

    // Filter active questions
    questions = questions.filter(function(q) { return q.status === 'active'; });

    if (params.subjectId) {
      questions = questions.filter(function(q) { return q.subjectId === params.subjectId; });
    }
    if (params.examPeriodId) {
      questions = questions.filter(function(q) { return q.examPeriodId === params.examPeriodId; });
    }

    // Shuffle
    for (var i = questions.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = questions[i];
      questions[i] = questions[j];
      questions[j] = temp;
    }

    // Limit count
    var count = parseInt(params.count) || 10;
    questions = questions.slice(0, count);

    // Parse and shuffle options
    return questions.map(function(q) {
      var parsed = QuestionService._parseQuestion(q);

      // Shuffle multiple choice options
      if (parsed.options && parsed.options.length > 0) {
        for (var k = parsed.options.length - 1; k > 0; k--) {
          var m = Math.floor(Math.random() * (k + 1));
          var t = parsed.options[k];
          parsed.options[k] = parsed.options[m];
          parsed.options[m] = t;
        }
      }

      return parsed;
    });
  },

  create: function(data) {
    var sheet = getSheet(SHEET_NAMES.QUESTIONS);
    if (!data.questionText) throw new Error('Nội dung câu hỏi không được để trống!');

    var question = {
      id: _uuid(),
      subjectId: data.subjectId || '',
      examPeriodId: data.examPeriodId || '',
      teacherId: data.teacherId || '',
      type: data.type || 'multiple_choice',
      questionText: data.questionText,
      questionImage: data.questionImage || '',
      optionsJson: data.options ? JSON.stringify(data.options) : '',
      correctAnswer: data.correctAnswer || '',
      matchingPairsJson: data.matchingPairs ? JSON.stringify(data.matchingPairs) : '',
      explanation: data.explanation || '',
      hint: data.hint || '',
      difficulty: data.difficulty || 'medium',
      status: 'active',
      validFrom: data.validFrom || '',
      validTo: data.validTo || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    _appendRow(sheet, question);
    return { success: true, id: question.id };
  },

  bulkCreate: function(questions) {
    if (!questions || !questions.length) throw new Error('Danh sách câu hỏi trống!');

    var results = [];
    for (var i = 0; i < questions.length; i++) {
      try {
        var result = QuestionService.create(questions[i]);
        results.push(result);
      } catch (e) {
        results.push({ success: false, error: e.message, index: i });
      }
    }
    return { success: true, count: results.length, results: results };
  },

  update: function(id, data) {
    var sheet = getSheet(SHEET_NAMES.QUESTIONS);
    var rowIndex = _findRowIndex(sheet, 'id', id);
    if (rowIndex < 0) throw new Error('Không tìm thấy câu hỏi!');

    // Serialize JSON fields if present
    if (data.options) data.optionsJson = JSON.stringify(data.options);
    if (data.matchingPairs) data.matchingPairsJson = JSON.stringify(data.matchingPairs);
    data.updatedAt = new Date().toISOString();

    _updateRow(sheet, rowIndex, data);
    return { success: true };
  },

  remove: function(id) {
    var sheet = getSheet(SHEET_NAMES.QUESTIONS);
    var rowIndex = _findRowIndex(sheet, 'id', id);
    if (rowIndex < 0) throw new Error('Không tìm thấy câu hỏi!');

    var data = sheet.getDataRange().getValues();
    var headers = data[0];
    var imgColIndex = headers.indexOf('questionImage');
    var imgUrl = (imgColIndex !== -1) ? data[rowIndex - 1][imgColIndex] : null;

    if (imgUrl) {
      try {
        var match = imgUrl.match(/[-\w]{25,}/);
        if (match && match[0]) {
          var file = DriveApp.getFileById(match[0]);
          file.setTrashed(true);
        }
      } catch (e) {
        // Log errors internally but don't block row deletion
        Logger.log('Không thể xoá hình: ' + e.message);
      }
    }

    sheet.deleteRow(rowIndex);
    return { success: true };
  },

  uploadImage: function(id, filename, mimeType, base64) {
    if (!id || !base64) throw new Error('Thiếu thông tin upload!');

    var sheet = getSheet(SHEET_NAMES.QUESTIONS);
    var rowIndex = _findRowIndex(sheet, 'id', id);
    if (rowIndex < 0) throw new Error('Không tìm thấy câu hỏi để cập nhật hình ảnh!');

    var folderId = '1cF_E6dhmqqXTsKHgyeKPFTOeA5u1tumo';
    var folder;
    try {
      folder = DriveApp.getFolderById(folderId);
    } catch (e) {
      throw new Error('Không truy cập được thư mục Drive: ' + e.message);
    }

    // Determine extension
    var ext = filename.split('.').pop() || 'png';
    // Use question id for filename
    var newFilename = id + '.' + ext;

    var bytes = Utilities.base64Decode(base64);
    var blob = Utilities.newBlob(bytes, mimeType, newFilename);
    var file = folder.createFile(blob);

    // Make file accessible
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    // Use lh3.googleusercontent.com for direct image serving (no CORS, no download page)
    var fileId = file.getId();
    var url = 'https://lh3.googleusercontent.com/d/' + fileId;

    // Update the question's questionImage field
    _updateRow(sheet, rowIndex, { questionImage: url, updatedAt: new Date().toISOString() });

    return { success: true, url: url };
  },

  /**
   * Parse stored question row into frontend-compatible object
   */
  _parseQuestion: function(q) {
    var parsed = {
      id: q.id,
      subjectId: q.subjectId,
      examPeriodId: q.examPeriodId,
      teacherId: q.teacherId,
      type: q.type,
      questionText: q.questionText,
      questionImage: q.questionImage || null,
      explanation: q.explanation,
      hint: q.hint,
      difficulty: q.difficulty,
      status: q.status,
      validFrom: q.validFrom,
      validTo: q.validTo,
    };

    // Parse options JSON
    if (q.optionsJson) {
      try {
        parsed.options = JSON.parse(q.optionsJson);
      } catch (e) {
        parsed.options = [];
      }
    } else {
      parsed.options = [];
    }

    // Parse matching pairs JSON
    if (q.matchingPairsJson) {
      try {
        parsed.matchingPairs = JSON.parse(q.matchingPairsJson);
      } catch (e) {
        parsed.matchingPairs = [];
      }
    }

    // Fill blank: correctAnswer
    if (q.correctAnswer) {
      parsed.correctAnswer = q.correctAnswer;
    }

    return parsed;
  },

  /**
   * Return active question counts grouped by subjectId for a given examPeriodId.
   * Response: { "SUB01": 20, "SUB03": 5, ... }
   */
  getCountsByPeriod: function(examPeriodId) {
    var sheet = getSheet(SHEET_NAMES.QUESTIONS);
    var questions = _sheetToObjects(sheet);

    // Only count active questions
    questions = questions.filter(function(q) { return q.status === 'active'; });

    if (examPeriodId) {
      questions = questions.filter(function(q) { return q.examPeriodId === examPeriodId; });
    }

    var counts = {};
    for (var i = 0; i < questions.length; i++) {
      var sid = questions[i].subjectId;
      counts[sid] = (counts[sid] || 0) + 1;
    }
    return counts;
  },
};
