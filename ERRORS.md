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

---

## [2026-04-24 15:15] - Lỗi Cú pháp & Caching khiến Module không Load

- **Type**: Agent Error (Misinterpretation & Execution)
- **Severity**: High
- **File**: `js/pages/TeacherPages.js`, `index.html`
- **Agent**: Tiểu Bảo
- **Root Cause**: 
  1. Ban đầu có một lỗi cú pháp (SyntaxError: Invalid regex flags do thiếu escape) ở file `TeacherPages.js`. Do JS Parser dừng lại, object `TeacherDashboard` không bao giờ được khởi tạo.
  2. Mặc dù đã sửa mã nguồn `TeacherPages.js` trên đĩa, nhưng Agent quên không cập nhật tham số version (`?v=1.2.5` -> `?v=1.2.6`) trong thẻ `<script>` ở `index.html`. Kết quả là trình duyệt vẫn cache phiên bản lỗi nên hiển thị `TeacherDashboard is not defined`.
- **Error Message**: 
  ```javascript
  Router error: ReferenceError: TeacherDashboard is not defined
  ```
- **Fix Applied**: 
  1. Sửa dấu escape Regex (`\\/` thành `\/`) trong `TeacherPages.js`.
  2. Tăng số version (Cache-Busting) cho tất cả các script trong `index.html` lên `?v=1.2.6`.
- **Prevention**: Khi fix bất kỳ lỗi Javascript tĩnh nào được load qua thẻ `<script>`, PHẢI luôn thay đổi/cập nhật query version `?v=xxx` trong file HTML để trình duyệt chịu tải lại mã nguồn mới nhất thay vì dùng bản trong bộ nhớ đệm (Cache).
- **Status**: Fixed

---

## [2026-04-30 16:26] - Lỗi lặp ký tự khi nhập mã đăng nhập trên Safari

- **Type**: Logic Error / Browser Compatibility
- **Severity**: Medium
- **File**: `js/pages/LoginPage.js`
- **Agent**: Tiểu Bảo
- **Root Cause**: Tính năng tự động điền và gợi ý từ (predictive text) của Safari/iOS không xóa bộ đệm (composition buffer) khi Javascript dùng `.focus()` chuyển ô nhập liệu nhanh. Kết quả là Safari nối ký tự cũ vào ký tự mới (ví dụ nhập "J", ô tiếp theo gõ "T" thành "JT").
- **Error Message**: (Không có log lỗi, nhưng UI hiển thị sai giá trị ở các ô nhập mã, bị dồn chữ).
- **Fix Applied**: 
  1. Thêm thuộc tính `autocomplete="one-time-code"` cho các ô `input` để ra hiệu cho Safari tắt gợi ý từ chuẩn xác.
  2. Bỏ thuộc tính `maxlength="1"` để không làm cụt mã khi Apple OTP Autofill tự động điền (Autofill thường chèn cả 6 số vào ô đầu tiên, nếu có `maxlength` sẽ bị cắt còn 1 số).
  3. Viết lại hàm `handleCodeInput` tối giản và mạnh mẽ hơn: Nếu giá trị thay đổi có độ dài > 1, hệ thống chỉ kiểm tra nếu bằng 6 thì phân bổ (OTP Autofill). Nếu khác 6 (lỗi Safari tự lặp ký tự hoặc gõ bộ gõ tiếng Việt Telex/VNI), hệ thống mặc định cắt lấy ký tự cuối cùng (`slice(-1)`).
  4. Sửa lại hàm `handleCodePaste` để focus đúng ô tiếp theo khi người dùng chỉ paste một phần mã (ví dụ paste 3 số).
- **Prevention**: Khi làm giao diện nhập OTP 6 ô độc lập, không dùng `maxlength="1"` nếu muốn hỗ trợ tốt iOS Autofill. Tránh phụ thuộc vào `event.inputType` và `event.data` vì bộ gõ (IME) Tiếng Việt hoặc Safari có thể ghi đè chúng không chuẩn xác. Thay vào đó hãy xử lý chuỗi thực tế trong `input.value`.
- **Status**: Fixed (Iterative robust update)

## [2026-04-30 16:55] - Can't find variable: TeacherDashboard (SyntaxError)

- **Type**: Syntax/Agent
- **Severity**: High
- **File**: `js/pages/StudentStats.js` và `js/pages/TeacherPages.js`
- **Agent**: Tiểu bảo
- **Root Cause**: Quá trình Agent (Tiểu bảo) ghi đè mã nguồn bằng các tool đã vô tình sử dụng ký tự escape cho backtick (`\``) bên trong một khối Template Literal (`${...}`). Điều này dẫn đến lỗi Cú pháp (SyntaxError: Invalid or unexpected token) làm cho trình duyệt từ chối load toàn bộ file JS.
- **Error Message**: 
  ```
  SyntaxError: Invalid or unexpected token
  Can't find variable: TeacherDashboard
  ```
- **Fix Applied**: Thay thế các đoạn code dùng Template Literal lồng ghép phức tạp thành việc nối chuỗi (String Concatenation) thông thường `durationParts[0] + 'h ' + ...` để tránh mọi rủi ro về escape ký tự.
- **Prevention**: Khi dùng lệnh thay thế code, không sử dụng `\`\`` trong nội dung template literal lồng ghép vì bộ phân tích cú pháp JSON và JS có thể gây xung đột. Ưu tiên các phương thức an toàn hơn như nối chuỗi nếu nằm trong vùng innerHTML.
- **Status**: Fixed

---
