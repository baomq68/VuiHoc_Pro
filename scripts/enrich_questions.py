# ============================================================
# VuiHoc Pro — AI Question Enricher
# Đọc các file JSON đã extract, dùng Groq API (LLaMA) để:
# 1. Tìm đáp án đúng chính xác.
# 2. Sinh ra giải thích (explanation).
# 3. Sinh ra gợi ý (hint).
# ============================================================

import json
import os
import sys
import requests
import time
from config import get_gas_url

GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
# Dùng API key sếp cung cấp
GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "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")

GAS_URL = get_gas_url()

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTPUT_DIR = os.path.join(BASE_DIR, "Data", "Class_6", "Cuoi ky 2", "extracted")

def enrich_batch(batch, subject_name, max_retries=3):
    """Gửi một batch câu hỏi qua Groq AI để lấy giải thích và đáp án đúng."""
    
    system_prompt = """Bạn là một giáo viên chuyên môn xuất sắc. Nhiệm vụ của bạn là phân tích các câu hỏi trắc nghiệm, chọn đáp án ĐÚNG NHẤT, và cung cấp giải thích chi tiết cùng gợi ý.

ĐẦU VÀO: Một danh sách các câu hỏi.
ĐẦU RA: Trả về JSON array với thông tin được bổ sung.

QUY TẮC:
1. Xác định đáp án đúng trong các options.
2. Viết `explanation` (Giải thích ngắn gọn 1-2 câu tại sao đáp án đó đúng).
3. Viết `hint` (Gợi ý ngắn gọn để học sinh suy luận ra đáp án mà không lộ đáp án thẳng).
4. Xác định `difficulty`: "easy", "medium", hoặc "hard".

FORMAT ĐẦU RA YÊU CẦU:
{
  "results": [
    {
      "q_index": 0,
      "correct_option_index": 1, 
      "explanation": "Giải thích chi tiết...",
      "hint": "Gợi ý...",
      "difficulty": "medium"
    }
  ]
}
LƯU Ý: correct_option_index phải là SỐ NGUYÊN (0, 1, 2, 3) tương ứng với vị trí đáp án đúng.
CHỈ trả về JSON hợp lệ, không markdown."""

    user_content = f"Môn học: {subject_name}\n\nDanh sách câu hỏi:\n"
    for idx, q in enumerate(batch):
        user_content += f"--- Câu {idx} ---\n"
        user_content += f"Hỏi: {q['questionText']}\n"
        for o_idx, opt in enumerate(q['options']):
            user_content += f"[{o_idx}] {opt['text']}\n"
        user_content += "\n"

    for attempt in range(max_retries):
        try:
            response = requests.post(
                GROQ_API_URL,
                headers={
                    "Content-Type": "application/json",
                    "Authorization": f"Bearer {GROQ_API_KEY}",
                },
                json={
                    "model": "llama-3.3-70b-versatile",
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_content},
                    ],
                    "temperature": 0.1,
                    "max_tokens": 6000,
                    "response_format": {"type": "json_object"},
                },
                timeout=60,
            )

            if response.status_code == 429:
                wait_time = int(response.headers.get("retry-after", 5))
                print(f"    ⏳ Rate limit! Đợi {wait_time}s...")
                time.sleep(wait_time)
                continue

            if response.status_code != 200:
                print(f"    ❌ API Error {response.status_code}: {response.text[:200]}")
                time.sleep(3)
                continue

            content = response.json()["choices"][0]["message"]["content"]
            data = json.loads(content)
            
            # Trả về list kết quả
            results = data.get("results", [])
            if len(results) == len(batch):
                return results
            else:
                print(f"    ⚠️ Trả về không đủ số lượng ({len(results)}/{len(batch)}). Thử lại...")

        except Exception as e:
            print(f"    ❌ Lỗi (lần {attempt+1}): {e}")
            time.sleep(2)
            
    return None

def process_json_file(filename):
    filepath = os.path.join(OUTPUT_DIR, filename)
    if not os.path.exists(filepath):
        print(f"File not found: {filename}")
        return
        
    with open(filepath, "r", encoding="utf-8") as f:
        questions = json.load(f)

    if not questions:
        return
        
    subject_name = filename.split("_")[-1].replace(".json", "")
    print(f"\n{'='*60}")
    print(f"🧠 Đang xử lý AI Enrichment: {filename} ({len(questions)} câu)")
    print(f"{'='*60}")

    batch_size = 5 # Batch nhỏ để AI trả lời nhanh & chuẩn
    enriched_count = 0
    
    for i in range(0, len(questions), batch_size):
        batch = questions[i:i + batch_size]
        print(f"  → Đang xử lý câu {i+1} đến {min(i+batch_size, len(questions))}...")
        
        results = enrich_batch(batch, subject_name)
        if not results:
            print(f"    ⚠️ Bỏ qua batch này do liên tục lỗi API.")
            continue
            
        # Cập nhật kết quả vào câu hỏi nguyên bản
        for r in results:
            idx = r.get("q_index")
            if idx is None or idx < 0 or idx >= len(batch):
                continue
                
            q = batch[idx]
            q["explanation"] = r.get("explanation", "")
            q["hint"] = r.get("hint", "")
            q["difficulty"] = r.get("difficulty", "medium")
            
            # Đánh dấu đáp án đúng
            correct_idx = r.get("correct_option_index", 0)
            for o_idx, opt in enumerate(q["options"]):
                opt["isCorrect"] = (o_idx == correct_idx)
                
            enriched_count += 1
            
        time.sleep(1) # Rate limit cho Groq
        
    # Lưu lại file JSON sau khi Enrich
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(questions, f, ensure_ascii=False, indent=2)
        
    print(f"  ✅ Đã enrich {enriched_count}/{len(questions)} câu hỏi và lưu vào {filename}!")


def upload_to_gas(questions):
    """Upload câu hỏi lên Google Sheets (Lưu ý: sẽ tạo mới)."""
    payload = {
        "action": "bulkCreateQuestions",
        "questions": questions,
    }
    try:
        response = requests.post(
            GAS_URL,
            headers={"Content-Type": "text/plain"},
            data=json.dumps(payload, ensure_ascii=False),
            timeout=120,
            allow_redirects=True,
        )
        result = response.json()
        if "error" in result:
            print(f"    ❌ GAS Error: {result['error']}")
            return False
        return True
    except Exception as e:
        print(f"    ❌ Upload error: {e}")
        return False


def main():
    if len(sys.argv) < 2:
        print("Sử dụng: python enrich_questions.py <tên_file.json_hoặc_all> [--upload]")
        print("Ví dụ: python enrich_questions.py \"KTCK2_HDOT_Công nghệ 6.json\"")
        print("Hoặc: python enrich_questions.py all --upload")
        return
        
    filename = sys.argv[1]
    
    files_to_process = []
    if filename.lower() == "all":
        for f in os.listdir(OUTPUT_DIR):
            if f.endswith(".json") and "Công nghệ" not in f and "MultiTypes" not in f and "TIẾNG ANH" not in f:
                files_to_process.append(f)
    else:
        files_to_process.append(filename)
        
    for f in files_to_process:
        process_json_file(f)
        
        if "--upload" in sys.argv:
            print(f"\n☁️ Đang tải lên server file {f}...")
            filepath = os.path.join(OUTPUT_DIR, f)
            with open(filepath, "r", encoding="utf-8") as f_in:
                questions = json.load(f_in)
                
            batch_size = 15
            success_count = 0
            for i in range(0, len(questions), batch_size):
                batch = questions[i:i + batch_size]
                print(f"  Batch {i // batch_size + 1}: {len(batch)} câu...", end=" ")
                if upload_to_gas(batch):
                    print("✅")
                    success_count += len(batch)
                else:
                    print("❌")
                time.sleep(2)
            print(f"☁️ Tải lên hoàn tất {success_count}/{len(questions)} câu!")


if __name__ == "__main__":
    main()
