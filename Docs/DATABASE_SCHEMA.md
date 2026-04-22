# 🗄️ VuiHọc Pro — Database Schema

> Hệ quản trị: **Supabase PostgreSQL**
> Database gồm 8 bảng (tables) chính, có thiết lập Row Level Security (RLS)

---

## Tổng quan

```mermaid
erDiagram
    Users ||--o{ Results : "takes"
    Users }o--|| Classes : "belongs to"
    Classes }o--|| Users : "taught by (teacher)"
    Questions }o--|| Subjects : "belongs to"
    Questions }o--|| ExamPeriods : "for"
    Questions }o--|| Users : "created by (teacher)"
    QuizSettings }o--|| Subjects : "configures"
    QuizSettings }o--|| ExamPeriods : "for"
    QuizSettings }o--|| Classes : "targets"
    Results }o--|| Subjects : "for"
    Results }o--|| ExamPeriods : "in"
```

---

## 1. Users

Lưu trữ tất cả tài khoản giáo viên và học sinh.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| `id` | string (UUID) | ✅ | Primary key |
| `code` | string (6 chars) | ✅ | Mã đăng nhập (unique) — VD: `Hs2025` |
| `name` | string | ✅ | Họ tên đầy đủ |
| `email` | string | ❌ | Email (dùng để gửi mã) |
| `role` | enum | ✅ | `teacher` hoặc `student` |
| `classId` | string (FK) | ❌ | ID lớp học (ref → Classes.id) |
| `teacherId` | string (FK) | ❌ | ID giáo viên phụ trách (chỉ student) |
| `status` | enum | ✅ | `active` / `inactive` |
| `createdAt` | ISO 8601 | ✅ | Ngày tạo |
| `updatedAt` | ISO 8601 | ✅ | Ngày cập nhật |

> **Lưu ý**: Admin **không** nằm trong sheet này. Admin đăng nhập qua `AppSettings.admin_password`.

---

## 2. Classes

Danh sách lớp học.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| `id` | string | ✅ | Primary key — VD: `C6A1` |
| `name` | string | ✅ | Tên lớp — VD: `Lớp 6A1` |
| `gradeLevel` | number | ✅ | Khối lớp — VD: `6` |
| `teacherId` | string (FK) | ❌ | ID giáo viên chủ nhiệm |
| `status` | enum | ✅ | `active` / `inactive` |
| `createdAt` | ISO 8601 | ✅ | Ngày tạo |

---

## 3. Subjects

Danh sách môn học theo khối lớp.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| `id` | string | ✅ | Primary key — VD: `SUB01` |
| `name` | string | ✅ | Tên môn — VD: `Toán` |
| `gradeLevel` | number | ✅ | Khối lớp — VD: `6` |
| `icon` | string | ❌ | Emoji icon — VD: `🔢` |
| `color` | string | ❌ | CSS color — VD: `hsl(250, 84%, 54%)` |
| `status` | enum | ✅ | `active` / `inactive` |
| `createdAt` | ISO 8601 | ✅ | Ngày tạo |

**Dữ liệu mặc định (7 môn lớp 6):**
| ID | Tên | Icon |
|----|-----|------|
| SUB01 | Toán | 🔢 |
| SUB02 | Tiếng Anh | 🌍 |
| SUB03 | Khoa học Tự nhiên | 🔬 |
| SUB04 | Lịch sử và Địa lí | 🗺️ |
| SUB05 | Ngữ văn | 📖 |
| SUB06 | GDCD | ⚖️ |
| SUB07 | Công nghệ | ⚙️ |

---

## 4. ExamPeriods

Danh sách kỳ thi.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| `id` | string | ✅ | Primary key — VD: `EP04` |
| `name` | string | ✅ | Tên kỳ — VD: `Cuối kỳ 2` |
| `gradeLevel` | number | ✅ | Khối lớp |
| `status` | enum | ✅ | `active` / `inactive` |
| `createdAt` | ISO 8601 | ✅ | Ngày tạo |

**Dữ liệu mặc định (5 kỳ):**
`Giữa kỳ 1` → `Cuối kỳ 1` → `Giữa kỳ 2` → `Cuối kỳ 2` → `Đánh giá năng lực`

---

## 5. Questions ⭐

Ngân hàng câu hỏi — bảng lớn nhất, hỗ trợ 4 loại câu hỏi (bao gồm nhóm câu hỏi chùm).

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| `id` | string (UUID) | ✅ | Primary key |
| `subjectId` | string (FK) | ✅ | Ref → Subjects.id |
| `examPeriodId` | string (FK) | ✅ | Ref → ExamPeriods.id |
| `teacherId` | string (FK) | ✅ | Giáo viên tạo câu hỏi |
| `type` | enum | ✅ | `multiple_choice` / `fill_blank` / `matching` / `group_context` |
| `questionText` | string | ✅ | Nội dung câu hỏi |
| `questionImage` | string | ❌ | URL hình ảnh (nếu có) |
| `mediaUrl` | string | ❌ | URL đa phương tiện (audio/video) - Upload hoặc link ngoài (Drive, YouTube, OneDrive) |
| `mediaType` | enum | ❌ | `none` / `image` / `audio` / `video` (mặc định: `none`) |
| `parentId` | UUID (FK) | ❌ | Ref → Questions.id (self-referencing cho nhóm câu hỏi chùm) |
| `sortOrder` | integer | ❌ | Thứ tự hiển thị trong nhóm (0 = cha, 1,2,3... = con) |
| `optionsJson` | JSON string | ⚡ | Danh sách đáp án (MC + Fill) |
| `correctAnswer` | string | ⚡ | Đáp án đúng (chỉ Fill Blank) |
| `matchingPairsJson` | JSON string | ⚡ | Cặp nối (chỉ Matching) |
| `explanation` | string | ❌ | Giải thích đáp án |
| `hint` | string | ❌ | Gợi ý cho học sinh |
| `difficulty` | enum | ✅ | `easy` / `medium` / `hard` |
| `status` | enum | ✅ | `active` / `inactive` |
| `validFrom` | date | ❌ | Ngày bắt đầu hiệu lực |
| `validTo` | date | ❌ | Ngày hết hiệu lực |
| `createdAt` | ISO 8601 | ✅ | Ngày tạo |
| `updatedAt` | ISO 8601 | ✅ | Ngày cập nhật |

> ⚡ = Required tùy `type`. Với `group_context`: chỉ cần `questionText` (đề bài chung), không cần options/answer.

### JSON Formats theo loại câu hỏi

**Multiple Choice (`optionsJson`):**
```json
[
  { "text": "Đáp án A", "isCorrect": true },
  { "text": "Đáp án B", "isCorrect": false },
  { "text": "Đáp án C", "isCorrect": false },
  { "text": "Đáp án D", "isCorrect": false }
]
```

**Fill Blank (`correctAnswer` + `optionsJson`):**
```json
// correctAnswer: "doctor"
// optionsJson:
[
  { "text": "doctor" },
  { "text": "teacher" },
  { "text": "nurse" },
  { "text": "student" }
]
```

**Matching (`matchingPairsJson`):**
```json
[
  { "left": "Apple", "right": "Quả táo" },
  { "left": "Banana", "right": "Quả chuối" },
  { "left": "Orange", "right": "Quả cam" }
]
```

---

## 6. QuizSettings

Giáo viên cấu hình số câu hỏi tối thiểu cho mỗi bài ôn.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| `id` | string (UUID) | ✅ | Primary key |
| `teacherId` | string (FK) | ✅ | Ref → Users.id (teacher) |
| `subjectId` | string (FK) | ✅ | Ref → Subjects.id |
| `examPeriodId` | string (FK) | ✅ | Ref → ExamPeriods.id |
| `classId` | string (FK) | ✅ | Ref → Classes.id |
| `minQuestions` | number | ✅ | Số câu hỏi tối thiểu |
| `createdAt` | ISO 8601 | ✅ | Ngày tạo |

> **Unique constraint** (logic): `teacherId + subjectId + examPeriodId + classId`

---

## 7. Results

Kết quả mỗi lần làm bài của học sinh.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| `id` | string (UUID) | ✅ | Primary key |
| `studentId` | string (FK) | ✅ | Ref → Users.id |
| `studentName` | string | ✅ | Denormalized — tránh lookup |
| `subjectId` | string (FK) | ✅ | Ref → Subjects.id |
| `subjectName` | string | ✅ | Denormalized |
| `examPeriodId` | string (FK) | ✅ | Ref → ExamPeriods.id |
| `classId` | string (FK) | ✅ | Ref → Classes.id |
| `date` | date | ✅ | Ngày làm bài (YYYY-MM-DD) |
| `startTime` | ISO 8601 | ❌ | Thời gian bắt đầu |
| `endTime` | ISO 8601 | ❌ | Thời gian kết thúc |
| `durationSeconds` | number | ✅ | Thời gian làm bài (giây) |
| `totalQuestions` | number | ✅ | Tổng số câu |
| `correctCount` | number | ✅ | Số câu đúng |
| `wrongCount` | number | ✅ | Số câu sai |
| `score` | number | ✅ | Điểm (thang 10) |
| `percentage` | number | ✅ | Phần trăm đúng |
| `createdAt` | ISO 8601 | ✅ | Ngày tạo |

> **Denormalization**: `studentName`, `subjectName` được lưu trùng để tối ưu tốc độ truy vấn (di sản ưu việt từ thời Google Sheets, hiện vẫn giữ ở Postgres để tăng tốc UI).

---

## 8. AppSettings

Cài đặt hệ thống dạng key-value.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| `key` | string | ✅ | Tên setting |
| `value` | string | ✅ | Giá trị |
| `updatedAt` | ISO 8601 | ✅ | Ngày cập nhật |

**Default settings:**
| Key | Default Value | Description |
|-----|---------------|-------------|
| `admin_password` | `admin@123` | Mật khẩu admin |
| `admin_email` | `admin@vuihoc.pro` | Email admin |

---

## 9. Row Level Security (RLS) Policies

VuiHọc Pro sử dụng RLS để kiểm soát quyền truy cập dữ liệu ở tầng database.

### Tổng quan trạng thái RLS

| Bảng | RLS | Ghi chú |
|------|-----|---------|
| `users` | ✅ **Enabled** | Policies cho `anon` — SELECT/INSERT/UPDATE/DELETE |
| `app_settings` | ✅ **Enabled** | Policies cho `anon` — SELECT/INSERT/UPDATE |
| `classes` | ❌ Disabled | Unrestricted |
| `subjects` | ❌ Disabled | Unrestricted |
| `questions` | ❌ Disabled | Unrestricted |
| `exam_periods` | ❌ Disabled | Unrestricted |
| `quiz_settings` | ❌ Disabled | Unrestricted |
| `results` | ❌ Disabled | Unrestricted |

### Policies chi tiết

**Bảng `users`:**
- `Allow public read access on users` — SELECT cho `anon`
- `Allow public insert on users` — INSERT cho `anon`
- `Allow public update on users` — UPDATE cho `anon`
- `Allow public delete on users` — DELETE cho `anon`

**Bảng `app_settings`:**
- `Allow public read access on app_settings` — SELECT cho `anon`
- `Allow public insert on app_settings` — INSERT cho `anon`
- `Allow public update on app_settings` — UPDATE cho `anon`

> **Lưu ý bảo mật**: Hiện tại app dùng `anon` key với policy `USING (true)`. Authentication được xử lý ở tầng application (6-char code login). Khi mở rộng quy mô, nên chuyển sang Supabase Auth + JWT-based policies.

> **Migration file**: [`docs/migrations/002_rls_policies.sql`](migrations/002_rls_policies.sql)

---

*Tổng cộng: **8 bảng (Tables)**, **~80 columns** | Lần cuối cập nhật (Supabase Migration): 2026-04-22*
