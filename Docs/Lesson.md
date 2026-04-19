# 📝 VuiHọc Pro — Lesson Log

> Log lỗi và bài học kinh nghiệm trong quá trình phát triển.

---

## [2026-04-18 11:38] — getActiveSpreadsheet() trả về null

- **Type**: Integration
- **Severity**: High
- **File**: `gas/Code.gs:22`
- **Root Cause**: Apps Script project là **standalone** (không gắn vào Google Sheet), nên `SpreadsheetApp.getActiveSpreadsheet()` trả về `null`.
- **Error Message**:
  ```
  TypeError: Cannot read properties of null (reading 'getSheetByName')
  ```
- **Fix Applied**: Đổi sang `SpreadsheetApp.openById(SPREADSHEET_ID)` với Spreadsheet ID cụ thể.
- **Prevention**: Luôn dùng `openById()` cho standalone GAS projects. Chỉ dùng `getActiveSpreadsheet()` khi script là container-bound (tạo từ menu Extensions trong Google Sheets).
- **Status**: Fixed ✅

---

## [2026-04-18 11:44] — Paste URL thay vì chỉ ID

- **Type**: Agent (Misinterpretation)
- **Severity**: Medium
- **File**: `gas/Code.gs:6`
- **Root Cause**: Hướng dẫn chưa đủ rõ ràng, người dùng paste cả URL (`https://docs.google.com/spreadsheets/d/ID/edit`) thay vì chỉ phần ID.
- **Fix Applied**: Làm rõ hướng dẫn, highlight phần ID cần copy trong URL.
- **Prevention**: Khi hướng dẫn nhập ID/key, luôn chỉ rõ **phần nào** cần copy trong URL, kèm ví dụ cụ thể.
- **Status**: Fixed ✅

---

## [2026-04-18 11:46] — Sheet trống không có headers

- **Type**: Logic
- **Severity**: High
- **File**: `gas/Code.gs:28` (hàm `getSheet`)
- **Root Cause**: Người dùng tạo sẵn 8 sheets nhưng không có headers. Hàm `getSheet()` chỉ kiểm tra sheet tồn tại (→ true) nên bỏ qua bước init headers. `_appendRow()` gọi `getLastColumn()` = 0 → crash.
- **Error Message**:
  ```
  Exception: The number of columns in the range must be at least 1.
  ```
- **Fix Applied**: Thêm `else if (sheet.getLastColumn() === 0)` để init headers khi sheet tồn tại nhưng trống.
- **Prevention**: Luôn kiểm tra **nội dung** sheet (có headers không) chứ không chỉ kiểm tra **sự tồn tại**. Defensive coding: giả định sheet có thể trống dù đã tồn tại.
- **Status**: Fixed ✅

---

## [2026-04-19 19:38] — Vi phạm nguyên tắc SSOC do Hardcode nhiều nơi

- **Type**: Architecture (Technical Debt)
- **Severity**: High
- **Root Cause**: `GAS_URL` và mật khẩu `admin@123` bị hardcode rải rác. Mật khẩu admin nằm trong nhiều file `gas/Code.gs`, `AuthService.gs`, `EmailService.gs`. Các Python script tự động đẩy câu hỏi lại có URL `app_url` cũ rỉ.
- **Fix Applied**: 
  1. Backend: Gom `admin@123` thành hằng số `const DEFAULT_ADMIN_PASSWORD` tại đỉnh `Code.gs`.
  2. Python/Frontend: Tạo cầu nối script Python (`config.py`) parse regex thẳng từ `js/config.js` để cấp URL cho mọi tool nhập liệu.
- **Prevention**: Mọi Endpoint, API_URL, hoặc credentials mặc định PHẢI được định nghĩa ở 1 vị trí (Single Source). 
- **Status**: Fixed ✅

---

## [2026-04-19 21:08] — Router Fallback 404 do Browser Cache

- **Type**: Runtime / Integration Error
- **Severity**: Medium
- **File**: `index.html`, `js/app.js`
- **Root Cause**: Phát triển tính năng mới (Thêm đường dẫn `'/teacher/students'` vào `app.js` và tạo Component `TeacherStudents` bên trong `TeacherPages.js`). Frontend tải lên nhưng khi ấn vào menu bị "văng" ra trang chủ (Index). Lý do là trình duyệt vẫn Cache các tệp JS cũ (bản v1.1). Lúc này Router không tìm thấy đường dẫn mới đã được cache nên tự động trigger 404 Handler -> Redirect về `/`.
- **Fix Applied**: Cập nhật Version Flag (Cache-Busting) trên `index.html` cho các file `<script src="js/...?v=1.2">`. Đặc biệt gắn thêm version flag cho file entry là `js/app.js` (trước đó quên không đánh dấu).
- **Prevention**: Luôn phải tăng biến phiên bản (ví dụ `?v=x.y.z`) bên trong `index.html` của thẻ script sau mỗi lần có bản cập nhật mới về code frontend hoặc liên quan đến danh sách Route.
- **Status**: Fixed ✅

---

*Cập nhật lần cuối: 2026-04-19 21:15 | Format tuân thủ `error-logging.md` rule*
