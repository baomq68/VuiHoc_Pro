# 🔧 VuiHọc Pro — Hướng dẫn Cài đặt (Supabase Edition)

> Việc cài đặt bây giờ hoàn toàn dựa trên quy trình Supabase (PostgreSQL Cloud) và Vercel (Hosting).

---

## Yêu cầu tiên quyết

- Node.js (phiên bản v18 trở lên)
- Git bash / Command line tool
- Tài khoản [Supabase](https://supabase.com/)
- Tài khoản Vercel hoặc Github

---

## Bước 1: Khởi tạo Database Supabase

1. Đăng nhập Supabase và tạo một **Project mới**.
2. Lấy thông tin Credentials:
   - Đi tới **Project Settings** -> **API**.
   - Lấy `Project URL` và khóa `anon` (public key).

## Bước 2: Thiết lập Schema (Tables & Policies)

1. Sử dụng SQL Editor trên Supabase Dashboard.
2. Thiết lập Schema tuân theo cấu trúc đã quy hoạch ở `DATABASE_SCHEMA.md` hoặc dùng Database Dump API (nếu có).
3. Đảm bảo bạn đã kích hoạt [Row Level Security (RLS)](https://supabase.com/docs/guides/auth/row-level-security) để bảo vệ bảng Users, AppSettings, vì hiện tại Public Key được expose trên Client.

## Bước 3: Tạo Bucket lưu trữ ảnh/audio (Storage)

1. Trong menu Supabase Dashboard, mục **Storage**, bấm **Create a new Bucket**.
2. Đặt tên Bucket là `vuihoc-assets`.
3. Hãy **Make Public** bucket này để học sinh có thể thấy ảnh đề thi / audio mà không cần JWT Token.
4. (Tuỳ chọn) Gán MIME type support giới hạn cho Image (`image/*`) & Audio (`audio/*`).

## Bước 4: Cấu hình môi trường VuiHọc Pro (Frontend)

1. Mở file `js/config.js` để cập nhật Constants:
   ```javascript
   const CONFIG = {
     SUPABASE_URL: 'https://[ID].supabase.co',
     SUPABASE_ANON_KEY: 'eyJ...',
     // ...
   };
   ```

## Bước 5: Build và Deploy Frontend trên Vercel

1. Đẩy repo nội trang SPA này lên Github cá nhân của bạn.
2. Đăng nhập Vercel -> Add New Project -> Import Repository.
3. Root config giữ nguyên (không cần Framework, là HTML tĩnh).
4. Khai báo **Environment Variables** (`SUPABASE_URL`, `SUPABASE_ANON_KEY`) trên Vercel nếu bạn đã tách chúng khỏi `config.js` (Khuyên dùng để bảo mật cho bản Pro).
5. Click **Deploy**.

---
*Cập nhật theo kiến trúc Supabase Migration - 2026-04-22*
