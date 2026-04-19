# 🚀 LẬP KẾ HOẠCH: Chuyển đổi Database VuiHọc Pro sang Supabase

> **Ngày lập:** 2026-04-19
> **Mục tiêu:** Tối ưu hóa API Response time (<100ms) và tránh xung đột khi lưu dữ liệu đồng thời ở file Google Sheets bằng cách sử dụng Supabase (PostgreSQL) thông qua JS CDN.

---

## 🎯 Giai đoạn 1: Chuẩn bị Cấu trúc & Môi trường (Preparation)
- [ ] Tham chiếu bảng thiết kế SQL (Lấy từ `docs/features/supabase_integration.md`).
- [ ] Đăng ký / Đăng nhập dự án Supabase mới (Bậc Free).
- [ ] Chạy lệnh tạo bảng (SQL Editor) trong Supabase để tái tạo cấu trúc 8 bảng dữ liệu hiện tại của Google Sheets.
- [ ] Lưu lại `SUPABASE_URL` và `SUPABASE_ANON_KEY`.
- [ ] *(Tùy chọn)* Export CSV các bảng hiện tại từ Google Sheets và Import vào Supabase để giữ nguyên dữ liệu gốc cho học sinh và giáo viên.

## 🛠️ Giai đoạn 2: Cập nhật Cấu hình (Configuration Updates)
- [ ] Thêm Supabase CDN vào cuối thẻ `<head>` của file `index.html`:
  ```html
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
  ```
- [ ] Sửa file `js/config.js`: Bổ sung biến cho Supabase config song song hoặc thay thế `GAS_URL`.
- [ ] Khởi tạo Supabase client trong code: `window.supabase = supabase.createClient(...)`.

## 🔄 Giai đoạn 3: Viết lại API Logic (`js/api.js`)
File này hiện đang là trung tâm giao tiếp với GAS. Ta cần ghi đè các hàm sau để bốc dữ liệu từ Supabase Database bằng SDK thay vì `fetch(GAS_URL)`:
- [ ] **Auth**: `login`, `adminLogin`.
- [ ] **CRUD App Data**: `getUsers`, `getSubjects`, `getClasses`, `getQuestions`.
- [ ] **Write Action**: `saveResult`, `saveQuizSetting`.
- [ ] **Admin Logic**: Các hàm update/delete.
*Chú ý: Không dùng React/NPM để giữ nguyên chuẩn kiến trúc ADR-001 (Thiết kế Zero Dependency Build).*

## 🧪 Giai đoạn 4: Kiểm thử (Testing)
- [ ] Đăng nhập bằng `admin` (đọc từ bảng AppSettings của Supabase hoặc file config cứng).
- [ ] Giáo viên có thể xem lớp, giao bài tập (QuizSettings).
- [ ] Học sinh nộp bài, điểm ghi vào `Results` trên PostgreSQL trơn tru, không báo delay.

## 🚀 Giai đoạn 5: Phát hành & Dọn dẹp (Deployment)
- [ ] Commit code lên branch `main` để Vercel Auto-deploy.
- [ ] Cập nhật toàn bộ file tài liệu để deprecated hoàn toàn Google Apps Script.
- [ ] Freeze / Archive GAS script (Không xóa bỏ hoàn toàn nếu cần làm hệ thống mail sau này).
