const SUPABASE_URL = 'https://epvjceaqapqvbfldwyml.supabase.co';
const SUPABASE_SVC_KEY = 'sb_secret_7SBECuaQ-akjsgAZxjAogQ_hg6vTyTe';

async function run() {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/questions?select=*`, {
    headers: {
      'apikey': SUPABASE_SVC_KEY,
      'Authorization': `Bearer ${SUPABASE_SVC_KEY}`
    }
  });
  const questions = await res.json();
  
  const errors = [];
  
  questions.forEach(q => {
    let hasError = false;
    let reason = [];
    
    if (q.type === 'multiple_choice') {
      const opts = q.optionsJson;
      if (!opts || !Array.isArray(opts) || opts.length === 0) {
        hasError = true;
        reason.push('Thiếu optionsJson hoặc không phải mảng (Lỗi parse JSON)');
      } else {
        const correctOptions = opts.filter(o => o.isCorrect === true || String(o.isCorrect).toLowerCase() === "true");
        if (correctOptions.length === 0) {
           hasError = true;
           reason.push('Không có đáp án nào đánh dấu isCorrect = true');
        }
      }
    } else if (q.type === 'true_false') {
      const opts = q.optionsJson;
      if (!opts || !Array.isArray(opts) || opts.length === 0) {
        hasError = true;
        reason.push('Thiếu optionsJson cho cấu trúc True/False');
      } else {
        const nullOptions = opts.filter(o => o.isCorrect === null || o.isCorrect === undefined);
        if (nullOptions.length > 0) {
           hasError = true;
           reason.push(`Có ${nullOptions.length} mệnh đề chưa chọn Đúng hoặc Sai (isCorrect bị null)`);
        }
      }
    } else if (q.type === 'fill_blank') {
      if (!q.correctAnswer || q.correctAnswer.trim() === '') {
        hasError = true;
        reason.push('Thiếu correctAnswer cho câu hỏi điền từ');
      }
    } else if (q.type === 'matching') {
      if (!q.matchingPairsJson || !Array.isArray(q.matchingPairsJson) || q.matchingPairsJson.length < 2) {
        hasError = true;
        reason.push('Thiếu matchingPairsJson hoặc có ít hơn 2 cặp ghép nối');
      }
    } else {
      hasError = true;
      reason.push(`Loại câu hỏi không hợp lệ: ${q.type}`);
    }
    
    if (hasError) {
      errors.push({
        id: q.id,
        type: q.type,
        text: q.questionText,
        reason: reason.join(', ')
      });
    }
  });

  if (errors.length === 0) {
    console.log("✅ Tuyệt vời! Không phát hiện câu hỏi nào bị lỗi cấu trúc dữ liệu.");
  } else {
    console.log(`🚨 Phát hiện ${errors.length} câu hỏi bị lỗi cấu trúc JSON đáp án:\n`);
    errors.forEach((err, idx) => {
      console.log(`[Lỗi thứ ${idx + 1}] -------------`);
      console.log(`- Loại: ${err.type}`);
      console.log(`- Lỗi: ${err.reason}`);
      console.log(`- ND: ${err.text}`);
      console.log(`- ID: ${err.id}`);
      console.log(''); // newline
    });
  }
}

run();
