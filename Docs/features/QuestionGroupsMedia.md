# 📋 Nhóm Câu hỏi & Đa phương tiện (Question Groups & Media)

## 1. Tổng quan
Tính năng này cho phép giáo viên tạo các bài tập có cấu trúc phức tạp hơn, bao gồm đề bài chung (context) đi kèm với nhiều câu hỏi con, đồng thời hỗ trợ nhúng đa phương tiện (Audio/Video) từ nhiều nguồn khác nhau.

- **Ngày triển khai**: 2026-04-22
- **Phiên bản**: v1.2.0
- **Trạng thái**: ✅ Đã phát hành

## 2. Các thành phần chính

### 2.1 Hỗ trợ Đa phương tiện (Multi-source Media)
Hệ thống tự động nhận diện và xử lý các liên kết từ:
- **YouTube**: Tự động chuyển link thường thành Iframe embed an toàn.
- **Google Drive**: Chuyển đổi link chia sẻ thành luồng streaming trực tiếp.
- **OneDrive**: Hỗ trợ link share trực tiếp.
- **Upload**: Tải file trực tiếp lên Supabase Storage (Bucket: `vuihoc-assets`).

### 2.2 Nhóm câu hỏi (Question Groups)
- **Cấu trúc**: Một câu hỏi "Cha" đóng vai trò là đề bài hoặc context (`type = group_context`), các câu hỏi "Con" liên kết qua cột `parentId`.
- **Hiển thị**: Khi học sinh làm bài, đề bài chung sẽ được hiển thị cố định (sticky) để giúp học sinh dễ dàng theo dõi khi trả lời các câu hỏi con.
- **Logics**: Hệ thống random đề bài sẽ bốc nguyên cụm (parent + all children) để đảm bảo tính toàn vẹn của ngữ cảnh.

## 3. Kiến trúc kỹ thuật

### 3.1 Database updates
- `mediaUrl`: Lưu trữ URL media hoặc đường dẫn file đã upload.
- `mediaType`: Phân loại `none`, `image`, `audio`, `video`.
- `parentId`: UUID trỏ đến ID của câu hỏi cha.
- `sortOrder`: Thứ tự hiển thị các câu hỏi con trong nhóm.

### 3.2 APIs
- `api.uploadMedia`: Xử lý upload file đa phương tiện.
- `api.createQuestionGroup`: Tạo atomic một nhóm câu hỏi gồm 1 cha và nhiều con.
- `api.getRandomQuestions`: Đã được nâng cấp để hỗ trợ bốc thăm theo cụm.

### 3.3 UI Components
- `renderMediaPlayer`: Component linh hoạt tự động render player phù hợp với loại media.
- `ContextPassage`: Hiển thị đề bài chung với hiệu ứng sticky và thiết kế Candy Pop.

## 4. Hướng dẫn sử dụng cho Giáo viên
1. Vào **Ngân hàng câu hỏi**.
2. Chọn **Tạo nhóm câu hỏi**.
3. Nhập đề bài chung và dán link audio/video nếu có.
4. Thêm các câu hỏi con (trắc nghiệm) bên dưới.
5. Nhấn **Lưu nhóm câu hỏi**.

---
*Tài liệu thuộc hệ thống Live Documentation của VuiHọc Pro.*
