# Đặc Tả Tính Năng: Hệ Thống Cài Đặt Lưu Động (Admin Settings) ⚙️

## 1. Mục Đích
Trước đây, các cấu hình nhạy cảm (như Mật khẩu Admin) hoặc cấu hình ngoài đều được hard-code hoặc chỉ mang tính chất minh họa (Demo). 
Tính năng này xây dựng một module **Cài đặt (Settings)** thực thụ cho phép Ban quản trị cấu hình nóng các thông số hệ thống và lưu vĩnh viễn vào cơ sở dữ liệu (Supabase), áp dụng ngay lập tức mà không cần sửa code.

## 2. Thông Cố Kỹ Thuật
- **Nền tảng Component**: `AdminSettings.js` (nằm trong `AdminPages.js`).
- **Database Schema**: Sử dụng bảng Key-Value linh hoạt `app_settings` (Supabase).
- **API**: Sử dụng hàm `getSettings()` và `saveSettings(payload)`.

## 3. Các Phân Hệ Cấu Hình Hiện Tại
### 3.1. Cấu hình Tài khoản
- **Mật khẩu Admin**: Thay thế hệ thống Demo, cho phép Admin thiết lập mật khẩu mới. Code sẽ đối chiếu mật khẩu cũ trước khi thay bằng mật khẩu mới (`admin_password`).

### 3.2. Cấu hình Email SMTP
- **Tài khoản SMTP (`smtp_email`)**: Mặc định sử dụng Gmail.
- **Mật khẩu ứng dụng (`smtp_password`)**: Google App Password cấu hình riêng tư phục vụ bảo mật đa lớp.
- **Tên người gửi (`smtp_from_name`)**: Định danh hiển thị trên hộp thư đến của người nhận (vd: `Trợ lý VuiHọc Pro`).

### 3.3. Cấu hình Mẫu Email Động (Email Templates)
Hệ thống cho phép cấu hình độc lập **Tiêu đề (Subject)** và **Nội dung gốc (Body)**.
Hỗ trợ 3 mã nhúng nội dung tự động:
- `{name}`: Tên người dùng.
- `{email}`: Địa chỉ nhận.
- `{code}`: Mã đăng nhập ngẫu nhiên sinh ra bởi Utils của hệ thống.

**Kịch bản hỗ trợ**:
- `tpl_teacher_subject`, `tpl_teacher_body`: Khi tạo mới tài khoản Giáo viên.
- `tpl_student_subject`, `tpl_student_body`: Khi tạo mới tài khoản Học sinh.
- `tpl_reset_subject`, `tpl_reset_body`: Khi cấp phát (Reset) lại mã đăng nhập.

## 4. Đặc tả Giao Diện
Cấu trúc Form chia làm các khối thông minh:
- Thiết kế Modern Layout, viền bo tròn đổ bóng.
- Mật khẩu mã hoá hiển thị dưới dạng chấm tròn (`type="password"`).
- Alert Helper giúp Admin biết cấu hình mẫu tự động cung cấp các tag gì.
- Action Feedback với Toast notification "Lưu thành công!".
