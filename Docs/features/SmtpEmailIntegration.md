# Đặc Tả Tính Năng: Gửi Email Tự Động (SMTP Integration) 📧

## 1. Mục Đích
Thực thi gửi Email thực tế từ phía bộ duyệt (Frontend) của hệ thống Vui Học Pro mà không dựa vào máy chủ Backend truyền thống để thông báo tới người dùng (Giáo viên, Học sinh) khi tài khoản được tạo hoặc khi mật khẩu/mã đăng nhập bị reset. 

## 2. Thông Cố Kỹ Thuật (Architecture)
Hệ thống sử dụng Client-side SMTP connection (thông qua Proxy an toàn).
- **Thư viện Engine**: `SmtpJS` (Script: `https://smtpjs.com/v3/smtp.js`).
- **Endpoint Giao tiếp**: API Endpoint giả lập `sendEmail` thuộc `api.js`.
- **Database Context**: Các cấu hình (App Password, Cấu hình mail) được rút chắt (fetch) từ bảng `app_settings` trong Supabase.

## 3. Luồng Thực Thi (Workflow)

### Hành động Kích hoạt (Triggers)
Hệ thống tự động kích hoạt tiến trình gửi mail trong màn hình **AdminUsers.js**:
1. `saveUser` (Chế độ tạo mới): Đánh giá phân quyền (`student` hay `teacher`) và kích hoạt gửi mail chào mừng.
2. `resetCode`: Cấp ngẫu nhiên lại mật khẩu, kích hoạt mail gửi đi lấy lại mã.

### Các Bước Xử lý logic
1. Hệ thống fetch `getSettings()` lấy dữ liệu hòm mail gửi, App password hiện hành và các Template ứng với từng Action.
2. Hàm sẽ Replace Realtime (Tìm và thay thế tự động) các cụm token `{name}, {email}, {code}` bằng dữ liệu input của Users.
3. Replace các ký tự tự do (`\n`) thành thẻ HTML `<br>` để nội dung thư không bị mất định dạng khi render hiển thị tại Gmail.
4. Triệu hồi `window.Email.send()` của `SmtpJS` tiến hành gửi với Parameter Payload chi tiết gồm:
    - Host: `smtp.gmail.com`
    - Username & Password (Đã config)
    - To, From, Subject, Body (Đã render).
5. Quá trình trả về báo trạng thái tại Terminal/Console cho Quản trị viên (Dev) theo dõi độc lập.

## 4. Chống Lỗi (Fallback & Constraints)
- Nếu cấu hình Email rỗng, hệ thống sẽ im lặng từ chối bước gửi mail (Trả về Success: False). Quá trình tạo User vẫn thành công nhưng sẽ không bị crash tính năng.
- Lỗi kết nối (Exception/Thư viện kẹt mạng) sẽ được Bẩy (Caught) để tránh gây đứt luồng render bảng dữ liệu của Admin.
