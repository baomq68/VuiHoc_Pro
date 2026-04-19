import pandas as pd
import json
import requests
import re
import sys
from config import get_gas_url

def parse_options(options_str, answer_char):
    """
    Parses 'A. 35.B. 38.C. 39.D. 40.' into generic options structure.
    """
    # Regex to extract A, B, C, D options
    # We use non-greedy matching to capture the text between A. and B. etc.
    match = re.search(r'A\.(.*?)B\.(.*?)C\.(.*?)D\.(.*)', str(options_str), flags=re.IGNORECASE | re.DOTALL)
    if not match:
        # Fallback if standard pattern fails
        return [{"text": "Lỗi phân tích", "isCorrect": False}] * 4
    
    opts = [
        match.group(1).strip(),
        match.group(2).strip(),
        match.group(3).strip(),
        match.group(4).strip()
    ]
    
    # Remove trailing dot if it's there
    for i in range(4):
        if opts[i].endswith('.'):
            opts[i] = opts[i][:-1].strip()

    ans_map = {'A': 0, 'B': 1, 'C': 2, 'D': 3}
    correct_idx = ans_map.get(str(answer_char).strip().upper(), -1)

    result = []
    for i, opt in enumerate(opts):
        result.append({
            "text": opt,
            "isCorrect": (i == correct_idx)
        })
    return result

def map_difficulty(diff_str):
    d = str(diff_str).lower().strip()
    if 'dễ' in d: return 'easy'
    if 'trung bình' in d: return 'medium'
    if 'khó' in d: return 'hard'
    return 'medium'

def process_and_upload():
    file_path = r'c:\Projects\VuiHoc_Pro\Data\Class_6\Cuoi ky 2\HDOT\Trac nghiem KHTN 6.xlsx'
    print(f"Reading {file_path}...")
    df = pd.read_excel(file_path)
    
    questions = []
    for index, row in df.iterrows():
        # Skip empty rows
        if pd.isna(row.get('Câu hỏi')):
            continue
            
        # Parse Question - strip typical 'Câu 1.', 'Câu 10:' prefixes
        raw_question = str(row['Câu hỏi']).strip()
        clean_question = re.sub(r'^Câu\s+\d+[\.\:]?\s*', '', raw_question, flags=re.IGNORECASE).strip()
        
        raw_options = row.get('Các phương án', '')
        raw_answer = row.get('Đáp án', '')
        
        parsed_options = parse_options(raw_options, raw_answer)
        
        q_obj = {
            "subjectId": "SUB03",  # Khoa học tự nhiên
            "examPeriodId": "EP04",  # Cuối kỳ 2
            "teacherId": "T001",
            "type": "multiple_choice",
            "questionText": clean_question,
            "options": parsed_options,
            "explanation": str(row.get('Giải thích lý do', '')).strip() if pd.notna(row.get('Giải thích lý do')) else "",
            "hint": str(row.get('Gợi ý làm bài', '')).strip() if pd.notna(row.get('Gợi ý làm bài')) else "",
            "difficulty": map_difficulty(row.get('Cấp độ', '')),
            "status": "active"
        }
        questions.append(q_obj)

    print(f"Successfully processed {len(questions)} questions. Sending to API...")

    if len(questions) > 0:
        print("Sample Data extracted. Ready to upload...")
        
    app_url = get_gas_url()
    payload = {
        "action": "bulkCreateQuestions",
        "questions": questions
    }
    
    try:
        response = requests.post(app_url, json=payload)
        print("Status code:", response.status_code)
        try:
            print("Response:", json.dumps(response.json(), indent=2, ensure_ascii=False))
        except:
            print("Response text:", response.text)
    except Exception as e:
        print("Error sending request to API:")
        print(e)

if __name__ == "__main__":
    process_and_upload()
