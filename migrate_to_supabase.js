const GAS_URL = 'https://script.google.com/macros/s/AKfycbzxgu_5X9o2TwWCkqfybbvk_0LmAw9ITNKzLPmgCfdQReUPvbzkR5uLJ3zQ5DcLE_PD/exec';
const SUPABASE_URL = 'https://epvjceaqapqvbfldwyml.supabase.co';
const SUPABASE_SVC_KEY = 'sb_secret_7SBECuaQ-akjsgAZxjAogQ_hg6vTyTe';

async function fetchGAS(action) {
  console.log(`Fetching ${action} from GAS...`);
  const res = await fetch(`${GAS_URL}?action=${action}`);
  const json = await res.json();
  return json.data || json;
}

// Hàm chuẩn hóa Keys: Supabase yêu cầu mọi object trong bulk insert phải có CÙNG số lượng và tên các khoá (Keys).
function normalizeKeys(rows) {
  if (rows.length === 0) return rows;
  const allKeys = new Set();
  rows.forEach(r => Object.keys(r).forEach(k => allKeys.add(k)));
  const normalized = rows.map(r => {
    const newRow = {};
    allKeys.forEach(k => {
      newRow[k] = r[k] !== undefined ? r[k] : null; // Điền null nếu bị thiếu trường
    });
    return newRow;
  });
  
  // Deduplicate by ID to prevent "cannot affect row a second time" error
  const seen = new Set();
  return normalized.filter(item => {
     if (!item.id) return true;
     if(seen.has(item.id)) return false;
     seen.add(item.id);
     return true;
  });
}

function cleanData(table, rows) {
  let cleanedRows = rows.map(row => {
     let c = { ...row };
     
     // Sạch FK rỗng
     if (c.teacherId === "") c.teacherId = null;
     if (c.classId === "") c.classId = null;
     if (c.subjectId === "") c.subjectId = null;
     if (c.examPeriodId === "") c.examPeriodId = null;
     if (c.studentId === "") c.studentId = null;
     
     if (table === 'questions') {
        if (!c.questionImage || c.questionImage === "") c.questionImage = null;
        if (!c.hint || c.hint === "") c.hint = null;
        if (!c.explanation || c.explanation === "") c.explanation = null;
        if (!c.correctAnswer || c.correctAnswer === "") c.correctAnswer = null;
        
        if (typeof c.optionsJson === 'string' && c.optionsJson.trim() !== '') {
           try { c.optionsJson = JSON.parse(c.optionsJson); } catch(e){}
        } else if (!c.optionsJson || c.optionsJson === "") {
           c.optionsJson = null;
        }
        
        if (typeof c.matchingPairsJson === 'string' && c.matchingPairsJson.trim() !== '') {
           try { c.matchingPairsJson = JSON.parse(c.matchingPairsJson); } catch(e){}
        } else if (!c.matchingPairsJson || c.matchingPairsJson === "") {
           c.matchingPairsJson = null;
        }

        // Đảm bảo mọi question đều có đủ 3 loại đáp án để match object key
        if(c.optionsJson === undefined) c.optionsJson = null;
        if(c.correctAnswer === undefined) c.correctAnswer = null;
        if(c.matchingPairsJson === undefined) c.matchingPairsJson = null;
     }

     
     if (table === 'users') {
        delete c.updatedAt;
     }

     if (table === 'questions') {
        if (c.options && !c.optionsJson) c.optionsJson = Array.isArray(c.options) ? c.options : null;
        if (c.matchingPairs && !c.matchingPairsJson) c.matchingPairsJson = Array.isArray(c.matchingPairs) ? c.matchingPairs : null;
        delete c.options;
        delete c.matchingPairs;
        delete c.updatedAt;
        delete c.validFrom;
        delete c.validTo;
     }

     if (table === 'results') {
        // Loại bỏ startTime và endTime vì bảng SQL chưa được tạo 2 cột này
        delete c.startTime;
        delete c.endTime;
        delete c.updatedAt;
        if (c.durationSeconds != null) c.durationSeconds = Math.round(Number(c.durationSeconds) || 0);
        if (c.totalQuestions != null) c.totalQuestions = Math.round(Number(c.totalQuestions) || 0);
        if (c.correctCount != null) c.correctCount = Math.round(Number(c.correctCount) || 0);
        if (c.wrongCount != null) c.wrongCount = Math.round(Number(c.wrongCount) || 0);
     }

     return c;
  });

  return normalizeKeys(cleanedRows);
}

async function insertSupabase(table, rows) {
  if (!rows || rows.length === 0) return;
  const cleanedRows = cleanData(table, rows);

  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?on_conflict=id`, {
    method: 'POST',
    headers: {
      'apikey': SUPABASE_SVC_KEY,
      'Authorization': `Bearer ${SUPABASE_SVC_KEY}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal, resolution=merge-duplicates' // Handle duplicates
    },
    body: JSON.stringify(cleanedRows)
  });

  if (!res.ok) {
    const errorText = await res.text();
    console.error(`❌ Failed to insert into ${table}: ${res.status} ${res.statusText}`, errorText);
  } else {
    console.log(`✅ Successfully migrated ${cleanedRows.length} rows to ${table}`);
  }
}

async function run() {
  console.log('🚀 Chạy Script Migration v2 (Fix constraints & keys)...');
  
  // 1. Lấy hết dữ liệu từ GAS
  const [classes, users, subjects, examPeriods, questions, quizSettings, results] = await Promise.all([
    fetchGAS('getClasses'), fetchGAS('getUsers'), fetchGAS('getSubjects'),
    fetchGAS('getExamPeriods'), fetchGAS('getQuestions'), fetchGAS('getQuizSettings'),
    fetchGAS('getClassResults')
  ]);

  // 2. Chèn độc lập
  await insertSupabase('classes', classes);
  await insertSupabase('subjects', subjects);
  await insertSupabase('exam_periods', examPeriods);

  // 3. Xử lý logic Users (Insert teacher trước để sinh FK, sau đó insert học sinh)
  const teachers = users.filter(u => u.role === 'teacher');
  const students = users.filter(u => u.role === 'student');
  await insertSupabase('users', teachers);
  await insertSupabase('users', students); // Phải chèn xong Teacher rồi mới có thầy để Student trỏ FK vào

  // 4. Chèn nốt các bảng phụ thuộc
  await insertSupabase('quiz_settings', quizSettings);
  await insertSupabase('questions', questions);
  await insertSupabase('results', results);
  
  console.log('🎉 MIGRATION HOÀN TẤT!');
}

run();
