# 🎮 VuiHọc Pro — Kế Hoạch Triển Khai

> **Mục tiêu**: Xây dựng ứng dụng web ôn tập thi học kỳ trực quan, sinh động, thân thiện cho học sinh lớp 1 và lớp 6. Dữ liệu lưu trên Google Sheets cá nhân.

---

## 📊 Tổng Quan Kiến Trúc

```mermaid
graph TB
    subgraph "Frontend (Static Web App)"
        A[index.html] --> B[app.js - Router/SPA]
        B --> C[Màn hình Chính - Chọn vai trò]
        B --> D[Module Admin]
        B --> E[Module Giáo viên]
        B --> F[Module Học sinh]
    end
    
    subgraph "Backend (Google Apps Script)"
        G[doGet/doPost - Web API]
        G --> H[AuthService]
        G --> I[QuestionService]
        G --> J[ResultService]
        G --> K[AdminService]
        G --> L[TeacherService]
    end
    
    subgraph "Database (Google Sheets)"
        M[(Sheet: Users)]
        N[(Sheet: Subjects)]
        O[(Sheet: Exams)]
        P[(Sheet: Questions)]
        Q[(Sheet: Results)]
        R[(Sheet: Settings)]
        S[(Sheet: Classes)]
        T[(Sheet: ExamPeriods)]
    end

    B <-->|fetch API| G
    G <--> M & N & O & P & Q & R & S & T
```

---

## User Review Required

> [!IMPORTANT]
> **Lựa chọn công nghệ**: Dự án sử dụng **HTML/CSS/JS thuần** cho Frontend (SPA đơn giản, không framework nặng) và **Google Apps Script** làm Backend API + Database trên Google Sheets. Điều này giúp:
> - Không cần server riêng, hosting miễn phí
> - Dữ liệu trên Google Sheets dễ quản lý bằng tay
> - Đơn giản triển khai (chỉ cần mở link Google Apps Script Web App)

> [!WARNING]
> **Giới hạn của Google Sheets**: 
> - Giới hạn 10 triệu ô/sheet, 500 requests/100 giây
> - Tốc độ đọc/ghi chậm hơn DB thực thụ (200-500ms mỗi request)
> - Phù hợp cho quy mô nhỏ (< 50 học sinh, < 5000 câu hỏi)
> - Nếu cần mở rộng, sẽ chuyển sang Firebase/Supabase sau

> [!NOTE]
> **Hosting Frontend**: Deploy lên **Vercel** (miễn phí, auto-deploy từ GitHub).

> [!NOTE]
> **AI Engine**: Dùng **DeepSeek API** (`api.deepseek.com`) trực tiếp để trích xuất đề cương PDF → tạo câu hỏi.

> [!NOTE]
> **Email**: Dùng **SMTP cá nhân** của sếp (sẽ cấu hình trong Google Apps Script hoặc qua Vercel serverless function).

---

## 🎨 Design System — "Candy Pop" Theme

> Phong cách thiết kế lấy cảm hứng từ Duolingo + Khan Academy Kids: **Tươi sáng, bo tròn, hoạt hình mượt, icon dễ thương**.

### Bảng Màu (Color Palette)

| Token | Mã HSL | Dùng cho |
|-------|--------|----------|
| `--primary` | `hsl(250, 84%, 54%)` | Nút chính, header — Tím đậm vui tươi |
| `--primary-light` | `hsl(250, 84%, 70%)` | Hover states, backgrounds |
| `--secondary` | `hsl(170, 80%, 45%)` | Accent, badges — Xanh ngọc |
| `--success` | `hsl(142, 76%, 46%)` | Đáp án đúng ✅ |
| `--danger` | `hsl(0, 84%, 60%)` | Đáp án sai ❌ |
| `--warning` | `hsl(38, 90%, 55%)` | Cảnh báo, gợi ý 💡 |
| `--bg-main` | `hsl(240, 30%, 97%)` | Nền chính — Lavender nhạt |
| `--bg-card` | `hsl(0, 0%, 100%)` | Card trắng tinh |
| `--text-primary` | `hsl(240, 20%, 15%)` | Text đậm |
| `--text-secondary` | `hsl(240, 10%, 45%)` | Text phụ |
| `--gradient-hero` | `linear-gradient(135deg, #667eea 0%, #764ba2 100%)` | Hero section |
| `--gradient-fun` | `linear-gradient(135deg, #f093fb 0%, #f5576c 100%)` | Fun elements |

### Typography

| Element | Font | Size | Weight |
|---------|------|------|--------|
| **Headings** | **Nunito** (Google Fonts) | 24-40px | 700-800 (ExtraBold) |
| **Body** | **Nunito** | 16-18px | 400-600 |
| **Buttons** | **Nunito** | 16-18px | 700 (Bold) |
| **Quiz Options** | **Nunito** | 18-20px | 600 (SemiBold) |

> **Vì sao chọn Nunito?**: Bo tròn tự nhiên (rounded terminals), thân thiện với trẻ em, dễ đọc ở mọi kích thước, hỗ trợ tiếng Việt hoàn hảo.

### Spacing & Border Radius

- **Border radius**: `16px` (cards), `12px` (buttons), `24px` (pills/badges)
- **Spacing scale**: 8, 12, 16, 24, 32, 48px
- **Card shadows**: `0 4px 24px rgba(102, 126, 234, 0.12)` (tím nhẹ, mềm mại)

### Micro-Interactions & Animations

| Animation | Trigger | CSS |
|-----------|---------|-----|
| **Card Hover** | Hover | `transform: translateY(-4px); box-shadow: 0 8px 32px rgba(...)` |
| **Button Press** | Active | `transform: scale(0.96)` |
| **Correct Answer** | Đáp án đúng | Shake nhẹ + pulse xanh + confetti particles |
| **Wrong Answer** | Đáp án sai | Rung lắc (`shake`) + flash đỏ |
| **Progress Bar** | Chuyển câu | Smooth fill animation `transition: width 0.5s ease` |
| **Page Transition** | Chuyển trang | Fade-in slide-up `0.3s ease-out` |
| **Score Counter** | Đúng/Sai | Counter flip animation |
| **Celebration** | Hoàn thành quiz | Stars + Confetti rain animation |

---

## 🗄️ Database Schema — Google Sheets

### Sheet 1: `Users` (Quản lý tài khoản)

| Cột | Kiểu | Mô tả |
|-----|------|-------|
| `id` | String (UUID) | ID nội bộ |
| `code` | String (6 ký tự) | Mã đăng nhập (A-Z, a-z, 0-9) |
| `name` | String | Họ tên |
| `email` | String | Email |
| `role` | Enum | `admin` / `teacher` / `student` |
| `class_id` | String | ID lớp học (FK → Classes) |
| `teacher_id` | String | ID giáo viên phụ trách (cho student) |
| `password_hash` | String | Hash mật khẩu (chỉ admin) |
| `status` | Enum | `active` / `disabled` |
| `created_at` | DateTime | Ngày tạo |

### Sheet 2: `Classes` (Cấp lớp)

| Cột | Kiểu | Mô tả |
|-----|------|-------|
| `id` | String | ID lớp |
| `grade_level` | Number | Cấp lớp (1, 2, ..., 6) |
| `name` | String | Tên lớp (VD: "Lớp 6A1") |
| `teacher_id` | String | Giáo viên chủ nhiệm |
| `status` | Enum | `active` / `disabled` |

### Sheet 3: `Subjects` (Môn học)

| Cột | Kiểu | Mô tả |
|-----|------|-------|
| `id` | String | ID môn học |
| `name` | String | Tên môn (VD: "Toán", "Tiếng Anh") |
| `grade_level` | Number | Thuộc cấp lớp nào |
| `icon` | String | Emoji/icon đại diện |
| `color` | String | Mã màu đặc trưng |
| `status` | Enum | `active` / `disabled` |

### Sheet 4: `ExamPeriods` (Kỳ thi)

| Cột | Kiểu | Mô tả |
|-----|------|-------|
| `id` | String | ID kỳ thi |
| `name` | String | Tên kỳ (VD: "Giữa kỳ 1", "Cuối kỳ 2") |
| `grade_level` | Number | Thuộc cấp lớp nào |
| `status` | Enum | `active` / `disabled` |

### Sheet 5: `Questions` (Ngân hàng câu hỏi)

| Cột | Kiểu | Mô tả |
|-----|------|-------|
| `id` | String | ID câu hỏi |
| `subject_id` | String | FK → Subjects |
| `exam_period_id` | String | FK → ExamPeriods |
| `teacher_id` | String | Giáo viên tạo |
| `type` | Enum | `multiple_choice` / `fill_blank` / `matching` |
| `question_text` | String | Nội dung câu hỏi |
| `question_image` | String | URL hình ảnh minh họa (nếu có) |
| `options` | JSON String | Các đáp án `[{text, image, isCorrect}]` |
| `correct_answer` | String | Đáp án đúng (cho fill_blank) |
| `matching_pairs` | JSON String | Các cặp nối `[{left, right}]` |
| `explanation` | String | Giải thích sau khi trả lời |
| `hint` | String | Gợi ý trước khi trả lời |
| `difficulty` | Enum | `easy` / `medium` / `hard` |
| `valid_from` | Date | Ngày bắt đầu hiệu lực |
| `valid_to` | Date | Ngày hết hiệu lực |
| `status` | Enum | `active` / `disabled` |
| `created_at` | DateTime | Ngày tạo |

### Sheet 6: `QuizSettings` (Thiết lập bài thi)

| Cột | Kiểu | Mô tả |
|-----|------|-------|
| `id` | String | ID |
| `teacher_id` | String | Giáo viên thiết lập |
| `subject_id` | String | FK → Subjects |
| `exam_period_id` | String | FK → ExamPeriods |
| `class_id` | String | FK → Classes |
| `min_questions` | Number | Số câu hỏi tối thiểu |
| `time_limit_minutes` | Number | Giới hạn thời gian (phút, 0 = không giới hạn) |

### Sheet 7: `Results` (Lịch sử làm bài)

| Cột | Kiểu | Mô tả |
|-----|------|-------|
| `id` | String | ID kết quả |
| `student_id` | String | FK → Users |
| `student_name` | String | Tên học sinh (denormalized) |
| `subject_id` | String | FK → Subjects |
| `subject_name` | String | Tên môn học (denormalized) |
| `exam_period_id` | String | FK → ExamPeriods |
| `class_id` | String | FK → Classes |
| `date` | Date | Ngày làm bài |
| `start_time` | DateTime | Giờ bắt đầu |
| `end_time` | DateTime | Giờ kết thúc |
| `duration_seconds` | Number | Tổng thời gian (giây) |
| `total_questions` | Number | Tổng số câu |
| `correct_count` | Number | Số câu đúng |
| `wrong_count` | Number | Số câu sai |
| `score` | Number | Điểm (thang 10) |
| `percentage` | Number | Tỉ lệ % đúng |

### Sheet 8: `AppSettings` (Cấu hình hệ thống)

| Cột | Kiểu | Mô tả |
|-----|------|-------|
| `key` | String | Tên cấu hình |
| `value` | String | Giá trị |

> VD: `admin_password_hash`, `admin_email`, `app_name`, `app_version`...

---

## 📁 Cấu Trúc Dự Án

```
VuiHoc_Pro/
├── index.html                    # Entry point
├── css/
│   ├── variables.css             # Design tokens (colors, spacing, fonts)
│   ├── base.css                  # Reset, typography, global styles
│   ├── components.css            # Buttons, cards, inputs, badges
│   ├── layouts.css               # Page layouts, grid, responsive
│   ├── animations.css            # Keyframes, transitions
│   └── pages/
│       ├── home.css              # Trang chủ
│       ├── quiz.css              # Màn hình làm bài
│       ├── admin.css             # Admin panel
│       ├── teacher.css           # Teacher dashboard
│       └── student.css           # Student view
├── js/
│   ├── app.js                    # Main app, router, state management
│   ├── config.js                 # Google Sheets API endpoint, constants
│   ├── api.js                    # Fetch wrapper cho Google Apps Script
│   ├── auth.js                   # Authentication & session management
│   ├── utils.js                  # Helpers (generateCode, shuffleArray, etc.)
│   ├── router.js                 # Simple SPA hash router
│   ├── components/
│   │   ├── Navbar.js             # Top navigation
│   │   ├── Modal.js              # Reusable modal
│   │   ├── Toast.js              # Toast notifications
│   │   ├── Loader.js             # Loading spinners
│   │   ├── ProgressBar.js        # Quiz progress bar
│   │   ├── ScoreBoard.js         # Live score display
│   │   └── Confetti.js           # Celebration animation
│   └── pages/
│       ├── HomePage.js           # Chọn vai trò (GV/HS)
│       ├── LoginPage.js          # Nhập mã đăng nhập
│       ├── AdminDashboard.js     # Admin panel chính
│       ├── AdminUsers.js         # Quản lý users
│       ├── AdminSubjects.js      # Quản lý môn học
│       ├── AdminExamPeriods.js   # Quản lý kỳ thi
│       ├── AdminClasses.js       # Quản lý lớp học
│       ├── AdminSettings.js      # Cài đặt hệ thống
│       ├── TeacherDashboard.js   # Dashboard giáo viên
│       ├── TeacherQuestions.js   # Tạo/quản lý câu hỏi
│       ├── TeacherQuizSettings.js # Thiết lập bài thi
│       ├── TeacherStats.js       # Thống kê học sinh
│       ├── TeacherUpload.js      # Upload đề cương → AI
│       ├── StudentHome.js        # Chọn môn ôn tập
│       ├── StudentQuiz.js        # Làm bài quiz
│       ├── StudentResult.js      # Màn hình tổng kết
│       └── StudentStats.js       # Thống kê cá nhân
├── assets/
│   ├── icons/                    # SVG icons (Lucide)
│   └── images/                   # Mascot, decorations
├── gas/
│   ├── Code.gs                   # Main Google Apps Script
│   ├── AuthService.gs            # Xử lý đăng nhập/phân quyền
│   ├── QuestionService.gs        # CRUD câu hỏi
│   ├── ResultService.gs          # Lưu/đọc kết quả
│   ├── AdminService.gs           # Chức năng admin
│   ├── TeacherService.gs         # Chức năng giáo viên
│   ├── EmailService.gs           # Gửi email mã đăng nhập
│   └── AIService.gs              # Gọi AI để phân tích PDF đề cương
├── Data/
│   └── Class_6/
│       └── Cuoi ky 2/
│           └── HDOT/             # 9 file PDF đề cương
├── PROJECT_CONTEXT.md            # Bộ não dự án
├── docs/
│   └── Lesson.md                 # Error log
└── README.md
```

---

## 🔄 Proposed Changes — Chi tiết từng Module

---

### Module 1: Core Foundation (Nền tảng)

#### [NEW] [index.html](file:///c:/Projects/VuiHoc_Pro/index.html)
- Entry point SPA duy nhất
- Load Google Fonts (Nunito), CSS, JS
- SEO meta tags cho ứng dụng giáo dục
- Responsive viewport meta

#### [NEW] [css/variables.css](file:///c:/Projects/VuiHoc_Pro/css/variables.css)
- Toàn bộ design tokens: colors, spacing, typography, shadows, border-radius
- CSS custom properties cho dark/light mode (future)

#### [NEW] [css/base.css](file:///c:/Projects/VuiHoc_Pro/css/base.css)
- Reset CSS, box-sizing
- Nunito font-face, body defaults
- Scrollbar styling, selection color

#### [NEW] [css/components.css](file:///c:/Projects/VuiHoc_Pro/css/components.css)
- `.btn`, `.btn-primary`, `.btn-success`, `.btn-danger`
- `.card`, `.card-hover`, `.card-subject`
- `.input`, `.select`, `.textarea`
- `.badge`, `.pill`, `.tag`
- `.modal`, `.toast`, `.loader`

#### [NEW] [css/animations.css](file:///c:/Projects/VuiHoc_Pro/css/animations.css)
- `@keyframes fadeIn`, `slideUp`, `shake`, `pulse`, `confetti`
- `@keyframes progressFill`, `scoreFlip`, `celebrationStars`
- Utility classes: `.animate-fade-in`, `.animate-shake`...

#### [NEW] [js/router.js](file:///c:/Projects/VuiHoc_Pro/js/router.js)
- Hash-based SPA router (`#/home`, `#/login`, `#/admin`, `#/teacher`, `#/student`)
- Route guards (kiểm tra auth trước khi vào admin/teacher/student)
- Page transition animations

#### [NEW] [js/config.js](file:///c:/Projects/VuiHoc_Pro/js/config.js)
- Google Apps Script Web App URL endpoint
- App name, version constants:
- Role enums, question type enums

#### [NEW] [js/api.js](file:///c:/Projects/VuiHoc_Pro/js/api.js)
- Fetch wrapper với error handling, loading state
- `api.get(action, params)`, `api.post(action, data)`
- Auto-attach auth token

#### [NEW] [js/auth.js](file:///c:/Projects/VuiHoc_Pro/js/auth.js)
- `login(code)` — gọi API xác thực mã 6 ký tự
- `loginAdmin(username, password)` — admin login
- `logout()`, `getCurrentUser()`, `isLoggedIn()`
- Session lưu trong `sessionStorage`

#### [NEW] [js/utils.js](file:///c:/Projects/VuiHoc_Pro/js/utils.js)
- `generateCode(6)` — tạo mã 6 ký tự ngẫu nhiên
- `shuffleArray(arr)` — xáo trộn đáp án
- `formatDate()`, `formatDuration()`
- `sanitizeHTML()` — chống XSS

---

### Module 2: Trang Chủ & Đăng Nhập

#### [NEW] [js/pages/HomePage.js](file:///c:/Projects/VuiHoc_Pro/js/pages/HomePage.js)
- Hero section với gradient tím + mascot illustration
- 2 card lớn: **"Giáo Viên"** 📚 và **"Học Sinh"** 🎒
- Card hover animation (nâng lên, đổ bóng mềm)
- Link ẩn tới Admin panel (click logo 5 lần)

#### [NEW] [js/pages/LoginPage.js](file:///c:/Projects/VuiHoc_Pro/js/pages/LoginPage.js)
- Input mã 6 ký tự (auto-uppercase, chỉ cho phép A-Z, a-z, 0-9)
- Keyboard virtual cho mobile
- Animation khi nhập sai/đúng
- Admin login: Form username + password ẩn

---

### Module 3: Admin Panel

#### [NEW] [js/pages/AdminDashboard.js](file:///c:/Projects/VuiHoc_Pro/js/pages/AdminDashboard.js)
- Dashboard tổng quan: Số GV, HS, Câu hỏi, Môn học
- Bento Grid layout cho cards thống kê
- Sidebar navigation

#### [NEW] [js/pages/AdminUsers.js](file:///c:/Projects/VuiHoc_Pro/js/pages/AdminUsers.js)
- CRUD Giáo viên & Học sinh
- Tạo → Auto-generate mã 6 ký tự → Gửi email
- Reset mã → Gửi email mới
- Bảng danh sách với filter theo role, lớp

#### [NEW] [js/pages/AdminSubjects.js](file:///c:/Projects/VuiHoc_Pro/js/pages/AdminSubjects.js)
- CRUD Môn học theo cấp lớp
- Chọn icon + màu cho mỗi môn

#### [NEW] [js/pages/AdminExamPeriods.js](file:///c:/Projects/VuiHoc_Pro/js/pages/AdminExamPeriods.js)
- CRUD Kỳ thi (Giữa kỳ 1, Cuối kỳ 2, Đánh giá năng lực...)

#### [NEW] [js/pages/AdminClasses.js](file:///c:/Projects/VuiHoc_Pro/js/pages/AdminClasses.js)
- CRUD Lớp học + Gán giáo viên chủ nhiệm

#### [NEW] [js/pages/AdminSettings.js](file:///c:/Projects/VuiHoc_Pro/js/pages/AdminSettings.js)
- Đổi mật khẩu admin
- Cấu hình email SMTP (cho gửi mail)
- Quản lý tên app, version

---

### Module 4: Teacher Dashboard

#### [NEW] [js/pages/TeacherDashboard.js](file:///c:/Projects/VuiHoc_Pro/js/pages/TeacherDashboard.js)
- Grid các môn học của khối lớp phụ trách
- Mỗi card hiển thị số lượng câu hỏi đã tạo
- Biểu đồ tổng quan (Chart.js hoặc CSS thuần)

#### [NEW] [js/pages/TeacherQuestions.js](file:///c:/Projects/VuiHoc_Pro/js/pages/TeacherQuestions.js)
- Form tạo câu hỏi đa dạng:
  - **Trắc nghiệm**: Text + ảnh minh họa, đáp án text/ảnh (A, B, C, D)
  - **Ghép từ vào chỗ trống**: Đoạn văn với `___` blank slots
  - **Nối đáp án**: Hai cột (trái-phải) kéo thả/nối dây
- Preview câu hỏi trước khi lưu
- Filter/Search câu hỏi theo môn, kỳ thi
- Enable/Disable từng câu hỏi
- Thiết lập ngày hiệu lực (valid_from → valid_to)

#### [NEW] [js/pages/TeacherQuizSettings.js](file:///c:/Projects/VuiHoc_Pro/js/pages/TeacherQuizSettings.js)
- Chọn Lớp → Môn → Kỳ thi → Số câu tối thiểu
- Bảng tổng hợp các thiết lập hiện tại

#### [NEW] [js/pages/TeacherStats.js](file:///c:/Projects/VuiHoc_Pro/js/pages/TeacherStats.js)
- **Tổng kết chung**:
  - Bảng: Môn được luyện tập nhiều nhất
  - Top 5 học sinh đạt điểm cao nhất (theo môn)
  - Top 5 học sinh luyện tập nhiều nhất (theo thời gian)
- **Chi tiết theo môn**:
  - Danh sách học sinh + điểm + lần luyện tập
  - Biểu đồ phân bố điểm

#### [NEW] [js/pages/TeacherUpload.js](file:///c:/Projects/VuiHoc_Pro/js/pages/TeacherUpload.js)
- Drag & drop upload PDF/Word đề cương
- Gọi AI (Gemini API / Google AI) để phân tích nội dung
- Preview câu hỏi được AI tạo → GV chỉnh sửa → Lưu vào ngân hàng
- Progress bar khi đang phân tích

---

### Module 5: Student Quiz Experience 🎮

> **Đây là module quan trọng nhất** — trải nghiệm phải WOW, trực quan, và khích lệ trẻ em.

#### [NEW] [js/pages/StudentHome.js](file:///c:/Projects/VuiHoc_Pro/js/pages/StudentHome.js)
- Greeting: "Chào **[Tên]**! Hôm nay con muốn ôn môn gì?" 🌈
- Grid các môn học với icon + màu riêng
- Badge hiển thị kỳ thi đang active
- Animation staggered entrance cho mỗi card

#### [NEW] [js/pages/StudentQuiz.js](file:///c:/Projects/VuiHoc_Pro/js/pages/StudentQuiz.js)
Đây là core experience:

**Header cố định (Sticky)**:
- Tên môn học + Kỳ thi
- Scoreboard: `✅ Đúng: 5` | `❌ Sai: 2`
- Progress bar: `Câu 7/15 — 47%`

**Vùng câu hỏi**:
- Số thứ tự câu (pill badge)
- Nội dung câu hỏi (text lớn, rõ ràng)
- Hình ảnh minh họa (nếu có, responsive)
- Nút **"💡 Gợi ý"** — mở tooltip/card gợi ý

**Vùng đáp án** (tùy loại câu hỏi):

1. **Trắc nghiệm (multiple_choice)**:
   - 4 button lớn, bo tròn, dễ chạm (thumb-friendly 48px+)
   - Khi chọn đúng: Viền xanh lá, icon ✅, pulse animation, confetti nhỏ
   - Khi chọn sai: Viền đỏ, icon ❌, shake animation
   - Highlight đáp án đúng nếu chọn sai
   - Card "Giải thích" slide-up từ dưới

2. **Ghép từ vào chỗ trống (fill_blank)**:
   - Đoạn văn với các slot trống (dashed underline)
   - Pool các từ bên dưới (draggable chips)
   - Drag & drop hoặc click to fill
   - Visual feedback khi đặt đúng/sai

3. **Nối đáp án (matching)**:
   - Hai cột: Trái (câu hỏi) - Phải (đáp án) 
   - Vẽ đường nối (SVG lines) hoặc click-to-pair
   - Visual feedback khi nối đúng/sai

**Nút chuyển câu**: "Câu tiếp theo →" (chỉ hiện sau khi đã trả lời)

#### [NEW] [js/pages/StudentResult.js](file:///c:/Projects/VuiHoc_Pro/js/pages/StudentResult.js)
- **Confetti rain animation** nếu > 70% đúng
- Vòng tròn tiến trình (circular progress) hiển thị % đúng
- Lời khen/động viên tùy theo kết quả:
  - 90-100%: "🌟 Xuất sắc! Con giỏi quá!" + Stars animation
  - 70-89%: "👏 Rất tốt! Cố gắng thêm nhé!" 
  - 50-69%: "💪 Khá rồi! Ôn thêm sẽ giỏi hơn!"
  - < 50%: "🤗 Không sao! Hãy thử lại nhé con!"
- Thống kê: Đúng/Sai, Thời gian, Điểm
- Nút **"🔄 Ôn luyện lại"** và **"📊 Xem thống kê"**

#### [NEW] [js/pages/StudentStats.js](file:///c:/Projects/VuiHoc_Pro/js/pages/StudentStats.js)
- Biểu đồ tiến bộ theo ngày (line chart)
- Bảng lịch sử: Ngày, Môn, Điểm, Thời gian
- So sánh giữa các môn (bar chart)
- Dữ liệu realtime từ Google Sheets

---

### Module 6: Google Apps Script Backend

#### [NEW] [gas/Code.gs](file:///c:/Projects/VuiHoc_Pro/gas/Code.gs)
- `doGet(e)` / `doPost(e)` — API Router
- CORS headers cho cross-origin requests
- Action-based routing: `?action=login&code=ABC123`

#### [NEW] [gas/AuthService.gs](file:///c:/Projects/VuiHoc_Pro/gas/AuthService.gs)
- `authenticateByCode(code)` — tìm user theo mã 6 ký tự
- `authenticateAdmin(username, password)` — admin login
- `generateUniqueCode()` — tạo mã không trùng lặp
- Password hashing (SHA-256 via Apps Script)

#### [NEW] [gas/EmailService.gs](file:///c:/Projects/VuiHoc_Pro/gas/EmailService.gs)
- `sendWelcomeEmail(user)` — gửi mã đăng nhập
- `sendResetCodeEmail(user)` — gửi mã mới khi reset
- `sendResetPasswordLink(admin)` — gửi link reset pass admin
- Templates HTML đẹp cho email

#### [NEW] [gas/QuestionService.gs](file:///c:/Projects/VuiHoc_Pro/gas/QuestionService.gs)
- CRUD câu hỏi
- `getRandomQuestions(subjectId, examPeriodId, count)` — lấy ngẫu nhiên + xáo trộn đáp án
- Filter theo ngày hiệu lực

#### [NEW] [gas/ResultService.gs](file:///c:/Projects/VuiHoc_Pro/gas/ResultService.gs)
- `saveResult(data)` — lưu kết quả làm bài
- `getStudentHistory(studentId)` — lịch sử cá nhân
- `getClassStats(classId)` — thống kê lớp cho GV

#### [NEW] [gas/AIService.gs](file:///c:/Projects/VuiHoc_Pro/gas/AIService.gs)
- Đọc file PDF/Word uploaded lên Google Drive
- Gọi **DeepSeek API** (`api.deepseek.com`, model `deepseek-chat`) để phân tích nội dung và tạo câu hỏi JSON
- Prompt engineering cho từng dạng câu hỏi
- API Key: Sử dụng key DeepSeek có sẵn

---

### Module 7: AI Data Extraction (Trích xuất đề cương)

> Sau khi ứng dụng hoàn thành, sẽ tiến hành:

#### Phase 7a: Script trích xuất PDF
- Đọc 9 file PDF đề cương lớp 6 cuối kỳ 2
- Sử dụng **Python + pdfplumber** để extract text từ PDF
- Clean và chuẩn hóa text tiếng Việt

#### Phase 7b: AI tạo câu hỏi (DeepSeek)
- Gọi **DeepSeek API** (`deepseek-chat`) với prompt chuyên biệt cho từng môn
- Phân tích đề cương → Tạo câu hỏi trắc nghiệm + ghép từ + nối đáp án + giải thích
- Output JSON → Import trực tiếp vào Google Sheets qua Apps Script API
- Review & chỉnh sửa bởi sếp

---

## ⏱️ Phân Chia Phase Triển Khai

| Phase | Nội dung | Ước lượng |
|-------|----------|-----------|
| **1** | Core Foundation: HTML, CSS Design System, Router, Config | ~2h |
| **2** | Google Apps Script Backend: Auth, CRUD cơ bản | ~2h |
| **3** | Trang chủ + Đăng nhập (GV/HS) | ~1h |
| **4** | Admin Panel: Dashboard, Users, Subjects, Classes, ExamPeriods | ~3h |
| **5** | Teacher Module: Dashboard, Questions CRUD, QuizSettings, Stats | ~4h |
| **6** | Student Module: Home, Quiz (3 dạng), Result, Stats | ~4h |
| **7** | Polish: Animations, Responsive, Edge cases, Testing | ~2h |
| **8** | AI Extraction: Trích xuất 9 PDF đề cương → Nạp câu hỏi | ~2h |

---

## ✅ Decisions (Đã Quyết Định)

| # | Câu hỏi | Quyết định |
|---|---------|------------|
| 1 | Google Sheets API | Hướng dẫn setup từ đầu (xem bên dưới) |
| 2 | AI trích xuất | **DeepSeek API** (`api.deepseek.com`) — đã có key sẵn |
| 3 | Hosting Frontend | **Vercel** (miễn phí, auto-deploy) |
| 4 | Email | **SMTP cá nhân** — cấu hình trong Apps Script |

### 📋 Hướng dẫn Setup Google Sheets (Sếp cần làm thủ công)

> [!IMPORTANT]
> **Bước 1**: Truy cập [Google Sheets](https://sheets.google.com) → Tạo Spreadsheet mới tên **"VuiHoc_Pro_DB"**
> 
> **Bước 2**: Tạo 8 sheet tabs: `Users`, `Classes`, `Subjects`, `ExamPeriods`, `Questions`, `QuizSettings`, `Results`, `AppSettings`
> 
> **Bước 3**: Truy cập [Google Apps Script](https://script.google.com) → New Project → Đặt tên **"VuiHoc_Pro_API"**
> 
> **Bước 4**: Trong Apps Script, vào **Extensions → Apps Script** (hoặc trực tiếp tại script.google.com)
> 
> **Bước 5**: Deploy → **New Deployment** → Type: **Web App** → Execute as: **Me** → Who has access: **Anyone** → Deploy
> 
> **Bước 6**: Copy **Web App URL** và gửi cho Tiểu Bảo để cấu hình vào `config.js`

> [!WARNING]
> **Về SMTP**: Google Apps Script hỗ trợ `MailApp.sendEmail()` miễn phí (100 email/ngày). Nếu sếp muốn dùng SMTP riêng, sếp cần cung cấp: **SMTP Host**, **Port**, **Username**, **Password**. Tạm thời tôi sẽ dùng `MailApp` của Google trước vì nó tích hợp sẵn với Apps Script.

---

## ✅ Verification Plan

### Automated Tests
- Kiểm tra responsive trên 3 breakpoints: Mobile (375px), Tablet (768px), Desktop (1440px) bằng browser tool
- Test luồng đăng nhập: Admin, GV, HS
- Test tạo câu hỏi + làm bài quiz end-to-end
- Test lưu kết quả vào Google Sheets

### Manual Verification
- Sếp test trực tiếp trên iPad/điện thoại cho con
- Kiểm tra 3 dạng câu hỏi hoạt động đúng
- Kiểm tra animation, micro-interaction mượt mà
- Kiểm tra dữ liệu đề cương sau khi import

---

*Kế hoạch được lập bởi Tiểu Bảo — 18/04/2026*
