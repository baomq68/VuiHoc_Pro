# 🗄️ VuiHọc Pro — Database Schema

> Google Sheets `VuiHoc_Pro_DB` — 8 sheets
> Spreadsheet ID: `1TCWFX5XLzm5f1QIZDRD6XYIMESX1-N-DzBg3Z9xmh2c`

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

Ngân hàng câu hỏi — bảng lớn nhất, hỗ trợ 3 loại câu hỏi.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| `id` | string (UUID) | ✅ | Primary key |
| `subjectId` | string (FK) | ✅ | Ref → Subjects.id |
| `examPeriodId` | string (FK) | ✅ | Ref → ExamPeriods.id |
| `teacherId` | string (FK) | ✅ | Giáo viên tạo câu hỏi |
| `type` | enum | ✅ | `multiple_choice` / `fill_blank` / `matching` |
| `questionText` | string | ✅ | Nội dung câu hỏi |
| `questionImage` | string | ❌ | URL hình ảnh (nếu có) |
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

> ⚡ = Required tùy `type`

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

> **Denormalization**: `studentName`, `subjectName` được lưu trùng để query nhanh hơn (Google Sheets không có JOIN).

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

*Tổng cộng: **8 sheets**, **~80 columns** | Cập nhật: 2026-04-18*
