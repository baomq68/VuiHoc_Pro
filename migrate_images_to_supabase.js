const SUPABASE_URL = 'https://epvjceaqapqvbfldwyml.supabase.co';
const SUPABASE_SVC_KEY = 'sb_secret_7SBECuaQ-akjsgAZxjAogQ_hg6vTyTe';

function getDirectImageUrl(url) {
  if (!url) return '';
  const str = String(url);

  // Parse GDrive URL to proxy URL to enforce direct DL
  const fileMatch = str.match(/drive\.google\.com\/file\/d\/([-\w]{25,})/);
  if (fileMatch) return `https://lh3.googleusercontent.com/d/${fileMatch[1]}`;

  const openMatch = str.match(/drive\.google\.com\/open\?id=([-\w]{25,})/);
  if (openMatch) return `https://lh3.googleusercontent.com/d/${openMatch[1]}`;

  const ucMatch = str.match(/drive\.google\.com\/uc\?.*id=([-\w]{25,})/);
  if (ucMatch) return `https://lh3.googleusercontent.com/d/${ucMatch[1]}`;

  const genericMatch = str.match(/drive\.google\.com\/.*?([-\w]{25,})/);
  if (genericMatch) return `https://lh3.googleusercontent.com/d/${genericMatch[1]}`;

  return str;
}

async function fetchQuestions() {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/questions?select=id,questionImage`, {
    headers: {
      'apikey': SUPABASE_SVC_KEY,
      'Authorization': `Bearer ${SUPABASE_SVC_KEY}`
    }
  });
  return await res.json();
}

async function uploadImageToSupabase(id, arrayBuffer) {
  const pathName = `questions/migrated_${id}_${Date.now()}.jpg`;
  
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/vuihoc-assets/${pathName}`, {
    method: 'POST',
    headers: {
      'apikey': SUPABASE_SVC_KEY,
      'Authorization': `Bearer ${SUPABASE_SVC_KEY}`,
      'Content-Type': 'image/jpeg'
    },
    body: arrayBuffer
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }

  return `${SUPABASE_URL}/storage/v1/object/public/vuihoc-assets/${pathName}`;
}

async function updateQuestionImage(id, newUrl) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/questions?id=eq.${id}`, {
    method: 'PATCH',
    headers: {
      'apikey': SUPABASE_SVC_KEY,
      'Authorization': `Bearer ${SUPABASE_SVC_KEY}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal'
    },
    body: JSON.stringify({ questionImage: newUrl })
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }
}

async function run() {
  console.log('🚀 Đang quét dữ liệu câu hỏi trong Database...');
  const questions = await fetchQuestions();
  
  const driveQuestions = questions.filter(q => q.questionImage && q.questionImage.includes('drive.google.com'));
  console.log(`🔎 Tìm thấy ${driveQuestions.length} câu hỏi đang xài link Google Drive.`);

  if (driveQuestions.length === 0) {
    console.log('🎉 Không có ảnh nào cần đồng bộ!');
    return;
  }

  let successCount = 0;
  for (const q of driveQuestions) {
    try {
      // 1. Convert to proper DL link
      const directUrl = getDirectImageUrl(q.questionImage);
      
      // 2. Tải Binary từ Google Drive (Proxy)
      const imgRes = await fetch(directUrl);
      if (!imgRes.ok) throw new Error(`Google Drive trả lỗi: ${imgRes.status} ${imgRes.statusText}`);
      const arrayBuffer = await imgRes.arrayBuffer();

      // Convert cho Fetch chạy an toàn trên Node
      const buffer = Buffer.from(arrayBuffer);

      // 3. Đẩy lên Supabase Storage với tên mới
      const newUrl = await uploadImageToSupabase(q.id, buffer);
      
      // 4. Update Database đè link mới vào
      await updateQuestionImage(q.id, newUrl);
      
      console.log(`✅ [${q.id}] Đã đồng bộ thành công sang Supabase Storage.`);
      successCount++;
    } catch (err) {
      console.error(`❌ [${q.id}] Thất bại: ${err.message}`);
    }
  }
  
  console.log(`\n🎉 HOÀN TẤT ĐỒNG BỘ ẢNH! (Thành công ${successCount}/${driveQuestions.length} ảnh)`);
}

run();
