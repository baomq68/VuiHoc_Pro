# True/False Child Questions within Question Groups

## 1. Tổng quan (Overview)
Tính năng này mở rộng khả năng của module "Tạo nhóm câu hỏi chùm" (Question Groups), cho phép giáo viên thêm các câu hỏi con dạng "Đúng/Sai" (True/False) bên cạnh dạng "Trắc nghiệm nhiều lựa chọn" (Multiple Choice) truyền thống. 
Giao diện tuân thủ chặt chẽ tiêu chuẩn **Pro Max Design** với trải nghiệm mượt mà, trực quan.

## 2. Các chức năng chính (Key Features)
- **Tùy chọn loại câu hỏi con**: Thêm dropdown (Select) để chọn loại câu hỏi con ngay trên mỗi Thẻ câu hỏi con (Child Question Card).
- **Trắc nghiệm Đúng/Sai (True/False)**:
  - Cho phép nhập nhiều mệnh đề (ý) trong một câu hỏi con.
  - Sử dụng Toggle Switch (Radio Buttons với màu `success` và `danger` trực quan) để đánh dấu Đúng/Sai cho từng mệnh đề.
  - Hỗ trợ thêm phần Giải thích (Explanation) độc lập cho từng mệnh đề con.
- **Tự động trích xuất dữ liệu (Data Extraction)**:
  - Hàm `TeacherQuestions.saveQuestionGroup()` tự động thu thập và phân loại dữ liệu (isCorrect, explanation, text) tùy theo `type` của câu hỏi con.
  - Validate: Yêu cầu ít nhất 2 mệnh đề và tất cả các mệnh đề phải được chọn đáp án (Đúng hoặc Sai).

## 3. Kiến trúc Frontend (Frontend Architecture)
- **File**: `js/pages/TeacherPages.js`
- **Functions**:
  - `TeacherQuestions.addGroupChild(existingChild)`: Cập nhật DOM ban đầu kèm dropdown chọn loại câu hỏi.
  - `TeacherQuestions.onChildTypeChange(selectEl, idx)`: Xử lý sự kiện khi giáo viên đổi loại câu hỏi.
  - `TeacherQuestions.renderChildOptionsUI(container, type, idx, options)`: Hàm render tái sử dụng giúp tiêm HTML tương ứng với loại câu hỏi vào `child-options-container`.
  - `TeacherQuestions.addChildOption(btn)`: Cho phép thêm mới mệnh đề/đáp án tùy thuộc vào `type` hiện hành.

## 4. Giao diện (UI/UX - Pro Max Standard)
- Kế thừa các component từ `css/components.css` (`.form-input`, `.badge`, `.btn-ghost`, `.btn-soft-primary`).
- Sử dụng màu xanh (`var(--success)`) cho mệnh đề Đúng và đỏ (`var(--danger)`) cho mệnh đề Sai. Khi active thì đổi background sang màu tương ứng và chữ trắng, khi inactive thì background trong suốt.

## 5. Cấu trúc dữ liệu (Data Structure payload)
```json
{
  "type": "true_false",
  "questionText": "Nội dung câu hỏi con",
  "options": [
    { "text": "Mệnh đề 1", "isCorrect": true, "explanation": "Vì A > B" },
    { "text": "Mệnh đề 2", "isCorrect": false, "explanation": "Sai do thiếu điều kiện" }
  ],
  "difficulty": "medium",
  "status": "active"
}
```
