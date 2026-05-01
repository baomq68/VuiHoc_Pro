# 🎮 VuiHọc Pro — PROJECT_CONTEXT.md

> **SSOT (Single Source of Truth)** — Đây là bộ não kỹ thuật duy nhất của dự án.
> Mọi quyết định kiến trúc, cấu hình, và trạng thái đều được ghi nhận tại đây.

---

## 1. Tổng quan dự án

| Thuộc tính | Giá trị |
|------------|---------|
| **Tên** | VuiHọc Pro |
| **Mục đích** | Ứng dụng ôn tập thi học kỳ cho học sinh tiểu học & THCS |
| **Phiên bản** | v1.2.6 |
| **Ngày cập nhật** | 2026-05-01 |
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
- **Storage**: Supabase Storage (Bucket: `vuihoc-assets`) cho hình ảnh, audio, video. Subfolders: `questions/`, `audio/`, `video/`.
- **Media Support**: Hỗ trợ đa nguồn media (Google Drive, YouTube, OneDrive) + upload trực tiếp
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
| **Supabase Project** | `https://uvtdnzzuicccomjytcxb.supabase.co` |
| **Spreadsheet** | `https://docs.google.com/spreadsheets/d/1TCWFX5XLzm5f1QIZDRD6XYIMESX1-N-DzBg3Z9xmh2c/edit` |
| **Vercel Dashboard** | `https://vercel.com/baomq68s-projects/vuihoc-pro` |
| **DeepSeek API** | `https://api.deepseek.com` (Phase 8) |

### 3.2 Cách truy cập Admin
- Click **5 lần** vào dòng chữ "VuiHọc Pro" ở footer trang chủ → hiện form đăng nhập Admin

---

## 4. Tech Stack & Quyết định thiết kế

### 4.1 Công nghệ
| Layer | Công nghệ | Phiên bản | Lý do |
|-------|-----------|-----------|-------|
| Frontend | HTML/CSS/JS (Vanilla) | ES6+ | Zero dependency, fast load, easy to maintain |
| Backend | Supabase PostgreSQL | API SDK | Cải thiện tốc độ (<50ms) & giải quyết hoàn toàn xung đột ghi |
| Database | PostgreSQL (Supabase) | - | Máy chủ chính thay thế di sản Google Sheets |
| Font | Nunito | Variable | Rounded, child-friendly, supports Vietnamese |
| Hosting | Vercel | - | Free, auto-deploy from GitHub, global CDN |
| AI | DeepSeek API | - | Cost-effective, good Vietnamese support |

### 4.2 Quyết định kiến trúc quan trọng (ADR)

**ADR-001: Không dùng Framework Frontend**
- **Quyết định**: Dùng Vanilla JS thay vì React/Vue
- **Lý do**: Giảm complexity, không cần build step, load time < 1s
- **Hệ quả**: Phải tự xây Router, State management đơn giản

**ADR-002: Backend = Supabase**
- **Quyết định**: Sử dụng Supabase PostgreSQL thay vì GAS
- **Lý do**: Khắc phục triệt để tình trạng Cold Start Delay (5s) của GAS, hỗ trợ xử lý hàng chục kết nối đồng thời với tốc độ truy vấn < 50ms.
- **Hệ quả**: Bỏ ApiCache do Supabase đã đủ nhanh. Code được refactor bằng `@supabase/supabase-js`.

**ADR-003: Supabase Storage cho Media**
- **Quyết định**: Lưu ảnh câu hỏi (`questionImage`) qua Supabase Storage (Bucket: `vuihoc-assets`) thay vì GDive.
- **Lý do**: Không bị lỗi CORS, tốc độ tải ảnh gốc cực nhanh.
- **Hệ quả**: Hàm upload file được tích hợp thẳng vào api.js.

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
| 11 | Nhóm Câu hỏi & Đa phương tiện (Audio/Video) | ✅ Done | 2026-04-22 |
| 10 | AI PDF Extraction | 📋 Planned | - |

---

## 9. Known Issues & Limitations

| # | Issue | Severity | Workaround |
|---|-------|----------|------------|
| 1 | Supabase Free Tier Limits | Low | Tối đa 500MB DB và 1GB Storage — dư dùng cho quy mô 1 cụm trường học. |
| 2 | Không có real-time sync | Low | Không cần thiết do các kỳ thi update không đòi hỏi realtime, reload trang mới thấy KQ mới. |

---

## 10. Tài liệu liên quan

| File | Mô tả |
|------|--------|
| [`docs/DATABASE_SCHEMA.md`](docs/DATABASE_SCHEMA.md) | Schema chi tiết 8 bảng (PostgreSQL) |
| [`docs/API_REFERENCE.md`](docs/API_REFERENCE.md) | API endpoints đầy đủ |
| [`docs/DEPLOYMENT_GUIDE.md`](docs/DEPLOYMENT_GUIDE.md) | Hướng dẫn deploy Vercel + Caching architecture |
| [`docs/features/QuestionGroupsMedia.md`](docs/features/QuestionGroupsMedia.md) | Tài liệu tính năng Nhóm câu hỏi & Đa phương tiện |

---

## 11. Changelog

### v1.2.6 (2026-05-01)
- 📋 **Nâng cấp Nhóm Câu hỏi (Group Questions)**: Bổ sung khả năng thêm câu hỏi con dạng "Đúng/Sai" (True/False) vào Nhóm câu hỏi chùm bên cạnh dạng "Trắc nghiệm nhiều lựa chọn". Giao diện tạo câu hỏi con được nâng cấp với Dropdown chọn loại câu hỏi và form điền mệnh đề Đúng/Sai trực quan bằng Toggle Switches chuẩn Pro Max UI. Cập nhật cơ chế trích xuất dữ liệu `saveQuestionGroup` để phân tích chuẩn xác loại câu hỏi.
- 📖 **Live Documentation**: Bổ sung tài liệu đặc tả `TrueFalseGroupQuestion.md` vào hệ thống.

### v1.2.5 (2026-04-24)
- 📖 **In-App Guide**: Bổ sung tính năng Xem Hướng dẫn sử dụng trực tiếp trên Dashboard Giáo viên. Sử dụng `marked.js` để render markdown thành giao diện thân thiện (Candy Pop/Pro Max UI), giúp giáo viên dễ dàng tra cứu cách dùng hệ thống.
- ⚙️ **System**: Cập nhật phiên bản Cache Busting hệ thống lên 1.2.5.

### v1.2.3 (2026-04-22)
- 🎨 **Đồng bộ hóa UI/UX**: 
  - Tích hợp tính năng Upload File/Dán Link Đa phương tiện từ Form Câu hỏi đơn sang Form Tạo nhóm câu hỏi.
  - Cập nhật giao diện tuỳ chọn trả lời của Câu hỏi đơn (trắc nghiệm) sang dạng danh sách nhỏ gọn (compact) và linh hoạt thêm/xoá giống như tuỳ chọn của Câu hỏi nhóm.

### v1.2.2 (2026-04-22)
- 🐛 **Sửa lỗi API**: Cập nhật logic đổi tên biến `options` sang `optionsJson` khi tạo câu hỏi và nhóm câu hỏi để tương thích với Supabase Schema.
- 🎨 **Cải thiện UI/UX Pro Max**: Di chuyển nút "+ Thêm câu hỏi con" xuống cuối danh sách trong Modal tạo nhóm câu hỏi. Cho phép giáo viên Thêm/Xóa số lượng đáp án linh hoạt thay vì cố định 4 lựa chọn.

### v1.2.1 (2026-04-22)
- 🔒 **Bảo mật**: Nâng cấp hệ thống lưu trữ mật khẩu Admin. Áp dụng chuẩn mã hóa SHA-256 qua tệp tiện ích `Utils.hashPassword` (Web Crypto API) thay vì nguyên bản văn bản rõ (plain-text). Cập nhật cơ chế đăng nhập, thay đổi tính năng tự động di cư mã hóa (auto-migration) cho quản trị. 
- 📧 **Migration: SmtpJS sang EmailJS**:  
  - Loại bỏ hoàn toàn script `smtpjs` (kết nối CDN) bị lỗi ngừng hoạt động (Domain hijacked/404) để đảm bảo độ tin cậy và minh bạch. 
  - Tích hợp chuẩn **EmailJS REST API** không lệ thuộc vào CDN thứ ba, giấu App Password của người quản trị, tăng cường độ bảo mật (chỉ sử dụng `Service ID`, `Template ID` và `Public Key` lưu tại Supabase `app_settings`).
  - Giao diện Setting cập nhật theo cấu hình EmailJS, duy trì tương thích các tham số biến nội dung động (`{{{html_body}}}`).
  - Xử lý cache API `_invalidationMap` bug ở Admin Dashboard khiến Reset Code không refetch dữ liệu. 

### v1.2.0 (2026-04-22)
- 📋 **Nhóm Câu hỏi & Đa phương tiện (Question Groups & Media)**:
  - Triển khai cấu trúc Database mới hỗ trợ phân cấp Parent/Child (`parentId`, `sortOrder`).
  - Hỗ trợ nhúng Audio/Video từ đa nguồn: YouTube, Google Drive, OneDrive và upload trực tiếp lên Supabase Storage.
  - Cập nhật giao diện làm bài của học sinh: Đề bài chung hiển thị cố định (Sticky Context) kèm trình phát đa phương tiện thiết kế Candy Pop.
  - Cập nhật Dashboard giáo viên: Modal tạo nhóm câu hỏi thông minh, cho phép thêm nhanh hàng loạt câu hỏi con vào ngữ cảnh chung.
  - Nâng cấp thuật toán `getRandomQuestions` để ưu tiên bốc thăm theo cụm bảo đảm ngữ cảnh đề bài.
- 🛠️ **Refactor & Fixes**:
  - Di chuyển logic upload ảnh cũ (`uploadQuestionImage`) sang hàm tổng quát `uploadMedia` hỗ trợ nhiều loại tệp và đích đến.
  - Sửa lỗi mapping dữ liệu khi đồng bộ câu hỏi từ database giúp hiển thị icon media ngay tại danh sách quản lý.

### v1.1.14 (2026-04-20)
- 🐒 **Giao diện Pro Max: Khỉ động che mắt**:
  - Triển khai hoạt ảnh chú khỉ mượt mà tại màn hình đăng nhập của Giáo Viên và Học Sinh. Khi thao tác nhấn để gõ (focus) vào ô đăng nhập, chú khỉ trên đầu trang sẽ lấy tay che đôi mắt lại.
  - Khi người dùng đăng nhập sai code nhập liệu, chú khỉ sẽ chuyển sang biểu cảm ngạc nhiên và lắc lư cái đầu kèm theo rung nhẹ màn hình để báo hiệu lỗi. Việc này đặc biệt thu hút sự chú ý và gia tăng tính vui vẻ cho nền tảng.
- 🐛 **Sửa lỗi Database - Ghi nhận thời gian làm bài (Supabase Fix)**:
  - Tối giản hóa và loại bỏ `startTime`, `endTime` do trong Schema bảng `results` database không hỗ trợ cột này, tránh PostgREST SDK gặp lỗi ngầm và không chịu lưu kết quả. Kết luận dùng chung cột tự động `createdAt` làm timestamp hệ thống thay thế giúp toàn bộ các bài thi trở lại hoạt động mượt mà và an toàn.
- 🐛 **Cập nhật Bảng Thống kê Lịch sử làm bài (UX/Sorting)**:
  - Sửa lỗi sắp xếp mảng Lịch sử làm bài do cơ chế Date đơn giản chưa thể đáp ứng việc Sort chính xác đến mili-giây.
  - Định dạng lại cột "Thời gian" gây nhầm lẫn để người xem phân biệt được đâu là "Sự kiện được nộp trong thời điểm giờ nào" và "Bài thi này làm mất một khoảng thời gian dài bao lâu".  

### v1.1.9 (2026-04-20)
- 📧 **Tích hợp SmtpJS Gửi Mail Thực Tế**:
  - Tích hợp thư viện `SmtpJS` vào hệ thống Frontend để xử lý việc gửi email trực tiếp qua cầu nối SMTP thay lặp giả lập (Mock).
  - Kết nối thành công với tài khoản Gmail sử dụng App Password.
  - Cập nhật luồng logic hàm `sendEmail` tại file `api.js` sử dụng đối tượng `window.Email.send`. Hỗ trợ chuyển đổi tự động xuống dòng (`\n`) thành thẻ `<br>` HTML để giao diện hiển thị email thân thiện, đẹp mắt.

### v1.1.8 (2026-04-19)
- ⚙️ **Cài đặt Hệ thống & Email Templates**:
  - API Auth/Settings: Cải thiện chức năng Đổi mật khẩu Admin, kết nối thành thực tế với Supabase (cập nhật bảng `app_settings`).
  - Giao diện AdminSettings: Bổ sung form Cấu hình tài khoản SMTP (Gmail & App Password) thay cho giới hạn của MailApp (GAS).
  - Giao diện Email Templates: Hỗ trợ cấu hình nội dung mail động (với biến `{name}`, `{email}`, `{code}`) cho các sự kiện: Tạo tài khoản Giáo viên mới, Tạo tài khoản Học sinh mới, và Reset Code.
  - Tích hợp hàm API mô phỏng Trigger gửi Email khi thực hiện thao tác Tạo tài khoản hoặc Reset tài khoản trong Quản lý người dùng.

### v1.1.7 (2026-04-19)
- 🏫 **Quản lý học thuật - Thay đổi cấp học**:
  - Viết lại toàn bộ hệ thống lưu trữ khối lớp từ các giá trị cố định (`1`, `6`) thành các danh mục tiêu chuẩn: **"Tiểu học"** và **"THCS"** (Trung học cơ sở).
  - Cập nhật các Dropdown Form trong Dashboard Admin bao gồm: Quản lý Lớp học, Quản lý Môn học, Quản lý Kỳ thi.
  - Sửa đổi các hàm Filter liên quan đến GradeLevel ở frontend và Mock Data hệ thống để phản ánh chính xác cấu trúc phân khối mới.
  - Hỗ trợ tốt Use-case phân rã một nhóm Giáo viên làm chủ nhiệm hoặc giảng dạy nhiều Lớp / Khối khác nhau theo thực tế trường học.

### v1.1.6 (2026-04-19)
- 👑 **Admin Dashboard Refinement**:
  - Loft/Bento Grid UI: Quy hoạch lại hệ thống Card Thống kê theo Grid chuẩn và mượt mà hơn.
  - Loại bỏ hoàn toàn khối thông báo "Chế độ Demo" cũ kỹ sau quá trình di chuyển sang Supabase.
  - Tổ chức lại khu vực Lối tắt truy cập Nhanh thành Grid Panel màu sắc đa dạng bắt mắt thay vì các nút bấm pills khô khan.

### v1.1.5 (2026-04-19)
- 👨‍🏫 **Teacher Power-up (Quản lý học sinh)**:
  - Tái thiết kế màn hình Quản lý học sinh theo chuẩn UI Pro Max. Căn chỉnh lại độ rộng cột và typography chuyên nghiệp.
  - Bổ sung tính năng **Xuất Excel (CSV)** để giáo viên tải xuống danh sách học sinh kèm Mã đăng nhập một cách tiện lợi.
  - Cập nhật thêm **Tính năng Xóa học sinh** an toàn: Chặn xoá vĩnh viễn với các học sinh đã phát sinh dữ liệu làm bài (bắt buộc phải chuyển trạng thái Đã nghỉ thay vì xóa). 
  - Cập nhật `deleteUser` vào cấu trúc API để hỗ trợ gọi hàm Supabase xoá tài khoản.

### v1.1.4 (2026-04-19)
- 🎨 **Pro Max UI Upgrade (Teacher)**:
  - Tái thiết kế toàn bộ màn hình Dashboard Giáo viên (Thẻ ngang hiện đại, hệ thống Bento Grid, mảng màu Dark tinh tế).
  - Tối ưu màu sắc nền Sidebar sang màu Navy-Dark-Gray tinh tế.
- ✨ **Feature Tweak**: 
  - Bổ sung ô tìm kiếm (Search theo text nội dung câu hỏi) ở danh sách Ngân hàng.
  - Cân đối lại flex/width các cột trong bảng câu hỏi của Giáo viên để mở rộng diện tích hiển thị nội dung câu hỏi dài.

### v1.1.3 (2026-04-19)
- 🐛 **Bugfixes**:
  - Fix lỗi hiển thị câu hỏi: mapping cột dữ liệu (`optionsJson` -> `options`) để module Quiz Student đọc được dữ liệu JSON từ Supabase.
  - Sửa lỗi Login Student: Loại bỏ `text-transform: uppercase` trên form nhập mã pin để hiển thị đúng mã thực tế (Case-Sensitive).
  - Tránh lỗi cache UI StudentHome khi user đổi kỳ thi, không làm kẹt bài tập hiển thị.
- 📝 **Tài liệu hóa**: Cập nhật lại 100% tài liệu hệ thống, bỏ toàn bộ config Google App Script (GAS) cũ, chốt nền tảng Supabase.

### v1.1.2 (2026-04-19)
- 🚀 **Supabase Migration Completed**:
  - Chuyển toàn bộ Backend sang Supabase (PostgreSQL Database).
  - Chuyển đổi và lưu trữ hình ảnh minh hoạ câu hỏi qua `Supabase Storage` (Bucket `vuihoc-assets`), huỷ bỏ sự phụ thuộc vào Google Drive URL.
  - CRUD API được viết lại bằng `@supabase/supabase-js`.
- 👩‍🏫 **Teacher Power-up**: Thêm trang `Quản lý học sinh` (`TeacherStudents`) cho giáo viên.
- 🐛 **Bugfixes**: 
  - Fix Sticky Header CSS ở bảng câu hỏi bị trượt xuyên (z-index bug).
  - Cập nhật cơ chế **Cache Busting** (`v=1.6`) cho file HTML/JS.
- 🎨 **Homepage Redesign (Pro Max)**: Thiết kế lại toàn bộ trang chủ với Dark Hero, Animated Orbs.

### v1.1.1 (2026-04-19)
- 🚀 **Bổ sung CI/CD**: Hoàn thiện liên kết tự động Vercel với Github.
- ⚙️ **SSOC Compliance**: Đã chuyển cấu hình API vào `js/config.js`.

### v1.1.0 (2026-04-18)
- 🚀 Release VuiHọc Pro phiên bản đầu tiên với Frontend + GAS + Google Sheets.

---

*Cập nhật lần cuối: 2026-05-01 16:20 | Phiên bản: v1.2.6 | Maintainer: Tiểu Bảo (Antigravity)*
