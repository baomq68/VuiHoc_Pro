# ============================================================
# VuiHoc Pro — AI Question Extractor (Groq API — LLaMA)
# Reads PDF study guides and generates structured questions
# for bulk import into Google Sheets
# ============================================================

import fitz  # PyMuPDF
import requests
import json
import os
import sys
import time
from config import get_gas_url

# ── Configuration ──
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")

# Google Apps Script Web App URL
GAS_URL = get_gas_url()

# PDF to Subject mapping
PDF_SUBJECT_MAP = {
    "HDOT Toán 6- KTCK2 (1).pdf": {"subjectId": "SUB01", "name": "Toán"},
    "CK2_HDOT_TIẾNG ANH 6.pdf": {"subjectId": "SUB02", "name": "Tiếng Anh"},
    "CK2_HDOT_SOLUTIONS PRE INTERMEDIATE.pdf": {"subjectId": "SUB02", "name": "Tiếng Anh (Đáp án)", "skip": True},
    "Hướng dẫn ôn tập CKII_KHTN 6_ NH 25-26.pdf": {"subjectId": "SUB03", "name": "KHTN"},
    "KTCK2_HDOT_LICH SU VA DIA LI 6.pdf": {"subjectId": "SUB04", "name": "Lịch sử và Địa lí"},
    "KTCK2_HDOT_Ngữ văn 6.pdf": {"subjectId": "SUB05", "name": "Ngữ văn"},
    "KTCK2_HDOT_GDCD 6.pdf": {"subjectId": "SUB06", "name": "GDCD"},
    "KTCK2_HDOT_Công nghệ 6.pdf": {"subjectId": "SUB07", "name": "Công nghệ"},
    "KTCK2_HDOT_NDGDCĐP6.pdf": {"subjectId": "SUB06", "name": "GDCĐP (bổ sung GDCD)"},
}

EXAM_PERIOD_ID = "EP04"  # Cuối kỳ 2
TEACHER_ID = "T001"  # Default teacher

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "Data", "Class_6", "Cuoi ky 2", "HDOT")
OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "Data", "Class_6", "Cuoi ky 2", "extracted")


def extract_text_from_pdf(pdf_path):
    """Extract all text from PDF using PyMuPDF."""
    doc = fitz.open(pdf_path)
    text = ""
    for page in doc:
        text += page.get_text()
    doc.close()
    return text


def call_groq(text, subject_name, max_retries=3):
    """Call Groq API (LLaMA) to extract multiple-choice questions from text."""
    if not GROQ_API_KEY:
        print("ERROR: GROQ_API_KEY env variable not set!")
        sys.exit(1)

    system_prompt = """You are an expert at extracting multiple-choice questions from Vietnamese exam study guides.

TASK: Analyze the study guide text and extract ALL multiple-choice questions (A, B, C, D format).

RULES:
1. Extract ONLY questions with 3-4 answer options (A, B, C, D).
2. Determine the correct answer based on context, subject knowledge, or provided answer keys.
3. Each question must have a brief explanation (1-2 sentences) in Vietnamese.
4. Classify difficulty: easy (basic knowledge), medium (application), hard (advanced).
5. Skip questions that require images not described in text.
6. Keep all question text and options in their ORIGINAL language (Vietnamese or English).

OUTPUT: Return a JSON object with key "questions" containing an array. Each element:
{
  "questionText": "Full question text",
  "options": [
    {"text": "Option A text", "isCorrect": false},
    {"text": "Option B text", "isCorrect": true},
    {"text": "Option C text", "isCorrect": false},
    {"text": "Option D text", "isCorrect": false}
  ],
  "explanation": "Brief explanation in Vietnamese",
  "hint": "Hint for students in Vietnamese",
  "difficulty": "easy|medium|hard"
}

Return ONLY valid JSON. No markdown, no extra text."""

    user_prompt = f"""Below is a study guide for {subject_name} - Grade 6 - End of Term 2 exam.
Extract ALL multiple-choice questions from this text:

---
{text}
---

Return JSON with key "questions" containing all extracted MC questions."""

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
                        {"role": "user", "content": user_prompt},
                    ],
                    "temperature": 0.1,
                    "max_tokens": 8000,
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
                print(f"  API Error {response.status_code}: {response.text[:300]}")
                if attempt < max_retries - 1:
                    time.sleep(5)
                    continue
                return []

            result = response.json()
            content = result["choices"][0]["message"]["content"]

            # Parse JSON response
            data = json.loads(content)

            # Handle both {"questions": [...]} and direct array formats
            if isinstance(data, list):
                questions = data
            elif isinstance(data, dict):
                questions = data.get("questions", data.get("data", []))
            else:
                questions = []

            return questions

        except json.JSONDecodeError as e:
            print(f"  JSON parse error (attempt {attempt + 1}): {e}")
            if attempt < max_retries - 1:
                time.sleep(3)
        except requests.exceptions.Timeout:
            print(f"  Timeout (attempt {attempt + 1})")
            if attempt < max_retries - 1:
                time.sleep(5)
        except Exception as e:
            print(f"  Error (attempt {attempt + 1}): {e}")
            if attempt < max_retries - 1:
                time.sleep(3)

    return []


def chunk_text(text, max_chars=12000):
    """Split text into chunks if it exceeds max_chars for API limits."""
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


def upload_to_gas(questions, subject_id):
    """Upload extracted questions to Google Apps Script backend."""
    payload = {
        "action": "bulkCreateQuestions",
        "questions": questions,
    }

    try:
        response = requests.post(
            GAS_URL,
            headers={"Content-Type": "text/plain"},
            data=json.dumps(payload),
            timeout=60,
            allow_redirects=True,
        )
        result = response.json()
        if "error" in result:
            print(f"  GAS Error: {result['error']}")
            return False
        print(f"  ✅ Uploaded {len(questions)} questions to database")
        return True
    except Exception as e:
        print(f"  Upload error: {e}")
        return False


def save_to_json(questions, filename):
    """Save extracted questions to local JSON file for review."""
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    filepath = os.path.join(OUTPUT_DIR, filename)
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(questions, f, ensure_ascii=False, indent=2)
    print(f"  📁 Saved to {filepath}")


def process_single_pdf(pdf_filename, auto_upload=False):
    """Process a single PDF file."""
    if pdf_filename not in PDF_SUBJECT_MAP:
        print(f"⚠️  Unknown PDF: {pdf_filename}")
        return []

    config = PDF_SUBJECT_MAP[pdf_filename]
    if config.get("skip"):
        print(f"⏭️  Skipping: {pdf_filename} (answer key)")
        return []

    subject_id = config["subjectId"]
    subject_name = config["name"]

    print(f"\n{'='*60}")
    print(f"📄 Processing: {pdf_filename}")
    print(f"   Subject: {subject_name} ({subject_id})")
    print(f"{'='*60}")

    # Step 1: Extract text from PDF
    pdf_path = os.path.join(DATA_DIR, pdf_filename)
    if not os.path.exists(pdf_path):
        print(f"  ❌ File not found: {pdf_path}")
        return []

    text = extract_text_from_pdf(pdf_path)
    print(f"  📝 Extracted {len(text)} characters from {pdf_filename}")

    # Step 2: Split text into chunks if needed
    chunks = chunk_text(text, max_chars=14000)
    print(f"  📦 Split into {len(chunks)} chunk(s)")

    # Step 3: Call Groq API for each chunk
    all_questions = []
    for i, chunk in enumerate(chunks):
        print(f"  🤖 Processing chunk {i + 1}/{len(chunks)} ({len(chunk)} chars)...")
        questions = call_groq(chunk, subject_name)
        print(f"     → Extracted {len(questions)} questions")
        all_questions.extend(questions)
        if i < len(chunks) - 1:
            time.sleep(2)  # Rate limiting between chunks

    # Step 4: Enrich questions with metadata
    for q in all_questions:
        q["subjectId"] = subject_id
        q["examPeriodId"] = EXAM_PERIOD_ID
        q["teacherId"] = TEACHER_ID
        q["type"] = "multiple_choice"
        q["status"] = "active"
        q["validFrom"] = "2026-01-01"
        q["validTo"] = "2026-12-31"

    print(f"\n  📊 Total: {len(all_questions)} questions extracted")

    # Step 5: Save to local JSON
    json_filename = pdf_filename.replace(".pdf", ".json")
    save_to_json(all_questions, json_filename)

    # Step 6: Upload to Google Sheets (if auto_upload)
    if auto_upload and all_questions:
        print(f"  ☁️  Uploading to Google Sheets...")
        # Upload in batches of 20 to avoid GAS timeout
        batch_size = 20
        for batch_start in range(0, len(all_questions), batch_size):
            batch = all_questions[batch_start:batch_start + batch_size]
            print(f"     Batch {batch_start // batch_size + 1}: {len(batch)} questions...")
            upload_to_gas(batch, subject_id)
            time.sleep(2)  # Rate limit GAS calls

    return all_questions


def main():
    """Main entry point."""
    print("🎮 VuiHoc Pro — AI Question Extractor (Groq/LLaMA)")
    print("=" * 60)

    if not GROQ_API_KEY:
        print("\n❌ ERROR: Groq API key not set!")
        print("   Set it with: $env:GROQ_API_KEY='your-key-here'")
        sys.exit(1)

    # Parse arguments
    auto_upload = "--upload" in sys.argv
    single_file = None
    for arg in sys.argv[1:]:
        if not arg.startswith("--") and arg.endswith(".pdf"):
            single_file = arg

    if single_file:
        # Process single file
        process_single_pdf(single_file, auto_upload)
    else:
        # Process all PDFs
        total_questions = 0
        results = {}

        for pdf_name in sorted(PDF_SUBJECT_MAP.keys()):
            questions = process_single_pdf(pdf_name, auto_upload)
            total_questions += len(questions)
            subject = PDF_SUBJECT_MAP[pdf_name]["name"]
            results[subject] = len(questions)

        print(f"\n{'='*60}")
        print(f"📊 EXTRACTION SUMMARY")
        print(f"{'='*60}")
        for subject, count in results.items():
            status = "✅" if count > 0 else "⏭️"
            print(f"  {status} {subject}: {count} questions")
        print(f"\n  🎯 TOTAL: {total_questions} questions extracted")
        if not auto_upload:
            print(f"\n  💡 To upload to database, run with: --upload")
            print(f"     python scripts/extract_questions.py --upload")


if __name__ == "__main__":
    main()
