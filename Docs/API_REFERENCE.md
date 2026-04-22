# 📡 VuiHọc Pro — API Reference

> Tính từ phiên bản trực tuyến hiện tại (v1.1+), toàn bộ logic backend đã chuyển hẳn sang **Supabase PostgreSQL**.
> File này liệt kê các Interface / Hàm ảo được đóng gói trong SDK của file `js/api.js`. 
> Cú pháp tương tác dưới đây là dạng Payload gửi cho hàm wrapper `api.<functionName>(...)`.

---

## Base Connector

Truy cập qua wrapper frontend:
```javascript
import api from './api.js';
// Thực hiện gọi hàm trực tiếp từ SDK thay vì POST/GET URL. Ví dụ:
// const res = await api.getSubjects(6);
```

## Response Type (Quy ước chung cho toàn bộ API SDK)
```json
// Success
{ "data": { ... } }

// Error
{ "error": "Mã đăng nhập không hợp lệ!" }
```

---

## 🔐 Auth Endpoints (3)

### `login` — Đăng nhập bằng code
| Field | Value |
|-------|-------|
| Method | GET/POST |
| Params | `code` (string, 6 chars) |

**Request:**
```json
{ "action": "login", "code": "Hs2025" }
```

**Response (success):**
```json
{
  "data": {
    "id": "S001",
    "code": "Hs2025",
    "name": "Nguyễn Minh Bảo",
    "email": "bao@parent.com",
    "role": "student",
    "classId": "C6A1",
    "teacherId": "T001",
    "status": "active"
  }
}
```

---

### `adminLogin` — Đăng nhập Admin
| Field | Value |
|-------|-------|
| Method | POST |
| Params | `username`, `password` |

**Request:**
```json
{ "action": "adminLogin", "username": "admin", "password": "admin@123" }
```

---

### `changePassword` — Đổi mật khẩu Admin
| Field | Value |
|-------|-------|
| Method | POST |
| Params | `currentPassword`, `newPassword` |

---

## 👥 User Endpoints (5)

### `getUsers` — Danh sách tất cả users
```json
{ "action": "getUsers" }
```

### `createUser` — Tạo user mới
```json
{
  "action": "createUser",
  "name": "Trần Văn B",
  "email": "b@school.edu.vn",
  "role": "student",
  "classId": "C6A1",
  "teacherId": "T001"
}
```
**Response:** `{ "data": { "success": true, "id": "uuid", "code": "Ab3xY7" } }`

> 📧 Nếu có email, hệ thống tự gửi mã đăng nhập qua email.

### `updateUser` — Cập nhật user
```json
{ "action": "updateUser", "id": "S001", "name": "Tên mới", "email": "new@email.com" }
```

### `deleteUser` — Vô hiệu hóa user (soft delete)
```json
{ "action": "deleteUser", "id": "S001" }
```

### `resetCode` — Reset mã đăng nhập
```json
{ "action": "resetCode", "userId": "S001" }
```
**Response:** `{ "data": { "success": true, "newCode": "Xy9z2K" } }`

---

## 🏫 Class Endpoints (3)

### `getClasses`
```json
{ "action": "getClasses" }
```

### `createClass`
```json
{ "action": "createClass", "name": "Lớp 6A3", "gradeLevel": 6, "teacherId": "T001" }
```

### `updateClass`
```json
{ "action": "updateClass", "id": "C6A1", "name": "Lớp 6A1 (Mới)" }
```

---

## 📚 Subject Endpoints (3)

### `getSubjects`
```json
{ "action": "getSubjects", "gradeLevel": 6 }
```

### `createSubject`
```json
{ "action": "createSubject", "name": "Tin học", "gradeLevel": 6, "icon": "💻", "color": "#3b82f6" }
```

### `updateSubject`
```json
{ "action": "updateSubject", "id": "SUB01", "name": "Toán học" }
```

---

## 📅 Exam Period Endpoints (2)

### `getExamPeriods`
```json
{ "action": "getExamPeriods" }
```

### `createExamPeriod`
```json
{ "action": "createExamPeriod", "name": "Cuối kỳ 2", "gradeLevel": 6 }
```

---

## ❓ Question Endpoints (6)

### `getQuestions` — Lấy câu hỏi (có filter)
```json
{ "action": "getQuestions", "subjectId": "SUB01", "examPeriodId": "EP04" }
```

### `getRandomQuestions` — Lấy ngẫu nhiên cho quiz
```json
{ "action": "getRandomQuestions", "subjectId": "SUB01", "examPeriodId": "EP04", "count": 10 }
```
> Tự động shuffle thứ tự câu hỏi và đáp án.

### `createQuestion` — Tạo câu hỏi
```json
{
  "action": "createQuestion",
  "subjectId": "SUB01",
  "examPeriodId": "EP04",
  "teacherId": "T001",
  "type": "multiple_choice",
  "questionText": "1 + 1 = ?",
  "options": [
    { "text": "2", "isCorrect": true },
    { "text": "3", "isCorrect": false },
    { "text": "4", "isCorrect": false },
    { "text": "5", "isCorrect": false }
  ],
  "explanation": "1 cộng 1 bằng 2",
  "hint": "Đếm ngón tay",
  "difficulty": "easy"
}
```

### `bulkCreateQuestions` — Import nhiều câu hỏi
```json
{
  "action": "bulkCreateQuestions",
  "questions": [
    { "subjectId": "SUB01", "type": "multiple_choice", "questionText": "...", "options": [...] },
    { "subjectId": "SUB01", "type": "fill_blank", "questionText": "...", "correctAnswer": "..." }
  ]
}
```

### `updateQuestion`
```json
{ "action": "updateQuestion", "id": "Q001", "questionText": "Câu hỏi mới" }
```

### `deleteQuestion` — Soft delete
```json
{ "action": "deleteQuestion", "id": "Q001" }
```

---

## 📝 Quiz Settings Endpoints (2)

### `getQuizSettings`
```json
{ "action": "getQuizSettings", "teacherId": "T001" }
```

### `saveQuizSetting`
```json
{
  "action": "saveQuizSetting",
  "teacherId": "T001",
  "subjectId": "SUB01",
  "examPeriodId": "EP04",
  "classId": "C6A1",
  "minQuestions": 10
}
```

---

## 📊 Result Endpoints (3)

### `saveResult` — Lưu kết quả làm bài
```json
{
  "action": "saveResult",
  "studentId": "S001",
  "studentName": "Nguyễn Minh Bảo",
  "subjectId": "SUB01",
  "subjectName": "Toán",
  "examPeriodId": "EP04",
  "classId": "C6A1",
  "date": "2026-04-18",
  "durationSeconds": 1500,
  "totalQuestions": 10,
  "correctCount": 8,
  "wrongCount": 2,
  "score": 8.0,
  "percentage": 80
}
```

### `getStudentResults`
```json
{ "action": "getStudentResults", "studentId": "S001" }
```

### `getClassResults`
```json
{ "action": "getClassResults", "classId": "C6A1" }
```

---

## 📈 Stats Endpoints (2)

### `getAdminStats`
```json
{ "action": "getAdminStats" }
```
**Response:**
```json
{
  "data": {
    "totalTeachers": 2,
    "totalStudents": 5,
    "totalQuestions": 10,
    "totalSubjects": 7
  }
}
```

### `getTeacherStats`
```json
{ "action": "getTeacherStats", "teacherId": "T001" }
```

---

## 🔧 System Endpoints (2)

### `ping` — Health check
```json
{ "action": "ping" }
```
**Response:** `{ "data": { "status": "ok", "timestamp": "2026-04-18T..." } }`

### `initDB` — Khởi tạo database
```json
{ "action": "initDB" }
```

---

*Tổng cộng: **26 endpoints** | Cập nhật: 2026-04-18*
