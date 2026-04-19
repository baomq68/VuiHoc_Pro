# Kiến trúc Dữ liệu Định tuyến (SSOC Architecture)

**Dự án**: VuiHọc Pro
**Cập nhật lần cuối**: 2026-04-19

## 1. Định nghĩa Vấn đề
Triết lý SSOC (Single Source Of Code/Configuration) buộc mọi biến môi trường, thông số quan trọng phải nằm ở **MỘT NƠI DUY NHẤT** để tránh việc update bên này bị quên mất ở bên kia (Out-of-sync).

Ở VuiHọc Pro đã xảy ra vấn đề:
- Frontend dùng `js/config.js` lưu `API_URL` của Google Apps Script (GAS).
- Tuy nhiên do tính chất linh hoạt của Python, các script tải tài nguyên (`scripts/`) bị các dev hardcode lại `GAS_URL` riêng, thậm chí là URL của version deploy cũ rích.
- Trong Backend GAS, thay vì sử dụng 1 hằng số cho default credential (tài khoản admin), chuỗi `'admin@123'` bị copy paste 4 lần vào các file khác nhau (`EmailService.gs`, `AuthService.gs`).

## 2. Giải pháp Áp dụng SSOC

### 2.1 Backend (Google Apps Script)
1. Gom toàn bộ thông số cấu hình về `Code.gs` (nơi định tuyến cao nhất của hệ thống).
2. Định nghĩa:
   ```javascript
   const DEFAULT_ADMIN_PASSWORD = 'admin@123';
   ```
3. Toàn bộ logic xét mật khẩu ban đầu và gửi thư thông báo trong hệ sinh thái Apps Script đều tham chiếu chung tham số này. Nếu đổi policy mật khẩu mặc định, chỉ cần đổi ở đỉnh `Code.gs`.

### 2.2 Frontend & Python Orchestration
Do Frontend không có build step (Vanilla JS), `.env` truyền thống không hoạt động. Do đó, `js/config.js` chính thức trở thành trạm phát tín hiệu nguồn (Single Source).
Trình tự:
1. Python truy cập cầu nối `scripts/config.py`.
2. `config.py` đọc cấu trúc RegEx file text của `js/config.js` thu về Regex Match cho value `API_URL`.
3. Tất cả các script upload data tự động import `GAS_URL` được nạp nóng qua cầu nối này. Không còn tình trạng Script lỗi vì quên update URL sau khi redeploy Web App.

## 3. Lợi ích
- Đảm bảo tuân thủ tính rành mạch Technical của hệ thống (Clean Architecture).
- Code đi liền với Runtime, khi update `js/config.js`, toàn bộ hệ sinh thái vệ tinh quanh nó (Deployment Vercel, Python Data Generator) chạy chính xác 100%.
