# ============================================================
# VuiHoc Pro — English AI Question Extractor (Groq - LLaMA)
# Extracts Multiple Choice, Fill in the Blank, and Matching
# specifically configured for English exam PDFs.
# ============================================================

import json
import os
import sys
import requests
import time

GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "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")
GAS_URL = get_gas_url()

import fitz
from config import get_gas_url

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "Data", "Class_6", "Cuoi ky 2", "HDOT")
OUTPUT_DIR = os.path.join(BASE_DIR, "Data", "Class_6", "Cuoi ky 2", "extracted")
EXAM_PERIOD_ID = "EP04"
TEACHER_ID = "T001"
SUBJECT_ID = "SUB02"

def chunk_text(text, max_chars=8000):
    if len(text) <= max_chars:
        return [text]
    chunks = []
    lines = text.split("\n")
    current_chunk = ""
    for line in lines:
        if len(current_chunk) + len(line) + 1 > max_chars:
            if current_chunk:
                chunks.append(current_chunk)
            current_chunk = line
        else:
            current_chunk += "\n" + line if current_chunk else line
    if current_chunk:
        chunks.append(current_chunk)
    return chunks

def extract_text_from_pdf(pdf_path):
    doc = fitz.open(pdf_path)
    text = ""
    for page in doc:
        text += page.get_text()
    doc.close()
    return text

def call_groq_english(text, max_retries=3):
    system_prompt = """You are an English teacher generating a question bank from a 6th-grade English exam study guide.
TASK: Extract or create THREE types of questions based on the provided text.

TYPES OF QUESTIONS:
1. "multiple_choice": Standard A,B,C,D questions.
2. "fill_blank": Sentences with a blank (e.g., "She ___ a doctor."). Must provide exactly 4 options to choose from, and specify the `correctAnswer`.
3. "matching": Matching exercises (e.g., vocabulary to definition, or word to word).

RULES:
1. Identify existing multiple choice questions and extract them.
2. Formulate "fill_blank" questions from grammar or vocabulary sections.
3. Formulate "matching" questions from vocabulary lists or reading comprehensions (max 5 pairs per question).
4. Provide an `explanation` (in Vietnamese) and `hint` (in Vietnamese) for EACH question.
5. Difficulty: easy/medium/hard.

JSON OUTPUT FORMAT:
{
  "questions": [
    {
      "type": "multiple_choice",
      "questionText": "Question text...",
      "optionsJson": [
        {"text": "A. word", "isCorrect": true},
        {"text": "B. another", "isCorrect": false},
        {"text": "C. thing", "isCorrect": false},
        {"text": "D. here", "isCorrect": false}
      ],
      "explanation": "Giải thích tiếng Việt...",
      "hint": "Gợi ý tiếng Việt...",
      "difficulty": "easy"
    },
    {
      "type": "fill_blank",
      "questionText": "He goes to school ___ bus.",
      "correctAnswer": "by",
      "optionsJson": [
        {"text": "in"}, {"text": "on"}, {"text": "by"}, {"text": "with"}
      ],
      "explanation": "Giải thích...",
      "hint": "Gợi ý...",
      "difficulty": "medium"
    },
    {
      "type": "matching",
      "questionText": "Nối từ tiếng Anh với nghĩa tiếng Việt tương ứng:",
      "matchingPairsJson": [
        {"left": "Environment", "right": "Môi trường"},
        {"left": "Pollution", "right": "Sự ô nhiễm"}
      ],
      "explanation": "Giải thích...",
      "hint": "Gợi ý...",
      "difficulty": "medium"
    }
  ]
}

Return ONLY valid JSON. No markdown. No additional text."""

    user_prompt = f"Extract and generate questions from this English study guide text:\n\n{text}"

    for attempt in range(max_retries):
        try:
            response = requests.post(
                GROQ_API_URL,
                headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
                json={
                    "model": "llama-3.3-70b-versatile",
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                    "temperature": 0.2,
                    "response_format": {"type": "json_object"},
                },
                timeout=120,
            )

            if response.status_code == 429:
                wait = int(response.headers.get("retry-after", 10))
                print(f"  ⏳ Rate limited, waiting {wait}s...")
                time.sleep(wait)
                continue

            if response.status_code != 200:
                print(f"  API Error {response.status_code}: {response.text[:200]}")
                time.sleep(5)
                continue

            content = response.json()["choices"][0]["message"]["content"]
            data = json.loads(content)
            q_list = data.get("questions", [])
            for q in q_list:
                # Format options strings if needed
                if q["type"] == "multiple_choice":
                    if "options" in q and "optionsJson" not in q:
                        q["optionsJson"] = q["options"]
                        del q["options"]
                elif q["type"] == "fill_blank":
                    if "options" in q and "optionsJson" not in q:
                        q["optionsJson"] = q["options"]
                        del q["options"]
                elif q["type"] == "matching":
                    if "matchingPairs" in q and "matchingPairsJson" not in q:
                        q["matchingPairsJson"] = q["matchingPairs"]
                        del q["matchingPairs"]

                # Base fields
                q["subjectId"] = SUBJECT_ID
                q["examPeriodId"] = EXAM_PERIOD_ID
                q["teacherId"] = TEACHER_ID
                q["status"] = "active"
                
                # Convert list to string for GAS to store
                if "optionsJson" in q and isinstance(q["optionsJson"], list):
                    q["optionsJson"] = json.dumps(q["optionsJson"], ensure_ascii=False)
                if "matchingPairsJson" in q and isinstance(q["matchingPairsJson"], list):
                    q["matchingPairsJson"] = json.dumps(q["matchingPairsJson"], ensure_ascii=False)
                    
            return q_list

        except Exception as e:
            print(f"  Error (attempt {attempt + 1}): {e}")
            time.sleep(5)
    return []

def upload_to_gas(questions):
    if not questions: return
    try:
        response = requests.post(
            GAS_URL,
            headers={"Content-Type": "text/plain"},
            data=json.dumps({"action": "bulkCreateQuestions", "questions": questions}, ensure_ascii=False),
            timeout=120
        )
        res = response.json()
        if "error" in res:
            print(f"  ❌ GAS Error: {res['error']}")
        else:
            print(f"  ✅ Uploaded {len(questions)} English questions.")
    except Exception as e:
        print(f"  ❌ Upload error: {e}")

def main():
    print("🎮 VuiHoc Pro — English AI Extractor (3 Types)")
    print("=" * 60)
    pdf_path = os.path.join(DATA_DIR, "CK2_HDOT_TIẾNG ANH 6.pdf")
    
    text = extract_text_from_pdf(pdf_path)
    chunks = chunk_text(text, max_chars=4000) # smaller chunks to get rich types
    
    # We will process 3 chunks first to test, or all if we have time. Let's process 3 chunks
    all_questions = []
    
    print(f"📝 Dữ liệu chia thành {len(chunks)} chunks.")
    # For demonstration, limit to 4 chunks to avoid huge wait times
    limit = min(5, len(chunks))
    
    for i in range(limit):
        print(f"🤖 Processing chunk {i+1}/{limit} ({len(chunks[i])} chars)...")
        qs = call_groq_english(chunks[i])
        print(f"   → Extracted {len(qs)} questions")
        all_questions.extend(qs)
        time.sleep(3)
        
    out_file = os.path.join(OUTPUT_DIR, "CK2_HDOT_TIẾNG ANH_MultiTypes.json")
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(all_questions, f, ensure_ascii=False, indent=2)
        
    print(f"\n📊 Total extracted: {len(all_questions)} mixed-type English questions.")
    
    if "--upload" in sys.argv:
        print("☁️ Uploading to Firebase...")
        upload_to_gas(all_questions)

if __name__ == "__main__":
    main()
