# 📘 ĐẶC TẢ TÍNH NĂNG: Tích hợp Supabase (PostgreSQL)

> **Phân hệ:** Database Architecture
> **Người thực hiện:** Tiểu Bảo
> **Tình trạng:** 🚧 Đang triển khai (Quy trình Live Documentation)

## 1. Tầm nhìn kiến trúc mới
Dự án VuiHọc Pro cần thời gian phản hồi API ngay lập tức cho mục tiêu thi cử đồng thời của học sinh (tránh việc ấn Nạp Bài xong chèn nhau bị lỗi trên Google Sheets). Nền tảng được chọn là **Supabase (Dịch vụ quản trị DB mã nguồn mở Free 100%)** đóng vai trò là SSOT cho toàn bộ Users, Questions và Results.

Do tuân thủ kiến trúc Vanilla JS (**ADR-001**), dự án sẽ gọi Supabase JavaScript Client theo đường link CDN, không sử dụng lệnh NPM Install.

---

## 2. Bảng Schema SQL (Mapping từ Google Sheets)

Trong Supabase, chúng ta chỉ cần chạy duy nhất khối lệnh SQL sau để khởi tạo không gian DB:

```sql
-- 1. Classes Table
CREATE TABLE public.classes (
    id text primary key,
    name text not null,
    "gradeLevel" integer not null,
    "teacherId" text,
    status text default 'active' check (status in ('active', 'inactive')),
    "createdAt" timestamp with time zone default timezone('utc'::text, now())
);

-- 2. Users Table
CREATE TABLE public.users (
    id text primary key default gen_random_uuid()::text,
    code text unique not null,
    name text not null,
    email text,
    role text not null check (role in ('teacher', 'student')),
    "classId" text references public.classes(id),
    "teacherId" text,
    status text default 'active' check (status in ('active', 'inactive')),
    "createdAt" timestamp with time zone default timezone('utc'::text, now())
);

-- 3. Subjects Table
CREATE TABLE public.subjects (
    id text primary key,
    name text not null,
    "gradeLevel" integer not null,
    icon text,
    color text,
    status text default 'active',
    "createdAt" timestamp with time zone default timezone('utc'::text, now())
);

-- 4. ExamPeriods Table
CREATE TABLE public.exam_periods (
    id text primary key,
    name text not null,
    "gradeLevel" integer not null,
    status text default 'active',
    "createdAt" timestamp with time zone default timezone('utc'::text, now())
);

-- 5. Questions Table
CREATE TABLE public.questions (
    id text primary key default gen_random_uuid()::text,
    "subjectId" text references public.subjects(id),
    "examPeriodId" text references public.exam_periods(id),
    "teacherId" text references public.users(id),
    type text not null,
    "questionText" text not null,
    "questionImage" text,
    "optionsJson" jsonb,
    "correctAnswer" text,
    "matchingPairsJson" jsonb,
    explanation text,
    hint text,
    difficulty text default 'medium',
    status text default 'active',
    "createdAt" timestamp with time zone default timezone('utc'::text, now())
);

-- 6. QuizSettings Table
CREATE TABLE public.quiz_settings (
    id text primary key default gen_random_uuid()::text,
    "teacherId" text references public.users(id),
    "subjectId" text references public.subjects(id),
    "examPeriodId" text references public.exam_periods(id),
    "classId" text references public.classes(id),
    "minQuestions" integer not null,
    "createdAt" timestamp with time zone default timezone('utc'::text, now())
);

-- 7. Results Table
CREATE TABLE public.results (
    id text primary key default gen_random_uuid()::text,
    "studentId" text references public.users(id),
    "studentName" text not null,
    "subjectId" text references public.subjects(id),
    "subjectName" text not null,
    "examPeriodId" text references public.exam_periods(id),
    "classId" text references public.classes(id),
    date date not null,
    "durationSeconds" integer not null,
    "totalQuestions" integer not null,
    "correctCount" integer not null,
    "wrongCount" integer not null,
    score numeric(4,2) not null,
    percentage numeric(5,2) not null,
    "createdAt" timestamp with time zone default timezone('utc'::text, now())
);

-- 8. AppSettings Table
CREATE TABLE public.app_settings (
    key text primary key,
    value text not null,
    "updatedAt" timestamp with time zone default timezone('utc'::text, now())
);

-- Insert Default Admin Data
INSERT INTO public.app_settings (key, value) VALUES 
('admin_password', 'admin@123'),
('admin_email', 'admin@vuihoc.pro');
```

---

## 3. Quản trị Rủi ro Tích hợp

| Nguy cơ | Điểm kiểm duyệt | Action |
| --- | --- | --- |
| Lộ `SUPABASE_ANON_KEY` | Supabase Anon Key vốn sinh ra để lộ diện trên Client (Front-end Vanilla JS). | Bật Row Level Security (RLS) để chỉ Client có quyền `Select` / `Insert` tuỳ theo cấu hình, hoặc tắt đi nếu không lo vì đã có mã xác thực app-level tự đóng gói. |
| Fetch Cache trên Vercel cũ | Logic cũ trong frontend có caching (nhớ ID GAS). | Phải xóa cache cũ hoặc bypass hoàn toàn layer ApiCache nếu Supabase chịu tải tốt mà gọi dưới 100ms. |
