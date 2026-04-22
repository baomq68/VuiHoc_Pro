# Error Logs

## [2026-04-22 18:28] - Invalid input syntax for type integer: "Tiểu học"

- **Type**: Logic Error / Integration Error
- **Severity**: High
- **File**: `js/pages/AdminPages.js`
- **Agent**: Tiểu Bảo
- **Root Cause**: Giao diện tạo/sửa Lớp học sao chép nhầm cấu trúc `<select>` của phần Môn học/Kỳ thi (chọn "Tiểu học" hoặc "THCS"). Trong khi Database bảng `classes` quy định cột `gradeLevel` là kiểu số nguyên (Integer) từ 1 đến 9.
- **Error Message**: 
  ```
  invalid input syntax for type integer: "Tiểu học"
  ```
- **Fix Applied**: Sửa `<select id="class-gradeLevel">` chứa các tuỳ chọn dạng số (1, 2, ..., 9). Thêm `parseInt()` khi parse payload gửi lên DB. Xử lý trường hợp `teacherId` trống thành `null`.
- **Prevention**: Khi làm việc với foreign key, enum hoặc các kiểu định dạng đã quy định trong SQL Migration, cần tham chiếu Database Schema kỹ hơn thay vì copy paste HTML.
- **Status**: Fixed

---

## [2026-04-22 16:30] - SmtpJS Domain Hijacked / Abandoned

- **Type**: Integration
- **Severity**: Critical
- **File**: `js/api.js`, `index.html`
- **Root Cause**: Thư viện `SmtpJS` (domain `smtpjs.com`) hiện đã bị chuyển hướng sang trang web cá cược hoặc chết 404, khiến script `window.Email` không thể tải. Chức năng gửi mail bị crash vì lệ thuộc vào backend C# của SmtpJS (đã biến mất).
- **Error Message**: `ReferenceError: Email is not defined` hoặc HTTP 404 Not Found từ CDN.
- **Fix Applied**: 
  - Triển khai **EmailJS REST API**: Bỏ hoàn toàn `<script>` của SmtpJS, sử dụng API chuẩn `fetch('https://api.emailjs.com/api/v1.0/email/send')`.
  - Cập nhật Data Flow: Xóa `smtp_email`, `smtp_password` khỏi DB, bảo vệ App Password khỏi Client. Thay bằng `emailjs_service_id`, `emailjs_template_id`, `emailjs_public_key`.
  - Giữ lại hệ thống Dynamic Templates cũ ở DB: Cấu hình bảng Admin tự map biến `{{{html_body}}}` đẩy thẳng vào EmailJS.
- **Prevention**: Luôn sử dụng nền tảng SMTP tích hợp chuyên dụng với chính sách bảo mật tốt (Public Key) và API chính quy. Không phó thác các hàm bảo mật cao ở Frontend cho wrapper library của cá nhân.
- **Status**: Fixed & Deployed ✉️
