import pandas as pd
import json
import requests
import re
import math
from config import get_gas_url

def map_difficulty(diff_str):
    d = str(diff_str).lower().strip()
    if 'dễ' in d: return 'easy'
    if 'trung bình' in d: return 'medium'
    if 'khó' in d: return 'hard'
    return 'medium'

def process_and_upload():
    file_path = r'c:\Projects\VuiHoc_Pro\Data\Class_6\Cuoi ky 2\HDOT\Trac nghiem dung sai KHTN 6.xlsx'
    print(f"Reading {file_path}...")
    df = pd.read_excel(file_path)
    
    questions = []
    
    current_q_text = None
    current_options = []
    current_difficulty = 'medium'
    current_hint = ""
    
    # columns might be: Câu hỏi, Mệnh đề, Đáp án, Giải thích lý do, Cấp độ, Gợi ý làm bài
    
    for index, row in df.iterrows():
        # Clean values
        cau_hoi_val = row.get('Câu hỏi')
        menh_de_val = row.get('Mệnh đề')
        dap_an_val = row.get('Đáp án')
        giai_thich_val = row.get('Giải thích lý do')
        
        # Check if it's the start of a new question
        if pd.notna(cau_hoi_val) and str(cau_hoi_val).strip() != "":
            # Save the previous question if any
            if current_q_text is not None and len(current_options) > 0:
                questions.append({
                    "subjectId": "SUB03",
                    "examPeriodId": "EP04",
                    "teacherId": "T001",
                    "type": "true_false",
                    "questionText": current_q_text,
                    "options": current_options,
                    "explanation": "", # true/false explanations are per option
                    "hint": current_hint,
                    "difficulty": current_difficulty,
                    "status": "active"
                })
            
            # Start new question
            raw_question = str(cau_hoi_val).strip()
            # Strip "Câu X. " or "Câu X: "
            current_q_text = re.sub(r'^Câu\s+\d+[\.\:]?\s*', '', raw_question, flags=re.IGNORECASE).strip()
            current_options = []
            
            # Optional columns
            diff_val = row.get('Cấp độ', '')
            hint_val = row.get('Gợi ý làm bài', '')
            if pd.notna(diff_val) and str(diff_val).strip() != "":
                current_difficulty = map_difficulty(diff_val)
            if pd.notna(hint_val) and str(hint_val).strip() != "":
                current_hint = str(hint_val).strip()
        
        # Add the option
        if pd.notna(menh_de_val) and str(menh_de_val).strip() != "":
            opt_text = str(menh_de_val).strip()
            opt_text = re.sub(r'^[a-d][\.\)]\s*', '', opt_text, flags=re.IGNORECASE).strip()
            
            is_correct = False
            if pd.notna(dap_an_val):
                ans = str(dap_an_val).strip().upper()
                if 'Đ' in ans or 'T' in ans or 'TRUE' in ans or '1' in ans:
                    is_correct = True
            
            explanation_opt = ""
            if pd.notna(giai_thich_val):
                explanation_opt = str(giai_thich_val).strip()
                
            current_options.append({
                "text": opt_text,
                "isCorrect": is_correct,
                "explanation": explanation_opt
            })
            
    # Push the last question
    if current_q_text is not None and len(current_options) > 0:
        questions.append({
            "subjectId": "SUB03",
            "examPeriodId": "EP04",
            "teacherId": "T001",
            "type": "true_false",
            "questionText": current_q_text,
            "options": current_options,
            "explanation": "",
            "hint": current_hint,
            "difficulty": current_difficulty,
            "status": "active"
        })

    print(f"Successfully processed {len(questions)} True/False questions. Sending to API...")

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
