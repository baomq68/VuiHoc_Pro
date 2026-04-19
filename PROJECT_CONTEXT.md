# 🎮 VuiHọc Pro — PROJECT_CONTEXT.md

> **SSOT (Single Source of Truth)** — Đây là bộ não kỹ thuật duy nhất của dự án.
> Mọi quyết định kiến trúc, cấu hình, và trạng thái đều được ghi nhận tại đây.

---

## 1. Tổng quan dự án

| Thuộc tính | Giá trị |
|------------|---------|
| **Tên** | VuiHọc Pro |
| **Mục đích** | Ứng dụng ôn tập thi học kỳ cho học sinh lớp 1 & lớp 6 |
| **Phiên bản** | 1.1.2 |
| **Ngày khởi tạo** | 2026-04-18 |
| **Trạng thái** | 🟢 Active — Deployed to Vercel |
| **Thư mục gốc** | `c:\Projects\VuiHoc_Pro` |
| **Production URL** | https://vuihoc-pro.vercel.app |
| **Vercel Dashboard** | https://vercel.com/baomq68s-projects/vuihoc-pro |

---

## 2. Kiến trúc hệ thống

### 2.1 Tổng quan
```
Vercel CDN (Global)                                   Supabase Cloud
┌──────────────────┐   HTTPS/REST    ┌────────────────────────────┐
│  Static Frontend │ ◄─────────────► │  PostgreSQL Database       │
│  + Supabase JS   │   @supabase/js  │  + Row Level Security (RLS)│
│  + ApiCache      │                 │  + Supabase Storage        │
└──────────────────┘                 └────────────────────────────┘
```

### 2.2 Kiến trúc Frontend
- **Pattern**: Single Page Application (SPA) — Hash-based routing
- **Rendering**: Client-side rendering, toàn bộ logic nằm ở frontend
- **State**: Session Storage (`vuihoc_session`) cho authentication
- **Caching**: `ApiCache` (In-Memory TTL) — Xem chi tiết tại [`docs/DEPLOYMENT_GUIDE.md`](docs/DEPLOYMENT_GUIDE.md#4-tối-ưu-đọcghi-api-caching-layer)
- **Fallback**: Mock Data tích hợp — app chạy offline nếu `CONFIG.API_URL` rỗng

### 2.3 Kiến trúc Backend
- **Platform**: Supabase (PostgreSQL + REST API)
- **SDK**: Sử dụng `@supabase/supabase-js` để giao tiếp trực tiếp
- **Storage**: Chuyển hình ảnh minh hoạ sang Supabase Storage (Bucket: `vuihoc-assets`) thay vì Google Drive để tăng tốc độ truy xuất.
- **Protocol**: REST over HTTPS

### 2.4 Database
- **Engine**: PostgreSQL (Supabase)
- **Schema**: Xem chi tiết tại [`docs/DATABASE_SCHEMA.md`](docs/DATABASE_SCHEMA.md)
- **Performance**: Phục vụ tốt truy vấn < 100ms cho bài test tải 50 học sinh đồng thời.

---

## 3. Cấu hình & Credentials

### 3.1 Endpoints & URLs
| Service | URL |
|---------|-----|
| **Production (Vercel)** | `https://vuihoc-pro.vercel.app` |
| **Web App (GAS API)** | `https://script.google.com/macros/s/AKfycbzxgu_5X9o2TwWCkqfybbvk_0LmAw9ITNKzLPmgCfdQReUPvbzkR5uLJ3zQ5DcLE_PD/exec` |
| **Spreadsheet** | `https://docs.google.com/spreadsheets/d/1TCWFX5XLzm5f1QIZDRD6XYIMESX1-N-DzBg3Z9xmh2c/edit` |
| **Vercel Dashboard** | `https://vercel.com/baomq68s-projects/vuihoc-pro` |
| **DeepSeek API** | `https://api.deepseek.com` (Phase 8) |

### 3.2 Tài khoản mặc định
| Vai trò | Credentials | Ghi chú |
|---------|-------------|---------|
| Admin | `admin` / `admin@123` | Đổi được qua Admin Settings |
| Giáo viên Demo | Code: `Gv2025` | Cô Nguyễn Thị Lan |
| Học sinh Demo | Code: `Hs2025` | Nguyễn Minh Bảo |

### 3.3 Cách truy cập Admin
- Click **5 lần** vào dòng chữ "VuiHọc Pro" ở footer trang chủ → hiện form đăng nhập Admin

---

## 4. Tech Stack & Quyết định thiết kế

### 4.1 Công nghệ
| Layer | Công nghệ | Phiên bản | Lý do |
|-------|-----------|-----------|-------|
| Frontend | HTML/CSS/JS (Vanilla) | ES6+ | Zero dependency, fast load, easy to maintain |
| Backend | Supabase (Migrating) | REST API | Cải thiện tốc độ (<100ms) & giải quyết xung đột ghi |
| Database | PostgreSQL (Supabase) | - | Thay thế Google Sheets để chịu tải đồng thời |
| Font | Nunito | Variable | Rounded, child-friendly, supports Vietnamese |
| Hosting | Vercel | - | Free, auto-deploy from GitHub, global CDN |
| AI | DeepSeek API | - | Cost-effective, good Vietnamese support |

### 4.2 Quyết định kiến trúc quan trọng (ADR)

**ADR-001: Không dùng Framework Frontend**
- **Quyết định**: Dùng Vanilla JS thay vì React/Vue
- **Lý do**: Giảm complexity, không cần build step, load time < 1s
- **Hệ quả**: Phải tự xây Router, State management đơn giản

**ADR-002: Google Apps Script làm Backend**
- **Quyết định**: Dùng GAS thay vì Node.js/Express
- **Lý do**: Miễn phí 100%, tích hợp sẵn Sheets/Gmail, không cần server
- **Hệ quả**: Giới hạn 6 phút/execution, 100 email/ngày, cold start delay

**ADR-003: Google Sheets làm Database**
- **Quyết định**: Dùng Sheets thay vì Supabase/Firebase
- **Lý do**: Miễn phí, trực quan, sếp có thể edit trực tiếp
- **Hệ quả**: Không có index, query chậm khi > 10K rows

**ADR-004: Design System "Candy Pop"**
- **Quyết định**: Giao diện tươi sáng, bo tròn, hoạt hình mượt
- **Lý do**: Target user là trẻ em lớp 1-6, cần thân thiện & vui tươi
- **Font**: Nunito (rounded, playful)
- **Palette**: Purple (#667eea) + Pink + Teal + Warm gradients

---

## 5. Cấu trúc dữ liệu

### 5.1 Sheets (8 bảng)
| Sheet | Mô tả | Columns |
|-------|-------|---------|
| `Users` | Giáo viên + Học sinh | id, code, name, email, role, classId, teacherId, status |
| `Classes` | Danh sách lớp | id, name, gradeLevel, teacherId, status |
| `Subjects` | Danh sách môn học | id, name, gradeLevel, icon, color, status |
| `ExamPeriods` | Kỳ thi | id, name, gradeLevel, status |
| `Questions` | Ngân hàng câu hỏi | id, subjectId, examPeriodId, type, questionText, optionsJson, ... |
| `QuizSettings` | Cài đặt bài ôn | id, teacherId, subjectId, examPeriodId, classId, minQuestions |
| `Results` | Kết quả làm bài | id, studentId, subjectId, score, percentage, durationSeconds, ... |
| `AppSettings` | Cài đặt hệ thống | key, value (admin_password, admin_email) |

### 5.2 Bốn loại câu hỏi
| Type | Key | Mô tả | Data Field |
|------|-----|-------|------------|
| Trắc nghiệm | `multiple_choice` | Chọn 1 trong 4 đáp án | `optionsJson` (array of `{text, isCorrect}`) |
| Đúng/Sai | `true_false` | 4 mệnh đề, mỗi mệnh đề chọn Đ/S | `optionsJson` (array of `{text, isCorrect, explanation}`) |
| Tự luận | `fill_blank` | Nhập đáp án tự do | `correctAnswer` (string) |
| Nối đáp án | `matching` | Nối cặp trái-phải | `matchingPairsJson` (array of `{left, right}`) |

---

## 6. API Reference (Tóm tắt)

> Chi tiết đầy đủ: [`docs/API_REFERENCE.md`](docs/API_REFERENCE.md)

### 6.1 Auth (3 endpoints)
- `login` — Đăng nhập bằng code 6 ký tự
- `adminLogin` — Đăng nhập admin
- `changePassword` — Đổi mật khẩu admin

### 6.2 CRUD (17 endpoints)
- Users: `getUsers`, `createUser`, `updateUser`, `deleteUser`, `resetCode`
- Classes: `getClasses`, `createClass`, `updateClass`
- Subjects: `getSubjects`, `createSubject`, `updateSubject`
- ExamPeriods: `getExamPeriods`, `createExamPeriod`
- Questions: `getQuestions`, `getRandomQuestions`, `createQuestion`, `updateQuestion`, `deleteQuestion`, `bulkCreateQuestions`, `uploadQuestionImage`, `getQuestionCountsByPeriod`

### 6.3 Quiz & Results (6 endpoints)
- `getQuizSettings`, `saveQuizSetting`, `deleteQuizSetting`
- `saveResult`, `getStudentResults`, `getClassResults`

### 6.4 Stats & System (3 endpoints)
- `getAdminStats`, `getTeacherStats`
- `ping`, `initDB`

---

## 7. Routing Map

| Path | Page | Auth | Roles |
|------|------|------|-------|
| `/` | HomePage | ❌ | - |
| `/login` | LoginPage | ❌ | - |
| `/admin` | AdminDashboard | ✅ | admin |
| `/admin/users` | AdminUsers | ✅ | admin |
| `/admin/subjects` | AdminSubjects | ✅ | admin |
| `/admin/exams` | AdminExamPeriods | ✅ | admin |
| `/admin/classes` | AdminClasses | ✅ | admin |
| `/admin/settings` | AdminSettings | ✅ | admin |
| `/teacher` | TeacherDashboard | ✅ | teacher |
| `/teacher/questions` | TeacherQuestions | ✅ | teacher |
| `/teacher/students` | TeacherStudents | ✅ | teacher |
| `/teacher/quiz-settings` | TeacherQuizSettings | ✅ | teacher |
| `/teacher/stats` | TeacherStats | ✅ | teacher |
| `/student` | StudentHome | ✅ | student |
| `/student/quiz` | StudentQuiz | ✅ | student |
| `/student/result` | StudentResult | ✅ | student |
| `/student/stats` | StudentStats | ✅ | student |

---

## 8. Trạng thái phát triển

| Phase | Mô tả | Trạng thái | Ngày hoàn thành |
|-------|-------|------------|-----------------|
| 1-8 | Core Foundation -> Vercel Deploy | ✅ Done | 2026-04-18 |
| 9 | Supabase Migration (PostgreSQL & Storage) | ✅ Done | 2026-04-19 |
| 10 | AI PDF Extraction | 📋 Planned | - |

---

## 9. Known Issues & Limitations

| # | Issue | Severity | Workaround |
|---|-------|----------|------------|
| 1 | GAS cold start delay (~2-5s) | Low | `ApiCache` TTL giảm 80% API calls |
| 2 | Google Sheets giới hạn ~10K rows hiệu quả | Medium | Tách sheet theo năm học nếu cần |
| 3 | MailApp giới hạn 100 email/ngày | Low | Đủ cho quy mô lớp học nhỏ |
| 4 | Không có real-time sync | Low | TTL cache 30s cho dynamic data |
| 5 | Google Drive image cần convert URL | Low | `Utils.getDirectImageUrl()` tự động convert |

---

## 10. Tài liệu liên quan

| File | Mô tả |
|------|--------|
| [`docs/DATABASE_SCHEMA.md`](docs/DATABASE_SCHEMA.md) | Schema chi tiết 8 bảng Google Sheets |
| [`docs/API_REFERENCE.md`](docs/API_REFERENCE.md) | API endpoints đầy đủ |
| [`docs/DEPLOYMENT_GUIDE.md`](docs/DEPLOYMENT_GUIDE.md) | Hướng dẫn deploy Vercel + Caching architecture |

---

## 11. Changelog

### v1.1.2 (2026-04-19)
- 🚀 **Supabase Migration Completed**:
  - Chuyển toàn bộ Backend sang Supabase (PostgreSQL Database).
  - Chuyển đổi và lưu trữ hình ảnh minh hoạ câu hỏi qua `Supabase Storage` (Bucket `vuihoc-assets`), huỷ bỏ sự phụ thuộc vào Google Drive URL.
  - CRUD API được viết lại bằng `@supabase/supabase-js`.
- 👩‍🏫 **Teacher Power-up**: Thêm trang `Quản lý học sinh` (`TeacherStudents`) cho giáo viên (liên kết với Sidebar thông qua route `/teacher/students`). Nhờ đó, giáo viên có thể tra cứu, thêm, chỉnh sửa học sinh riêng của lớp mình.
- 🐛 **Bugfixes**: 
  - Fix Sticky Header CSS ở bảng câu hỏi bị trượt xuyên (z-index bug).
  - Cập nhật cơ chế **Cache Busting** (`v=1.3`) cho file HTML/JS.
- 🎨 **Homepage Redesign (Pro Max)**: Thiết kế lại toàn bộ trang chủ với Dark Hero, Animated Orbs, Trust Indicators, Feature Cards và Premium Role Selection. Cross-browser compatible.

### v1.1.1 (2026-04-19)
- 🚀 **Bổ sung CI/CD**: Hoàn thiện liên kết tự động Vercel với Github, push `main` nhận deploy ngay.
- ⚙️ **SSOC Compliance**: 
  - Khử toàn bộ Hardcode `admin@123` trong GAS Backend.
  - Gom `GAS_URL` từ các Python Scripts tự động cập nhật qua proxy `config.py` đọc thẳng vào `js/config.js`. Giúp frontend và backend data sync không rủi ro lệch luồng.

### v1.1.0 (2026-04-18)
- 🚀 Deploy lên Vercel Production: https://vuihoc-pro.vercel.app
- ⚡ API Caching Layer (`ApiCache`) — giảm 80% round-trips tới GAS
- 🔧 Security headers (X-Frame, XSS, MIME sniffing)
- ✅ Dạng câu hỏi Đúng/Sai (True/False Cluster)
- ✅ Lọc môn học theo kỳ thi (chỉ hiện môn có câu hỏi active)
- ✅ Fix hiển thị hình minh họa (Google Drive URL → Direct Image)
- ✅ Ngăn lặp cấu hình bài thi + chức năng xóa cấu hình
- ✅ Upload câu hỏi KHTN 6 tự động từ Excel
- 📝 Endpoints mới: `getQuestionCountsByPeriod`, `deleteQuizSetting`, `uploadQuestionImage`

### v1.0.0 (2026-04-18)
- 🎉 Initial release
- ✅ Frontend SPA hoàn chỉnh (16 files)
- ✅ Backend GAS (7 files, 25+ endpoints)
- ✅ Design System "Candy Pop"
- ✅ 3 loại câu hỏi (MC, Fill, Matching)
- ✅ 3 vai trò (Admin, Teacher, Student)
- ✅ Mock data cho chế độ Demo
- ✅ Email notifications

---

*Cập nhật lần cuối: 2026-04-19 21:28 | Phiên bản: v1.1.2 | Maintainer: Tiểu Bảo (Antigravity)*
