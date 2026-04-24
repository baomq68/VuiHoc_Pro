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

## [2026-04-22 16:05] — Lỗ hổng bảo mật lưu Mật khẩu Admin dưới dạng Plaintext

- **Type**: Security
- **Severity**: Critical
- **File**: `js/api.js:154`, `js/utils.js:17`
- **Root Cause**: Database và mã nguồn đang lưu trữ/so sánh mật khẩu quản trị nguyên bản (plaintext), tạo rủi ro cực lớn nếu lộ lọt dữ liệu hoặc mã nguồn.
- **Error Message**: Gần như không có lỗi chức năng, nhưng vi phạm Rule `[security.md]` nghiêm trọng.
- **Fix Applied**: 
  - Bổ sung hàm băm mật khẩu `Utils.hashPassword()` sử dụng chuẩn mã hóa SHA-256 từ `crypto.subtle`.
  - Nâng cấp `adminLogin` và `changeAdminPassword` để so sánh mã băm (hash). 
  - Xây dựng luồng **Auto-migration (Chuyển đổi tự động)** cực nhạy: Khi Admin đăng nhập bằng mật khẩu cũ chưa mã hóa, hệ thống kiểm tra chuỗi có phải 64 ký tự hex hay không. Nếu không, nó sẽ so sánh dạng plaintext, đăng nhập thành công và **NGAY LẬP TỨC** mã hóa mật khẩu này đẩy thẳng lên Supabase, xóa sạch dấu vết plaintext. Xóa block API lọt lỗ hổng `changePassword` thừa thãi.
- **Prevention**: Không bao giờ so sánh hoặc lưu plaintext password. Web Client có thể dùng `Web Crypto API` thay thế cho Bcrypt/Argon2 vốn chuyên trị ở phía Nodejs Backend.
- **Status**: Fixed & Secured 🛡️

---

## [2026-04-22 15:58] — Stale Cache khi Reset Code người dùng

- **Type**: Logic
- **Severity**: Medium
- **File**: `js/api.js:64`
- **Root Cause**: Hàm `resetCode` thực hiện cập nhật CSDL thành công nhưng chưa được khai báo trong `_invalidationMap` của lớp `ApiCache`. Hậu quả là sau khi gọi `afterRender()` để load lại danh sách, ứng dụng vẫn hiển thị `getUsers` cache cũ thay vì nhận mã số mới.
- **Error Message**: (Không có lỗi console) Nút được bấm, popup xác nhận thành công nhưng UI không cập nhật dữ liệu.
- **Fix Applied**: Thêm cấu hình `resetCode: ['getUsers']` vào `_invalidationMap` để xóa cache sau khi reset.
- **Prevention**: Mỗi khi viết API mới có tính chất "Write" (thêm, sửa, xóa), **tuyệt đối không quên** thêm định nghĩa xóa bộ đệm cho các API "Read" tương ứng trong `_invalidationMap`.
- **Status**: Fixed ✅

---

## [2026-04-22 14:45] — RLS bật nhưng chưa có Policy → Data trống

- **Type**: Integration
- **Severity**: Critical
- **File**: Supabase Dashboard → Tables `users`, `app_settings`
- **Root Cause**: Bật Row Level Security (RLS) trên bảng `users` và `app_settings` nhưng **chưa tạo bất kỳ Policy nào**. Khi RLS enabled mà không có policy → Supabase chặn 100% truy cập từ `anon` key → frontend nhận mảng rỗng `[]` thay vì danh sách thực tế.
- **Error Message**: Không có lỗi rõ ràng — API trả về `[]` (empty array), code chạy bình thường nhưng dữ liệu rỗng.
- **Fix Applied**: Tạo migration `002_rls_policies.sql` với 7 policies cho phép `anon` truy cập SELECT/INSERT/UPDATE/DELETE trên 2 bảng.
- **Prevention**: 
  1. Khi bật RLS trên bất kỳ bảng nào, **PHẢI tạo policy** ngay lập tức.
  2. Kiểm tra Supabase Dashboard — bảng nào có icon 🛡️ mà không có "UNRESTRICTED" = đang bị chặn.
  3. Thêm phần RLS status vào `DATABASE_SCHEMA.md` để theo dõi.
- **Status**: Fixed ✅

---

## [2026-04-22 14:07] — gradeLevel.includes() crash khi giá trị null

- **Type**: Runtime (TypeError)
- **Severity**: High
- **File**: `js/pages/AdminPages.js:519`
- **Root Cause**: Dòng `s.gradeLevel.includes('Khối')` gọi `.includes()` trực tiếp trên `gradeLevel` mà không kiểm tra null/undefined. Khi Supabase trả về `null` cho cột này → **TypeError** → crash toàn bộ `.map()` render → trang Môn học trắng.
- **Error Message**:
  ```
  TypeError: Cannot read properties of null (reading 'includes')
  ```
- **Fix Applied**: Bọc bằng `String(s.gradeLevel || '').includes(...)` để defensive coding.
- **Prevention**: **Luôn defensive coding** khi truy cập property từ dữ liệu database. Dùng `String(x || '')` hoặc optional chaining `x?.includes()` trước khi gọi method trên string.
- **Status**: Fixed ✅

---

## [2026-04-24 15:15] — Lỗi Cú pháp & Caching khiến Module không Load

- **Type**: Agent Error (Misinterpretation & Execution)
- **Severity**: High
- **File**: `js/pages/TeacherPages.js`, `index.html`
- **Root Cause**: 
  1. Ban đầu, có một lỗi cú pháp (SyntaxError: Invalid regex flags do thiếu escape) ở file `TeacherPages.js`. Do JS Parser dừng lại, object `TeacherDashboard` không bao giờ được khởi tạo.
  2. Dù đã sửa mã nguồn `TeacherPages.js` trên đĩa, nhưng Agent quên không cập nhật tham số version (`?v=1.2.5` -> `?v=1.2.6`) trong `index.html`. Trình duyệt đã cache phiên bản lỗi nên kết quả chạy thực tế vẫn là báo lỗi `TeacherDashboard is not defined`.
- **Error Message**: 
  ```javascript
  Router error: ReferenceError: TeacherDashboard is not defined
  ```
- **Fix Applied**: 
  1. Sửa dấu escape Regex (`\\/` thành `\/`) trong `TeacherPages.js`.
  2. Tăng số version (Cache-Busting) cho tất cả các script trong `index.html` lên `?v=1.2.6`.
- **Prevention**: Khi fix bất kỳ lỗi Javascript tĩnh nào được load qua thẻ `<script>`, PHẢI luôn thay đổi/cập nhật query version `?v=xxx` trong file HTML để trình duyệt chịu tải lại mã mới.
- **Status**: Fixed ✅

---

*Cập nhật lần cuối: 2026-04-24 15:15 | Format tuân thủ `error-logging.md` rule*
