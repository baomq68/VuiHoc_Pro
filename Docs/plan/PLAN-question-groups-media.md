# PLAN: Tính năng Nhóm Câu Hỏi & Hỗ trợ Đa phương tiện (Audio/Video)

## 🎯 1. Bối cảnh & Yêu cầu
- Cập nhật hỗ trợ định dạng Âm thanh (Audio MP3) và Video (MP4) cho hệ thống bài giảng/câu hỏi, cực kỳ thiết thực cho các dạng bài phân tích hoặc nghe hiểu môn Tiếng Anh.
- Hỗ trợ 2 hình thức: Tải trực tiếp (Upload lên Supabase Storage) hoặc dán link đa nguồn như **Google Drive, YouTube, OneDrive** (để giảm tải chi phí sử dụng bucket nếu cần lưu trữ lượng lớn Media nặng).
- Mở rộng cấu trúc nghiệp vụ: 1 Đề bài lớn (Passage / Context / Biểu đồ số liệu / Video) có thể đi kèm với nhiều câu hỏi con, khai thác dữ kiện chung.

## 💬 2. Socratic Gate & Quyết định Kiến trúc

### Ý 1: Về Lưu trữ và Cấp nguồn Media (Audio/Video)
- **2 Phương thức Nguồn phát**: Giáo viên có quyền chọn Upload file trưc tiếp (up lên `vuihoc-assets`) HOẶC Dán link đa nguồn (hệ thống sử dụng kỹ thuật Extract Link để tự động xử lý stream cho **Google Drive, OneDrive, Youtube**).
- **Định dạng mở rộng**: Hỗ trợ cả file tĩnh `.mp3`, `.mp4` và nền tảng nhúng (iframe YouTube).
- **Thay đổi Database**: Sửa việc dự kiến thêm cột `questionAudio` thành `mediaUrl` (text) và một cột định danh loại hình media `mediaType` (`none` / `audio` / `video` / `image`) để linh hoạt khi UI Component sinh ra trình phát (Player).

### Ý 2: Cấu trúc Database (Schema) cho "Câu hỏi chùm"
Ứng dụng phương án thiết kế Đệ quy - Tự tham chiếu (Self-referencing):
- Cột mới: Thêm cột `parentId` (UUID nullable) vào bảng `Questions` trỏ về ID câu hỏi cha.
- Bổ sung type: `group_context` (Dành cho việc chỉ hiển thị đoạn văn / video / đề tài gốc mà k xếp loại chấm điểm).
- Quy tắc: Các câu hỏi con khai thác chung cụm đó (1, 2, 3...) sẽ có `parentId = group_context.id`.

### Ý 3: Behavior làm bài & Sinh đề thi
- Khi thuật toán sinh đề bốc xác suất hệ bài làm, sẽ **Bốc nguyên Cả Cụm** (không xé lẻ). Số câu con của cụm sẽ được đếm để trừ hao vào tổng `minQuestions` do giáo viên set.
- Render UI học sinh: Ở trình làm bài, Parent Item (đề bài chung) sẽ hiển thị đầu tiên và có thể dính (Sticky) trên khu vực thanh cuộn, chừa chỗ không gian cuộn cho các câu con bên dưới hoặc chia màn hình đôi trên giao diện ngang của máy tính bảng/PC.

---

## 🛠️ 3. Task Breakdown (Chi tiết Kế hoạch Thực thi)

### Phase 1: Database Migration (Supabase)
- [x] Alter bảng `Questions` thêm cột `mediaUrl` (text, url rỗng), `mediaType` (enum). → `docs/migrations/001_add_media_and_groups.sql`
- [x] Alter bảng `Questions` thêm cột `parentId` (FK trỏ ngược về bảng `Questions` id).
- [x] Khai báo Enums type: `group_context`.

### Phase 2: Cập nhật API & Logistics (Backend Layer JS)
- [x] Hàm `api.uploadMedia`: Nâng cấp từ `uploadQuestionImage` để xử lý mimetypes mới và kiểm soát dung lượng file up.
- [x] Hàm tiện ích `utils.parseMediaLink(url)`: Phân tích cú pháp URL để biến đổi link share (Drive, OneDrive) thành dạng direct streaming HOẶC trích xuất Video ID của YouTube để tạo luồng Iframe an toàn.
- [x] Viết hàm `api.createQuestionGroup`: Xử lý giao dịch ảo insert câu cha trước -> lấy tham số ID -> map vào mảng -> gọi bulk insert cho mảng câu con.
- [x] Sửa lại logic `api.getRandomQuestions(minQs)`: Filter loại bỏ các câu con ra khỏi nhóm random ban đầu, chỉ random Cụm + Câu đơn. Khi bốc trúng Cụm, tự động pull toàn bộ câu con bồi đắp vào cho đủ số lượng.

### Phase 3: Bảng điều khiển Giáo viên (Teacher Portal)
- [x] Giao diện Form động "Thêm Group / Audio / Video": Thiết kế Tab Switch chọn nguồn (Upload / Link Đa Nguồn: Drive, OneDrive, Youtube). Tự động nhận diện nhà cung cấp link.
- [x] Giao diện List: Style phân cấp (Hierarchy Tree) hiển thị câu Cha in đậm, câu Con có biểu tượng nhánh cây thuộc cha.

### Phase 4: Giao diện Bài thi Học sinh (Student Portal)
- [x] Tạo Component Audio / Video Player thiết kế bo góc, hoạt hình kẹo mút (Candy Pop Theme) ẩn giấu những Controls gốc, phù hợp mọi dòng iPad học ở trường.
- [x] Xây dựng Grid / Flex Component "Context Passage". Khi render nhận diện đúng cây DOM để gắn chặt vào view, giúp học sinh thuận tiện kéo các câu trả lời mà không phải rướn lên đọc đề lần nữa.

---
**Nơi lưu trữ**: `docs/plan/PLAN-question-groups-media.md`
