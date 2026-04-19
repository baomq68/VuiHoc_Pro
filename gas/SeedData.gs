// ============================================================
// VuiHoc Pro — Seed Data Script (SeedData.gs)
// Run this ONCE to populate initial data into Google Sheets
// ============================================================

function seedDatabase() {
  // 1. Initialize all sheets with headers
  initDatabase();

  // 2. Seed Subjects
  var subjectsSheet = getSheet(SHEET_NAMES.SUBJECTS);
  if (_sheetToObjects(subjectsSheet).length === 0) {
    var subjects = [
      { id: 'SUB01', name: 'Toán', gradeLevel: 6, icon: '🔢', color: 'hsl(250, 84%, 54%)', status: 'active', createdAt: new Date().toISOString() },
      { id: 'SUB02', name: 'Tiếng Anh', gradeLevel: 6, icon: '🌍', color: 'hsl(340, 82%, 59%)', status: 'active', createdAt: new Date().toISOString() },
      { id: 'SUB03', name: 'Khoa học Tự nhiên', gradeLevel: 6, icon: '🔬', color: 'hsl(162, 73%, 46%)', status: 'active', createdAt: new Date().toISOString() },
      { id: 'SUB04', name: 'Lịch sử và Địa lí', gradeLevel: 6, icon: '🗺️', color: 'hsl(25, 95%, 60%)', status: 'active', createdAt: new Date().toISOString() },
      { id: 'SUB05', name: 'Ngữ văn', gradeLevel: 6, icon: '📖', color: 'hsl(280, 60%, 55%)', status: 'active', createdAt: new Date().toISOString() },
      { id: 'SUB06', name: 'GDCD', gradeLevel: 6, icon: '⚖️', color: 'hsl(45, 93%, 55%)', status: 'active', createdAt: new Date().toISOString() },
      { id: 'SUB07', name: 'Công nghệ', gradeLevel: 6, icon: '⚙️', color: 'hsl(200, 70%, 50%)', status: 'active', createdAt: new Date().toISOString() },
    ];
    subjects.forEach(function(s) { _appendRow(subjectsSheet, s); });
    Logger.log('Seeded ' + subjects.length + ' subjects');
  }

  // 3. Seed Exam Periods
  var periodsSheet = getSheet(SHEET_NAMES.EXAM_PERIODS);
  if (_sheetToObjects(periodsSheet).length === 0) {
    var periods = [
      { id: 'EP01', name: 'Giữa kỳ 1', gradeLevel: 6, status: 'active', createdAt: new Date().toISOString() },
      { id: 'EP02', name: 'Cuối kỳ 1', gradeLevel: 6, status: 'active', createdAt: new Date().toISOString() },
      { id: 'EP03', name: 'Giữa kỳ 2', gradeLevel: 6, status: 'active', createdAt: new Date().toISOString() },
      { id: 'EP04', name: 'Cuối kỳ 2', gradeLevel: 6, status: 'active', createdAt: new Date().toISOString() },
      { id: 'EP05', name: 'Đánh giá năng lực', gradeLevel: 6, status: 'active', createdAt: new Date().toISOString() },
    ];
    periods.forEach(function(p) { _appendRow(periodsSheet, p); });
    Logger.log('Seeded ' + periods.length + ' exam periods');
  }

  // 4. Seed Classes
  var classesSheet = getSheet(SHEET_NAMES.CLASSES);
  if (_sheetToObjects(classesSheet).length === 0) {
    var classes = [
      { id: 'C6A1', name: 'Lớp 6A1', gradeLevel: 6, teacherId: 'T001', status: 'active', createdAt: new Date().toISOString() },
      { id: 'C6A2', name: 'Lớp 6A2', gradeLevel: 6, teacherId: 'T002', status: 'active', createdAt: new Date().toISOString() },
    ];
    classes.forEach(function(c) { _appendRow(classesSheet, c); });
    Logger.log('Seeded ' + classes.length + ' classes');
  }

  // 5. Seed Users (Teacher + Students)
  var usersSheet = getSheet(SHEET_NAMES.USERS);
  if (_sheetToObjects(usersSheet).length === 0) {
    var users = [
      { id: 'T001', code: 'Gv2025', name: 'Cô Nguyễn Thị Lan', email: '', role: 'teacher', classId: 'C6A1', teacherId: '', status: 'active', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      { id: 'T002', code: 'Gv2026', name: 'Thầy Trần Văn Minh', email: '', role: 'teacher', classId: 'C6A2', teacherId: '', status: 'active', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      { id: 'S001', code: 'Hs2025', name: 'Nguyễn Minh Bảo', email: '', role: 'student', classId: 'C6A1', teacherId: 'T001', status: 'active', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      { id: 'S002', code: 'Hs2026', name: 'Trần Thị Mai', email: '', role: 'student', classId: 'C6A1', teacherId: 'T001', status: 'active', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      { id: 'S003', code: 'Hs2027', name: 'Lê Văn An', email: '', role: 'student', classId: 'C6A1', teacherId: 'T001', status: 'active', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    ];
    users.forEach(function(u) { _appendRow(usersSheet, u); });
    Logger.log('Seeded ' + users.length + ' users');
  }

  // 6. Seed Sample Questions (Math)
  var questionsSheet = getSheet(SHEET_NAMES.QUESTIONS);
  if (_sheetToObjects(questionsSheet).length === 0) {
    var questions = [
      {
        id: 'Q001', subjectId: 'SUB01', examPeriodId: 'EP04', teacherId: 'T001',
        type: 'multiple_choice',
        questionText: 'Kết quả của phép tính (-3) × (-5) là bao nhiêu?',
        questionImage: '',
        optionsJson: JSON.stringify([
          { text: '15', isCorrect: true },
          { text: '-15', isCorrect: false },
          { text: '8', isCorrect: false },
          { text: '-8', isCorrect: false },
        ]),
        correctAnswer: '', matchingPairsJson: '',
        explanation: 'Khi nhân hai số nguyên âm, kết quả là số dương. (-3) × (-5) = 15',
        hint: 'Nhớ quy tắc: Âm nhân Âm bằng Dương',
        difficulty: 'easy', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      },
      {
        id: 'Q002', subjectId: 'SUB01', examPeriodId: 'EP04', teacherId: 'T001',
        type: 'multiple_choice',
        questionText: 'Phân số nào sau đây bằng 3/4?',
        questionImage: '',
        optionsJson: JSON.stringify([
          { text: '6/8', isCorrect: true },
          { text: '4/3', isCorrect: false },
          { text: '9/16', isCorrect: false },
          { text: '5/7', isCorrect: false },
        ]),
        correctAnswer: '', matchingPairsJson: '',
        explanation: '3/4 = (3×2)/(4×2) = 6/8. Tích chéo bằng nhau: 3×8 = 4×6 = 24',
        hint: 'Nhân cả tử và mẫu với cùng một số',
        difficulty: 'easy', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      },
      {
        id: 'Q003', subjectId: 'SUB01', examPeriodId: 'EP04', teacherId: 'T001',
        type: 'multiple_choice',
        questionText: 'Diện tích hình tròn có bán kính r = 7 cm là bao nhiêu? (lấy π ≈ 22/7)',
        questionImage: '',
        optionsJson: JSON.stringify([
          { text: '154 cm²', isCorrect: true },
          { text: '44 cm²', isCorrect: false },
          { text: '49 cm²', isCorrect: false },
          { text: '308 cm²', isCorrect: false },
        ]),
        correctAnswer: '', matchingPairsJson: '',
        explanation: 'S = π × r² = 22/7 × 7² = 22/7 × 49 = 22 × 7 = 154 cm²',
        hint: 'Công thức diện tích hình tròn: S = π × r²',
        difficulty: 'medium', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      },
      {
        id: 'Q004', subjectId: 'SUB02', examPeriodId: 'EP04', teacherId: 'T001',
        type: 'multiple_choice',
        questionText: 'Choose the correct answer: She _____ to school every day.',
        questionImage: '',
        optionsJson: JSON.stringify([
          { text: 'goes', isCorrect: true },
          { text: 'go', isCorrect: false },
          { text: 'going', isCorrect: false },
          { text: 'gone', isCorrect: false },
        ]),
        correctAnswer: '', matchingPairsJson: '',
        explanation: 'With "She" (third person singular), we use "goes" in simple present tense.',
        hint: 'Subject-verb agreement in present simple.',
        difficulty: 'easy', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      },
      {
        id: 'Q005', subjectId: 'SUB03', examPeriodId: 'EP04', teacherId: 'T001',
        type: 'multiple_choice',
        questionText: 'Tế bào thực vật khác tế bào động vật ở điểm nào?',
        questionImage: '',
        optionsJson: JSON.stringify([
          { text: 'Có thành tế bào và lục lạp', isCorrect: true },
          { text: 'Có nhân tế bào', isCorrect: false },
          { text: 'Có màng tế bào', isCorrect: false },
          { text: 'Có tế bào chất', isCorrect: false },
        ]),
        correctAnswer: '', matchingPairsJson: '',
        explanation: 'Tế bào thực vật có thành tế bào (xenlulozo), lục lạp (diệp lục) và không bào lớn.',
        hint: 'Nghĩ về thành phần giúp cây quang hợp.',
        difficulty: 'medium', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      },
      {
        id: 'Q006', subjectId: 'SUB04', examPeriodId: 'EP04', teacherId: 'T001',
        type: 'multiple_choice',
        questionText: 'Nhà nước Âu Lạc do ai thành lập?',
        questionImage: '',
        optionsJson: JSON.stringify([
          { text: 'Thục Phán (An Dương Vương)', isCorrect: true },
          { text: 'Hùng Vương', isCorrect: false },
          { text: 'Triệu Đà', isCorrect: false },
          { text: 'Lý Bí', isCorrect: false },
        ]),
        correctAnswer: '', matchingPairsJson: '',
        explanation: 'Năm 208 TCN, Thục Phán lập nhà nước Âu Lạc, tự xưng An Dương Vương, đóng đô ở Cổ Loa.',
        hint: 'Nhà nước tiếp theo sau Văn Lang.',
        difficulty: 'medium', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      },
      {
        id: 'Q007', subjectId: 'SUB06', examPeriodId: 'EP04', teacherId: 'T001',
        type: 'multiple_choice',
        questionText: 'Tự lập là gì?',
        questionImage: '',
        optionsJson: JSON.stringify([
          { text: 'Tự mình lo liệu, tạo dựng cuộc sống mà không dựa dẫm vào người khác', isCorrect: true },
          { text: 'Không bao giờ nhờ ai giúp đỡ', isCorrect: false },
          { text: 'Sống xa gia đình và bạn bè', isCorrect: false },
          { text: 'Chỉ làm những việc mình thích', isCorrect: false },
        ]),
        correctAnswer: '', matchingPairsJson: '',
        explanation: 'Tự lập là tự mình lo liệu, tạo dựng cuộc sống. Tự lập khác với cô lập.',
        hint: 'Tự lập nghĩa là tự mình lo được cho bản thân.',
        difficulty: 'easy', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      },
      {
        id: 'Q008', subjectId: 'SUB02', examPeriodId: 'EP04', teacherId: 'T001',
        type: 'fill_blank',
        questionText: 'Complete: My mother is a _____. She works at a hospital.',
        questionImage: '',
        optionsJson: JSON.stringify([
          { text: 'doctor' },
          { text: 'teacher' },
          { text: 'student' },
          { text: 'nurse' },
        ]),
        correctAnswer: 'doctor', matchingPairsJson: '',
        explanation: 'A doctor is a person who works at a hospital to treat patients.',
        hint: 'Think about who works at a hospital.',
        difficulty: 'easy', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      },
      {
        id: 'Q009', subjectId: 'SUB03', examPeriodId: 'EP04', teacherId: 'T001',
        type: 'multiple_choice',
        questionText: 'Vật chất được cấu tạo từ các hạt rất nhỏ gọi là gì?',
        questionImage: '',
        optionsJson: JSON.stringify([
          { text: 'Nguyên tử và phân tử', isCorrect: true },
          { text: 'Tế bào', isCorrect: false },
          { text: 'Vi khuẩn', isCorrect: false },
          { text: 'Hạt nhân', isCorrect: false },
        ]),
        correctAnswer: '', matchingPairsJson: '',
        explanation: 'Mọi vật chất đều được cấu tạo từ các nguyên tử liên kết thành phân tử.',
        hint: 'Kiến thức cơ bản về cấu tạo vật chất.',
        difficulty: 'easy', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      },
      {
        id: 'Q010', subjectId: 'SUB02', examPeriodId: 'EP04', teacherId: 'T001',
        type: 'matching',
        questionText: 'Match the English words with their Vietnamese meanings:',
        questionImage: '',
        optionsJson: '',
        correctAnswer: '',
        matchingPairsJson: JSON.stringify([
          { left: 'Apple', right: 'Quả táo' },
          { left: 'Banana', right: 'Quả chuối' },
          { left: 'Orange', right: 'Quả cam' },
          { left: 'Grape', right: 'Quả nho' },
        ]),
        explanation: 'Apple = Quả táo, Banana = Quả chuối, Orange = Quả cam, Grape = Quả nho',
        hint: 'Recall the fruits from Unit 5.',
        difficulty: 'easy', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      },
    ];

    questions.forEach(function(q) { _appendRow(questionsSheet, q); });
    Logger.log('Seeded ' + questions.length + ' questions');
  }

  // 7. Seed Quiz Settings
  var settingsSheet = getSheet(SHEET_NAMES.QUIZ_SETTINGS);
  if (_sheetToObjects(settingsSheet).length === 0) {
    var qsettings = [
      { id: 'QS01', teacherId: 'T001', subjectId: 'SUB01', examPeriodId: 'EP04', classId: 'C6A1', minQuestions: 3, createdAt: new Date().toISOString() },
      { id: 'QS02', teacherId: 'T001', subjectId: 'SUB02', examPeriodId: 'EP04', classId: 'C6A1', minQuestions: 3, createdAt: new Date().toISOString() },
      { id: 'QS03', teacherId: 'T001', subjectId: 'SUB03', examPeriodId: 'EP04', classId: 'C6A1', minQuestions: 2, createdAt: new Date().toISOString() },
    ];
    qsettings.forEach(function(s) { _appendRow(settingsSheet, s); });
    Logger.log('Seeded ' + qsettings.length + ' quiz settings');
  }

  Logger.log('=== Database seeding complete! ===');
  return { success: true, message: 'Database seeded successfully!' };
}
