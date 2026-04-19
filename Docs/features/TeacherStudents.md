# 👤 Tính Năng: Quản Lý Học Sinh (Teacher Module)

## 1. Mục Đích Của Tính Năng
Tính năng này nhằm cho phép **Giáo viên** chủ động kiểm soát và quản lý danh sách học sinh của riêng lớp mình trên nền tảng VuiHọc Pro, từ đó giảm tối đa khối lượng công việc thiết lập tài khoản từ phía Ban Giám Hiệu hoặc Admin hệ thống.

---

## 2. Các Thành Phần Chính

### 2.1. Giao Diện (UI)
- Component nội bộ hệ thống: `TeacherStudents` (nằm chung trong `js/pages/TeacherPages.js`).
- **Sidebar Integration**: Tại menu điều hướng của Teacher, tab **"👤 Học sinh"** mới được hiển thị.
- **Trang Quản Lý `(/teacher/students)`**: 
  - Hiển thị danh sách các học sinh nằm chung lớp được uỷ quyền (xác thực qua `classId` hoặc `teacherId` cá nhân).
  - Thanh công cụ thêm mới: Thêm học sinh (bao gồm Họ tên, Email đại diện của Phụ huynh, và trạng thái).
  - Thanh tác vụ: Bấm để sửa thông tin hoặc bấm chữ "🔄" để Reset mã đăng nhập ngẫu nhiên (generate 6 chars) riêng cho học sinh.

### 2.2. Giao Thức Gọi Backend (Supabase API)
Kết nối với bảng User mặc định trên Postgres nhưng đảm bảo chặn RLS logic / Filter Role:
- **`createUser` API**: Không yêu cầu Admin. Frontend tự động gắn Role `student` và kế thừa `classId` cùng `teacherId` của người khởi tạo để phân cấp cây lớp học (Tree Hierarchy).
- **`updateUser` API**: Bóc tách khoá học, email và trạng thái (`active` / `inactive`). Không cho phép update token/code ngầm ở đây (prevent code change hijacking).
- **`resetCode` API**: Tạo và đẩy ngược mã 6 ký tự ngẫu nhiên, cho phép giáo viên in ra giấy hoặc nhắn bằng Zalo cho học sinh.

---

## 3. Kiến Trúc Luồng Thông Tin (Data Flow)

1. **Giáo viên Đăng nhâp**: Hệ thống giữ `currentUser.classId` vào Session.
2. **Khởi tạo TeacherStudents Component**: Hàm `afterRender()` lấy danh sách từ `getUsers` và Filter in-memory: 
   `users.filter(u => u.role === 'student' && (u.classId === currentUser.classId || u.teacherId === currentUser.id))`
3. **Thao tác thêm học sinh mới**: Model chặn Event onSubmit, đẩy một Object mang Context bảo vệ -> Gọi API -> Nhận lại Code Login và Toast bật khung cảnh báo (success) 5 giây đủ dài để copy Mã đăng nhập.

---

## 4. Chống Rủi Ro / Rào Cản Giao Nhanh RLS 
- Không cho phép Teacher sửa mã Role hoặc leo thang tài khoản (Privilege Escalation sang Role `admin` or `teacher`).
- Các hàm CRUD đã tách bạch, `updateUser` sẽ xoá cứng khoá `{ code }` trước khi Patch để buộc bảo mật.

---
*Tạo ngày: 2026-04-19 | Thuộc phiên bản v1.1.2*
