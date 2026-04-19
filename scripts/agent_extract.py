import fitz
import os
import json
import base64
import requests
import time

DEEPSEEK_API_KEY = "sk-a5669666813149b792e625a33221c0f0"
PDF_DIR = r"c:\Projects\VuiHoc_Pro\Data\Class_6\Cuoi ky 2\HDOT"
OUT_DIR = r"c:\Projects\VuiHoc_Pro\Data\Class_6\Cuoi ky 2\extracted"
IMG_DIR = r"c:\Projects\VuiHoc_Pro\Data\Class_6\Cuoi ky 2\extracted_images"

os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(IMG_DIR, exist_ok=True)

def call_deepseek(prompt):
    url = "https://api.deepseek.com/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {DEEPSEEK_API_KEY}",
        "Content-Type": "application/json"
    }
    data = {
        "model": "deepseek-chat",
        "messages": [
            {"role": "system", "content": "Bạn là chuyên gia giáo dục lớp 6. Hãy đọc nội dung đề cương ôn tập sau và trích xuất thành danh sách các câu hỏi theo định dạng JSON. Cần sử dụng kiến thức chuẩn để xác định câu trả lời đúng (isCorrect = true), đồng thời tự viết thêm 'hint' (gợi ý) và 'explanation' (giải thích chi tiết) phù hợp với trình độ học sinh lớp 6. Định dạng JSON output yêu cầu:\n[\n  {\n    \"type\": \"multiple_choice\" hoặc \"true_false\",\n    \"questionText\": \"Nội dung câu hỏi\",\n    \"options\": [\n      {\"text\": \"A...\", \"isCorrect\": false},\n      {\"text\": \"B...\", \"isCorrect\": true}\n    ],\n    \"explanation\": \"Giải thích vì sao đúng...\",\n    \"hint\": \"Gợi ý cách làm...\",\n    \"difficulty\": \"medium\"\n  }\n]\nLƯU Ý: Chỉ trả về mảng JSON thuần túy, không định dạng markdown ```json, không bình luận thêm."},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.2
    }
    try:
        response = requests.post(url, headers=headers, json=data)
        response.raise_for_status()
        raw = response.json()['choices'][0]['message']['content'].strip()
        if raw.startswith("```json"):
            raw = raw.split("```json")[1]
        if raw.endswith("```"):
            raw = raw.rsplit("```", 1)[0]
        return json.loads(raw.strip())
    except Exception as e:
        print(f"DeepSeek API Error: {e}")
        return []

def process_pdf(pdf_path, subject_id):
    print(f"Processing {os.path.basename(pdf_path)}...")
    doc = fitz.open(pdf_path)
    text_content = ""
    
    # Check for images and save them
    img_count = 0
    for i in range(len(doc)):
        page = doc[i]
        text_content += page.get_text() + "\n"
        for img in page.get_images(full=True):
            xref = img[0]
            base_image = doc.extract_image(xref)
            image_bytes = base_image["image"]
            ext = base_image["ext"]
            img_count += 1
            img_filename = f"{os.path.basename(pdf_path)}_img_{img_count}.{ext}"
            img_path = os.path.join(IMG_DIR, img_filename)
            with open(img_path, "wb") as f:
                f.write(image_bytes)
    
    print(f"Extracted {img_count} images. Calling DeepSeek AI for text extraction...")
    
    # Split text if too large, but for 6th grade outlines usually < 4k tokens
    chunk = text_content[:15000] # Safe limit for DeepSeek 
    
    questions = call_deepseek(f"Nội dung môn học {subject_id}:\n\n{chunk}")
    
    # Add metadata
    for q in questions:
        q["subjectId"] = subject_id
        q["examPeriodId"] = "EP04"
        q["teacherId"] = "T001"
        q["status"] = "active"
        
    out_json = os.path.join(OUT_DIR, os.path.basename(pdf_path).replace('.pdf', '.json'))
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(questions, f, ensure_ascii=False, indent=2)
    print(f"Saved {len(questions)} questions to {out_json}")

if __name__ == "__main__":
    subject_map = {
        "GDCD": "SUB06",
        "Công nghệ": "SUB07",
        "Toán": "SUB01",
        "Ngữ văn": "SUB05",
        "KHTN": "SUB03",
        "LICH SU VA DIA LI": "SUB04",
        "TIẾNG ANH": "SUB02"
    }
    files = os.listdir(PDF_DIR)
    for file in files:
        if file.endswith(".pdf"):
            subj_id = "SUB99"
            for k, v in subject_map.items():
                if k.lower() in file.lower() or k in file:
                    subj_id = v
                    break
            process_pdf(os.path.join(PDF_DIR, file), subj_id)
            time.sleep(2) # rate limit
