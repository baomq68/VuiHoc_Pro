# 🔧 VuiHọc Pro — Hướng dẫn Cài đặt

> Tài liệu này hướng dẫn chi tiết cách thiết lập toàn bộ hệ thống VuiHọc Pro từ đầu.

---

## Yêu cầu tiên quyết

- Tài khoản Google (để dùng Google Sheets + Apps Script)
- Trình duyệt Chrome/Edge (cho Apps Script Editor)
- Git (tùy chọn, để deploy lên Vercel)

---

## Bước 1: Tạo Google Sheets Database

1. Mở [Google Sheets](https://sheets.google.com) → **Bảng tính trống**
2. Đặt tên: `VuiHoc_Pro_DB`
3. Tạo **8 sheets** (tab) với tên chính xác sau:

| # | Tên Sheet | Mô tả |
|---|-----------|-------|
| 1 | `Users` | Danh sách giáo viên & học sinh |
| 2 | `Classes` | Danh sách lớp học |
| 3 | `Subjects` | Danh sách môn học |
| 4 | `ExamPeriods` | Danh sách kỳ thi |
| 5 | `Questions` | Ngân hàng câu hỏi |
| 6 | `QuizSettings` | Cài đặt bài ôn luyện |
| 7 | `Results` | Kết quả làm bài |
| 8 | `AppSettings` | Cài đặt hệ thống |

4. Copy **Spreadsheet ID** từ URL:
   ```
   https://docs.google.com/spreadsheets/d/[SPREADSHEET_ID]/edit
   ```

> ⚠️ **Lưu ý**: Không cần tạo headers — script `seedDatabase` sẽ tự động tạo.

---

## Bước 2: Tạo Google Apps Script Project

1. Mở [Google Apps Script](https://script.google.com) → **Dự án mới**
2. Đặt tên project: `VuiHoc_Pro_API`
3. Tạo **7 file** trong project (bấm dấu `+` → Script):

| File | Source |
|------|--------|
| `Code.gs` | Copy từ `gas/Code.gs` |
| `AuthService.gs` | Copy từ `gas/AuthService.gs` |
| `UserService.gs` | Copy từ `gas/UserService.gs` |
| `QuestionService.gs` | Copy từ `gas/QuestionService.gs` |
| `ResultService.gs` | Copy từ `gas/ResultService.gs` |
| `EmailService.gs` | Copy từ `gas/EmailService.gs` |
| `SeedData.gs` | Copy từ `gas/SeedData.gs` |

4. Trong `Code.gs`, cập nhật **SPREADSHEET_ID**:
   ```javascript
   const SPREADSHEET_ID = 'paste_id_tu_buoc_1_vao_day';
   ```

---

## Bước 3: Chạy Seed Data

1. Trong Apps Script Editor, chọn hàm `seedDatabase` từ dropdown
2. Bấm ▶️ **Chạy**
3. Lần đầu tiên sẽ yêu cầu **cấp quyền** → cho phép tất cả
4. Kiểm tra **Nhật ký thực thi** để xác nhận thành công
5. Mở Google Sheets để xác nhận dữ liệu đã được tạo

> ✅ Seed Data sẽ tạo: 7 môn học, 5 kỳ thi, 2 lớp, 5 users, 10 câu hỏi mẫu.

---

## Bước 4: Deploy Web App

1. Trong Apps Script, bấm **Triển khai** → **Triển khai mới**
2. Chọn loại: **Ứng dụng web**
3. Cấu hình:
   - **Thực thi bằng**: Tôi (your email)
   - **Ai có quyền truy cập**: Bất kỳ ai
4. Bấm **Triển khai**
5. Copy **URL** (dạng `https://script.google.com/macros/s/.../exec`)

---

## Bước 5: Cấu hình Frontend

Mở `js/config.js`, cập nhật API_URL:
```javascript
const CONFIG = {
  API_URL: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec',
  // ...
};
```

---

## Bước 6: Deploy lên Vercel (Tùy chọn)

### 6.1 Qua GitHub
1. Push code lên GitHub repository
2. Mở [Vercel](https://vercel.com) → **New Project** → Import từ GitHub
3. **Framework Preset**: Other
4. **Root Directory**: `.` (mặc định)
5. Bấm **Deploy**

### 6.2 Qua Vercel CLI
```bash
npm i -g vercel
cd VuiHoc_Pro
vercel
```

---

## Lưu ý quan trọng

### Re-deploy khi sửa Apps Script
Mỗi khi sửa code trong Apps Script:
1. Bấm **Triển khai** → **Quản lý triển khai**
2. Bấm icon bút chì (✏️) → **Phiên bản mới**
3. Bấm **Triển khai**

> ⚠️ **URL không đổi** sau khi re-deploy. Không cần cập nhật `config.js`.

### Giới hạn miễn phí
| Service | Giới hạn |
|---------|----------|
| Google Apps Script | 6 phút/execution, 20K calls/ngày |
| Google Sheets | ~10 triệu ô, ~10K rows hiệu quả |
| MailApp | 100 email/ngày |
| Vercel | 100 deployments/ngày, 100GB bandwidth/tháng |

---

*Cập nhật lần cuối: 2026-04-18*
