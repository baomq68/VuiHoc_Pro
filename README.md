# 🎮 VuiHọc Pro

> **Ôn tập thật vui, thi cử thật tự tin!**

Ứng dụng web ôn tập thi học kỳ trực quan, sinh động dành cho học sinh tiểu học và THCS. Hỗ trợ 3 loại câu hỏi: trắc nghiệm, ghép từ, nối đáp án. Chấm điểm tức thì kèm giải thích chi tiết.

---

## ✨ Tính năng nổi bật

| Tính năng | Mô tả |
|-----------|-------|
| 🎯 **3 loại câu hỏi** | Trắc nghiệm (Multiple Choice), Ghép từ (Fill Blank), Nối đáp án (Matching) |
| 📊 **Chấm điểm tức thì** | Phản hồi đúng/sai ngay sau mỗi câu + giải thích chi tiết |
| 👨‍🏫 **3 vai trò** | Admin, Giáo viên, Học sinh — mỗi vai trò có giao diện riêng |
| 📱 **Responsive** | Chạy mượt trên PC, iPad, điện thoại |
| 🔐 **Mã 6 ký tự** | Học sinh/Giáo viên đăng nhập bằng mã 6 ký tự dễ nhớ |
| 🤖 **AI trích xuất** | Hỗ trợ DeepSeek API trích xuất đề cương PDF tự động |
| 📧 **Email thông báo** | Gửi mã đăng nhập qua email khi tạo tài khoản thực tế qua SMTP |
| 🎨 **Candy Pop Design** | Giao diện tươi sáng, hoạt hình mượt mà, thân thiện với trẻ em |
| 🙈 **Pro Max UX** | Micro-interactions sống động (như 🐒 che mắt khi gõ mật khẩu, hiệu ứng rung) |

---

## 🏗️ Kiến trúc

```
┌─────────────────┐     HTTPS/REST     ┌─────────────────────┐
│   Frontend SPA  │ ──────────────────► │  Supabase (Postgres) │
│  (HTML/CSS/JS)  │ ◄────────────────── │   (Database & Auth)  │
└─────────────────┘      Supabase SDK  └─────────────────────┘
```

- **Frontend**: HTML/CSS/JS thuần (SPA với Hash Router)
- **Backend/Database**: PostgreSQL chuyên dụng được host trên Supabase
- **Storage**: Cấu trúc Bucket Storage của Supabase để tải hình ảnh minh hoạ.
- **Hosting & CI/CD**: Vercel (Auto-deploy từ Github Branch `main`)
- **AI Engine**: DeepSeek API (trích xuất đề cương)

---

## 🚀 Bắt đầu nhanh

### 1. Clone & Mở local
```bash
git clone <repo-url>
cd VuiHoc_Pro
# Mở index.html bằng trình duyệt (hoặc dùng Live Server)
```

### 2. Tài khoản Demo (chế độ Offline)
| Vai trò | Code / Tài khoản | Ghi chú |
|---------|-------------------|---------|
| Học sinh | `Hs2025` | Nguyễn Minh Bảo — Lớp 6A1 |
| Giáo viên | `Gv2025` | Cô Nguyễn Thị Lan |
| Admin | `admin` / `admin@123` | Click 5 lần vào footer để mở |

### 3. Kết nối Backend thật
Xem hướng dẫn chi tiết tại [`docs/SETUP_GUIDE.md`](docs/SETUP_GUIDE.md)

---

## 📁 Cấu trúc thư mục

```
VuiHoc_Pro/
├── index.html                # Entry point SPA
├── PROJECT_CONTEXT.md        # SSOT — Bộ não kỹ thuật dự án
├── README.md                 # File này
│
├── css/                      # Design System "Candy Pop"
│   ├── variables.css         #   Design tokens (colors, spacing, fonts)
│   ├── base.css              #   Reset, typography, utilities
│   ├── components.css        #   Buttons, cards, forms, modals, toast
│   ├── layouts.css           #   Navigation, sidebar, grid, quiz layout
│   └── animations.css        #   15+ keyframe animations
│
├── js/                       # Frontend Logic
│   ├── config.js             #   Constants & configuration
│   ├── utils.js              #   Utility functions
│   ├── router.js             #   Hash-based SPA router
│   ├── api.js                #   API client + Mock data (fallback)
│   ├── auth.js               #   Session management
│   ├── app.js                #   Main app orchestrator (route registration)
│   ├── components/
│   │   └── Toast.js          #   Toast notification system
│   └── pages/
│       ├── HomePage.js       #   Hero + Role selection
│       ├── LoginPage.js      #   6-char code login + Admin form
│       ├── AdminPages.js     #   Dashboard, Users, Subjects, Exams, Classes, Settings
│       ├── TeacherPages.js   #   Dashboard, Questions, Students, Quiz Settings, Stats
│       ├── StudentHome.js    #   Subject grid + Exam period selector
│       ├── StudentQuiz.js    #   Quiz engine (3 question types)
│       ├── StudentResult.js  #   Score circle + Confetti + Review
│       └── StudentStats.js   #   History table + Subject breakdown
│
├── gas/                      # Google Apps Script Backend
│   ├── Code.gs               #   Main router + Utilities (25+ endpoints)
│   ├── AuthService.gs        #   Login, admin auth, password change
│   ├── UserService.gs        #   CRUD Users + Classes + Subjects + ExamPeriods
│   ├── QuestionService.gs    #   CRUD Questions + Random + Bulk import
│   ├── ResultService.gs      #   Results + Quiz Settings + Stats
│   ├── EmailService.gs       #   Email notifications (MailApp)
│   └── SeedData.gs           #   Initial data population script
│
├── Data/                     # Tài liệu gốc
│   └── Class_6/              #   PDF đề cương lớp 6
│
└── docs/                     # Tài liệu dự án
    ├── SETUP_GUIDE.md        #   Hướng dẫn cài đặt từ đầu
    ├── API_REFERENCE.md      #   Tài liệu API endpoints
    ├── DATABASE_SCHEMA.md    #   Cấu trúc 8 sheets
    ├── DESIGN_SYSTEM.md      #   Design tokens & components
    └── Lesson.md             #   Log lỗi & bài học kinh nghiệm
```

---

## 📚 Tài liệu

| Tài liệu | Mô tả |
|-----------|-------|
| [`PROJECT_CONTEXT.md`](PROJECT_CONTEXT.md) | **SSOT** — Kiến trúc, quyết định thiết kế, trạng thái dự án |
| [`docs/SETUP_GUIDE.md`](docs/SETUP_GUIDE.md) | Hướng dẫn cài đặt Google Sheets + Apps Script + Deploy |
| [`docs/API_REFERENCE.md`](docs/API_REFERENCE.md) | 25+ API endpoints với request/response mẫu |
| [`docs/DATABASE_SCHEMA.md`](docs/DATABASE_SCHEMA.md) | Cấu trúc 8 sheets + Data dictionary |
| [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) | Design tokens, component catalog, responsive rules |

---

## 🛠️ Tech Stack

| Layer | Công nghệ | Lý do chọn |
|-------|-----------|------------|
| Frontend | HTML/CSS/JS (Vanilla) | Không dependency, load nhanh, dễ maintain |
| Backend & DB | Supabase (PostgreSQL) | Phản hồi siêu tốc (<100ms), Relational models, dễ thao tác SDK CDN |
| Storage | Supabase Storage | Dễ dàng quản lý dữ liệu Media thay vì Google Drive |
| Font | Nunito (Google Fonts) | Bo tròn, thân thiện, phù hợp trẻ em |
| Hosting | Vercel | Miễn phí, auto-deploy, HTTPS, CDN toàn cầu |
| AI | DeepSeek API | Giá rẻ, hỗ trợ tiếng Việt tốt |

---

## 📋 Trạng thái phát triển

| Phase | Mô tả | Trạng thái |
|-------|-------|------------|
| Phase 1 | Core Foundation (CSS + JS modules) | ✅ Hoàn thành |
| Phase 2 | Google Apps Script Backend (7 files) | ✅ Hoàn thành |
| Phase 3 | Trang chủ & Đăng nhập | ✅ Hoàn thành |
| Phase 4 | Admin Panel (6 trang) | ✅ Hoàn thành |
| Phase 5 | Teacher Module (4 trang) | ✅ Hoàn thành |
| Phase 6 | Student Module (4 trang) | ✅ Hoàn thành |
| Phase 7 | Polish, Responsive & Data | ✅ Hoàn thành |
| Phase 8 | Vercel Deploy & Github CI/CD | ✅ Hoàn thành |
| Phase 9 | Migration sang Supabase DB | ✅ Hoàn thành |
| Phase 10 | AI PDF Extraction | 📋 Chưa bắt đầu |

---

## 📄 License

Private — Dự án cá nhân phục vụ giáo dục, không phân phối thương mại.

---

*Được tạo với ❤️ cho con yêu — VuiHọc Pro v1.1.2*
