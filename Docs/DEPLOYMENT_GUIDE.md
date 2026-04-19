# 🚀 VuiHọc Pro — Hướng dẫn Triển khai (Deployment Guide)

> **SSOT**: Đây là tài liệu chính thức duy nhất cho mọi thông tin triển khai VuiHọc Pro.

---

## 1. Thông tin Production

| Thuộc tính | Giá trị |
|------------|---------|
| **URL Production** | https://vuihoc-pro.vercel.app |
| **Vercel Project** | `baomq68s-projects/vuihoc-pro` |
| **Vercel Dashboard** | https://vercel.com/baomq68s-projects/vuihoc-pro |
| **Deployment ID** | `dpl_5BSXgnYXoFRRwEKVphJf7e6BfdNV` |
| **Ngày deploy lần đầu** | 2026-04-18 |
| **Hosting Provider** | Vercel (Free Tier) |
| **CDN** | Vercel Edge Network (Global) |

---

## 2. Kiến trúc Triển khai

```
┌─────────────────────┐     HTTPS/JSON      ┌──────────────────────┐
│   Vercel CDN        │ ◄──────────────────► │  Google Apps Script  │
│   (Static Files)    │   fetch() calls      │  (Backend API)       │
│                     │                      │                      │
│  index.html         │                      │  Code.gs (Router)    │
│  css/*.css          │                      │  AuthService.gs      │
│  js/*.js            │                      │  QuestionService.gs  │
│                     │                      │  ResultService.gs    │
└─────────────────────┘                      └──────────┬───────────┘
                                                        │
                                                        ▼
                                             ┌──────────────────────┐
                                             │  Google Sheets       │
                                             │  (Database - 8 tabs) │
                                             └──────────────────────┘
```

---

## 3. Cấu hình Vercel (`vercel.json`)

| Cấu hình | Giá trị | Mục đích |
|-----------|---------|----------|
| `cleanUrls` | `true` | Bỏ `.html` khỏi URL |
| CSS Cache | `max-age=31536000, immutable` | Cache CSS 1 năm (có cache-bust bằng `?v=`) |
| JS Cache | `max-age=86400, stale-while-revalidate=3600` | Cache JS 1 ngày, revalidate nền 1 giờ |
| Security | `X-Frame-Options: DENY` | Chống clickjacking |
| Security | `X-Content-Type-Options: nosniff` | Chống MIME sniffing |
| Security | `X-XSS-Protection: 1` | Chống XSS |
| SPA Rewrite | `/(.*) → /index.html` | Client-side routing (hash-based) |

---

## 4. Tối ưu Đọc/Ghi (API Caching Layer)

### 4.1 Vấn đề
Google Apps Script có **cold start delay 2-5 giây** và Google Sheets query chậm khi dữ liệu lớn.
Mỗi lần học sinh chuyển trang, frontend gọi lại toàn bộ API (`getSubjects`, `getExamPeriods`, `getClasses`...).

### 4.2 Giải pháp: `ApiCache` (In-Memory Cache)
File `js/api.js` chứa module `ApiCache` với cơ chế:

| Cơ chế | Mô tả |
|--------|-------|
| **TTL-based Expiry** | Mỗi endpoint có thời gian cache riêng |
| **Smart Invalidation** | Thao tác ghi (POST) tự động xóa cache liên quan |
| **Transparent** | `Api.get()` tự check cache trước khi gọi network |

### 4.3 Bảng TTL Cache

| Endpoint | TTL | Lý do |
|----------|-----|-------|
| `getSubjects` | 5 phút | Dữ liệu rất ít thay đổi |
| `getExamPeriods` | 5 phút | Dữ liệu rất ít thay đổi |
| `getClasses` | 5 phút | Dữ liệu rất ít thay đổi |
| `getUsers` | 2 phút | Admin thỉnh thoảng thêm user |
| `getQuizSettings` | 2 phút | Teacher thỉnh thoảng sửa |
| `getAdminStats` | 1 phút | Dashboard stats |
| `getTeacherStats` | 1 phút | Dashboard stats |
| `getQuestionCountsByPeriod` | 30 giây | Cần tương đối fresh |
| `getQuestions` | 30 giây | Cần tương đối fresh |
| *Các endpoint khác* | Không cache | Dữ liệu quá dynamic |

### 4.4 Invalidation Map (Khi ghi → Xóa cache nào?)

| Thao tác Ghi | Cache bị xóa |
|---------------|-------------|
| `createQuestion` / `deleteQuestion` | `getQuestions`, `getQuestionCountsByPeriod`, `getTeacherStats`, `getAdminStats` |
| `updateQuestion` | `getQuestions`, `getQuestionCountsByPeriod` |
| `createUser` / `deleteUser` | `getUsers`, `getAdminStats` |
| `saveQuizSetting` / `deleteQuizSetting` | `getQuizSettings` |
| `saveResult` | `getStudentResults`, `getClassResults`, `getTeacherStats` |

### 4.5 Hiệu quả ước tính
- **Giảm 70-80% API calls** cho các trang liên tục điều hướng (Teacher Dashboard, Student Home)
- **Giảm latency** từ ~2-5s (cold start) xuống **0ms** cho cached data
- **Không ảnh hưởng tính nhất quán**: Mọi write đều invalidate cache tương ứng

---

## 5. Quy trình Deploy

### 5.1 Lần đầu (Đã hoàn thành)
```bash
# 1. Cài Vercel CLI
npx vercel --version

# 2. Deploy
npx vercel deploy --prod
# → Theo link OAuth để đăng nhập
# → Project tự động tạo tên: vuihoc-pro
```

### 5.2 Các lần tiếp theo
```bash
# Từ thư mục c:\Projects\VuiHoc_Pro
npx vercel deploy --prod
```

### 5.3 Checklist trước khi Deploy
- [ ] `js/config.js` → `API_URL` trỏ đúng GAS deploy URL mới nhất
- [ ] Không commit credentials nhạy cảm (API keys, passwords)
- [ ] Test local trước (mở `index.html` trên trình duyệt)
- [ ] Backend GAS đã deploy phiên bản mới nhất (nếu có thay đổi backend)

---

## 6. File bị loại khỏi Deploy (`.vercelignore`)

| Thư mục/File | Lý do loại |
|--------------|-----------|
| `Data/` | File Excel gốc của đề thi, không serve |
| `gas/` | Source code backend GAS, deploy riêng trên Apps Script |
| `scripts/` | Script Python ETL, chỉ dùng local |
| `docs/` | Tài liệu nội bộ, không serve |
| `extracted_images/` | Ảnh tạm từ quá trình parse đề |
| `temp_*.json`, `temp_*.txt` | File tạm |

---

## 7. Troubleshooting

### 7.1 Lỗi "Deployment failed"
- Kiểm tra `vercel.json` có syntax đúng không
- Chạy `npx vercel logs <deployment-url>` để xem chi tiết

### 7.2 API gọi lỗi sau deploy
- Kiểm tra `API_URL` trong `js/config.js` có đúng không
- GAS Web App phải deploy dạng "Anyone" (không chỉ "Only myself")
- Kiểm tra Google Sheets có public access không

### 7.3 Cache cũ không refresh
- User hard-refresh: `Ctrl + Shift + R`
- Hoặc đợi TTL hết hạn (tối đa 5 phút cho stable data)
- Dev: Gọi `ApiCache.clear()` trong Console

---

*Cập nhật lần cuối: 2026-04-18 | Maintainer: Tiểu Bảo (Antigravity)*
