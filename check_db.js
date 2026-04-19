const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://epvjceaqapqvbfldwyml.supabase.co';
const SUPABASE_KEY = 'sb_publishable_DKjdTmvVH3JmY_y9ldNJiQ_C67kh_cv';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

async function testInsert() {
  const insertData = {
    studentId: 'S001',
    studentName: 'Mạc Bảo Anh',
    subjectId: 'SUB03',
    subjectName: 'Khoa học Tự nhiên',
    examPeriodId: 'EP04',
    classId: 'C6A1',
    date: '2026-04-20',
    startTime: new Date().toISOString(),
    endTime: new Date().toISOString(),
    durationSeconds: 100,
    totalQuestions: 10,
    correctCount: 8,
    wrongCount: 2,
    score: 8.0,
    percentage: 80
  };
  
  const { data, error } = await sb.from('results').insert([insertData]).select();
  console.log("Insert Data Result:", error || data);
}
testInsert();
