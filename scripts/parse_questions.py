# ============================================================
# VuiHoc Pro — PDF Question Parser (Regex-based, no AI needed)
# Extracts structured MC questions from Vietnamese exam PDFs
# ============================================================

import fitz  # PyMuPDF
import re
import json
import os
import sys
import requests
import time
import uuid
from config import get_gas_url

# ── Configuration ──
GAS_URL = get_gas_url()

EXAM_PERIOD_ID = "EP04"  # Cuối kỳ 2
TEACHER_ID = "T001"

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
    "KTCK2_HDOT_NDGDCĐP6.pdf": {"subjectId": "SUB06", "name": "GDCĐP"},
}

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "Data", "Class_6", "Cuoi ky 2", "HDOT")
OUTPUT_DIR = os.path.join(BASE_DIR, "Data", "Class_6", "Cuoi ky 2", "extracted")


def extract_text_from_pdf(pdf_path):
    """Extract all text from PDF using PyMuPDF."""
    doc = fitz.open(pdf_path)
    text = ""
    for page in doc:
        text += page.get_text() + "\n"
    doc.close()
    return text


def clean_text(text):
    """Clean and normalize extracted text."""
    # Remove page headers/footers
    text = re.sub(r'Hướng dẫn ôn tập.*?\d+/\d+\s*', '', text)
    # Normalize whitespace
    text = re.sub(r'\n{3,}', '\n\n', text)
    # Fix broken lines (word split across lines)
    text = re.sub(r'(?<=[a-zA-ZÀ-ỹ])\s*\n\s*(?=[a-zA-ZÀ-ỹ])', ' ', text)
    return text.strip()


def parse_mc_questions(text):
    """Parse multiple-choice questions with A/B/C/D options."""
    questions = []

    # Pattern for Vietnamese: "Câu X." or "Câu X:"
    vn_pattern = re.compile(
        r'Câu\s+(\d+)[.\s:]+\s*(.*?)(?=Câu\s+\d+[.\s:]|II\.\s|III\.\s|PHẦN TỰ LUẬN|$)',
        re.DOTALL
    )

    matches = list(vn_pattern.finditer(text))

    for match in matches:
        q_num = match.group(1)
        q_body = match.group(2).strip()

        # Try to extract 4 options (A, B, C, D)
        option_pattern = re.compile(
            r'^([A-D])[.)\s]+\s*(.+?)$',
            re.MULTILINE
        )
        options_found = list(option_pattern.finditer(q_body))

        if len(options_found) < 3:
            # Not a standard MC question, skip
            continue

        # Get question text (everything before first option)
        first_option_pos = options_found[0].start()
        question_text = q_body[:first_option_pos].strip()

        # Clean up question text
        question_text = re.sub(r'\s+', ' ', question_text).strip()
        if not question_text or len(question_text) < 5:
            continue

        # Extract options
        options = []
        for opt in options_found:
            letter = opt.group(1)
            opt_text = opt.group(2).strip()
            # Clean trailing whitespace and periods
            opt_text = re.sub(r'\s+', ' ', opt_text).strip()
            opt_text = opt_text.rstrip('.')
            if opt_text:
                options.append({
                    "text": opt_text,
                    "isCorrect": False,  # Will set later if answer key available
                    "_letter": letter,
                })

        if len(options) >= 3:
            questions.append({
                "questionNumber": int(q_num),
                "questionText": question_text,
                "options": options,
            })

    return questions


def apply_answer_key(questions, answer_text):
    """Apply answer key to mark correct options.
    Supports formats: '1-C', '1.C', '1: C', '1C' etc.
    """
    # Pattern for answer key entries
    answer_pattern = re.compile(r'(\d+)\s*[-.:)]\s*([A-D])', re.IGNORECASE)
    answers = {}
    for m in answer_pattern.finditer(answer_text):
        q_num = int(m.group(1))
        correct_letter = m.group(2).upper()
        answers[q_num] = correct_letter

    matched = 0
    for q in questions:
        q_num = q["questionNumber"]
        if q_num in answers:
            correct = answers[q_num]
            for opt in q["options"]:
                if opt.get("_letter") == correct:
                    opt["isCorrect"] = True
                    matched += 1

    return matched


def guess_answers_from_context(questions):
    """For questions without answer keys, try to identify obviously wrong answers.
    Mark first option as correct by default (will need manual review).
    """
    for q in questions:
        has_correct = any(opt.get("isCorrect") for opt in q["options"])
        if not has_correct:
            # Heuristic: look for negative phrasing in question
            q_text_lower = q["questionText"].lower()
            is_negative = any(w in q_text_lower for w in [
                "không", "chưa đúng", "không đúng", "sai", "không phải",
                "không phản ánh", "không thuộc", "không thể hiện"
            ])

            # For negative questions, the odd-one-out is usually correct
            # For positive questions, mark first as correct (needs review)
            if not is_negative:
                q["options"][0]["isCorrect"] = True
            else:
                # Last option is often the "wrong" answer in negative questions
                q["options"][-1]["isCorrect"] = True
            q["_needs_review"] = True


def format_for_upload(questions, subject_id, subject_name):
    """Format parsed questions for GAS upload."""
    formatted = []
    for q in questions:
        # Remove internal fields
        options = []
        for opt in q["options"]:
            options.append({
                "text": opt["text"],
                "isCorrect": opt.get("isCorrect", False),
            })

        formatted.append({
            "subjectId": subject_id,
            "examPeriodId": EXAM_PERIOD_ID,
            "teacherId": TEACHER_ID,
            "type": "multiple_choice",
            "questionText": q["questionText"],
            "options": options,
            "explanation": "",
            "hint": "",
            "difficulty": classify_difficulty(q),
            "status": "active",
            "validFrom": "2026-01-01",
            "validTo": "2026-12-31",
            "_needs_review": q.get("_needs_review", False),
        })

    return formatted


def classify_difficulty(question):
    """Simple heuristic to classify difficulty."""
    text = question["questionText"].lower()
    q_num = question.get("questionNumber", 0)

    # Later questions tend to be harder
    if q_num > 40:
        return "hard"
    elif q_num > 20:
        return "medium"

    # Long questions are usually harder
    if len(text) > 200:
        return "medium"

    # Keywords for easy questions
    easy_words = ["là gì", "nào sau đây", "khái niệm", "gọi là", "nghĩa là"]
    if any(w in text for w in easy_words):
        return "easy"

    return "medium"


def upload_to_gas(questions, subject_id):
    """Upload questions to Google Apps Script backend."""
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
            print(f"    GAS Error: {result['error']}")
            return False
        return True
    except Exception as e:
        print(f"    Upload error: {e}")
        return False


def save_json(data, filename):
    """Save data to JSON file."""
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    filepath = os.path.join(OUTPUT_DIR, filename)
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    return filepath


def process_pdf(pdf_filename, auto_upload=False):
    """Process a single PDF file."""
    if pdf_filename not in PDF_SUBJECT_MAP:
        print(f"  ⚠️  Unknown PDF: {pdf_filename}")
        return 0

    config = PDF_SUBJECT_MAP[pdf_filename]
    if config.get("skip"):
        print(f"  ⏭️  Skipping: {pdf_filename} (answer key)")
        return 0

    subject_id = config["subjectId"]
    subject_name = config["name"]

    print(f"\n{'─'*60}")
    print(f"📄 {pdf_filename}")
    print(f"   Môn: {subject_name} ({subject_id})")
    print(f"{'─'*60}")

    # Step 1: Extract text
    pdf_path = os.path.join(DATA_DIR, pdf_filename)
    if not os.path.exists(pdf_path):
        print(f"  ❌ File not found")
        return 0

    raw_text = extract_text_from_pdf(pdf_path)
    print(f"  📝 {len(raw_text)} chars extracted")

    # Step 2: Parse questions
    questions = parse_mc_questions(raw_text)
    print(f"  🔍 {len(questions)} MC questions found")

    if not questions:
        print(f"  ⚠️  No MC questions parsed")
        return 0

    # Step 3: Try to find answers in text
    # Look for answer key section
    answer_section = re.search(
        r'(?:ĐÁP ÁN|Đáp án|ANSWER|Answer Key|KEY).*',
        raw_text, re.DOTALL | re.IGNORECASE
    )
    if answer_section:
        matched = apply_answer_key(questions, answer_section.group())
        print(f"  ✅ Found answer key, matched {matched}/{len(questions)}")
    else:
        guess_answers_from_context(questions)
        print(f"  ⚠️  No answer key found, using heuristics (needs review)")

    # Step 4: Format for upload
    formatted = format_for_upload(questions, subject_id, subject_name)
    needs_review = sum(1 for q in formatted if q.get("_needs_review"))

    # Remove internal fields before saving
    for q in formatted:
        q.pop("_needs_review", None)

    # Step 5: Save JSON
    json_file = pdf_filename.replace(".pdf", ".json")
    filepath = save_json(formatted, json_file)
    print(f"  💾 Saved: {filepath}")
    print(f"  📊 {len(formatted)} questions | {needs_review} need review")

    # Step 6: Upload if requested
    if auto_upload and formatted:
        print(f"  ☁️  Uploading to Google Sheets...")
        batch_size = 15
        success_count = 0
        for i in range(0, len(formatted), batch_size):
            batch = formatted[i:i + batch_size]
            print(f"    Batch {i // batch_size + 1}: {len(batch)} questions...", end=" ")
            if upload_to_gas(batch, subject_id):
                print("✅")
                success_count += len(batch)
            else:
                print("❌")
            time.sleep(3)  # Rate limit for GAS
        print(f"  ☁️  Uploaded {success_count}/{len(formatted)}")

    return len(formatted)


def main():
    print("🎮 VuiHoc Pro — PDF Question Parser")
    print("=" * 60)
    print(f"📂 Source: {DATA_DIR}")
    print(f"📦 Output: {OUTPUT_DIR}")

    auto_upload = "--upload" in sys.argv
    single_file = None
    for arg in sys.argv[1:]:
        if not arg.startswith("--") and arg.endswith(".pdf"):
            single_file = arg

    total = 0
    results = {}

    if single_file:
        total = process_pdf(single_file, auto_upload)
    else:
        for pdf_name in sorted(PDF_SUBJECT_MAP.keys()):
            count = process_pdf(pdf_name, auto_upload)
            total += count
            results[PDF_SUBJECT_MAP[pdf_name]["name"]] = count

    print(f"\n{'='*60}")
    print(f"📊 SUMMARY")
    print(f"{'='*60}")
    if results:
        for subject, count in results.items():
            icon = "✅" if count > 0 else "⏭️"
            print(f"  {icon} {subject}: {count} câu")
    print(f"\n  🎯 TOTAL: {total} câu hỏi trắc nghiệm")

    if not auto_upload and total > 0:
        print(f"\n  💡 Thêm --upload để tải lên Google Sheets:")
        print(f"     python scripts/parse_questions.py --upload")


if __name__ == "__main__":
    main()
