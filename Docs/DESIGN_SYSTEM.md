# 🎨 VuiHọc Pro — Design System "Candy Pop"

> Hệ thống thiết kế tươi sáng, bo tròn, thân thiện — dành cho trẻ em lớp 1 đến lớp 6.

---

## 1. Design Tokens

### 1.1 Colors (HSL)

**Primary Palette:**
| Token | Value | Preview | Dùng cho |
|-------|-------|---------|----------|
| `--primary` | `hsl(236, 78%, 66%)` | 🟣 Purple | CTA, links, active states |
| `--primary-light` | `hsl(236, 78%, 76%)` | 🔮 Light Purple | Hover, backgrounds |
| `--primary-dark` | `hsl(236, 78%, 50%)` | 💜 Dark Purple | Text on light bg |

**Accent Colors:**
| Token | Value | Dùng cho |
|-------|-------|----------|
| `--accent-pink` | `hsl(340, 82%, 59%)` | Girls accent, alerts |
| `--accent-orange` | `hsl(25, 95%, 60%)` | Warnings, highlights |
| `--accent-teal` | `hsl(162, 73%, 46%)` | Success, correct |

**Semantic Colors:**
| Token | Dùng cho |
|-------|----------|
| `--success` | Đáp án đúng, xác nhận |
| `--danger` | Đáp án sai, lỗi, xóa |
| `--warning` | Cảnh báo, pending |
| `--info` | Thông tin, gợi ý |

**Subject Colors:**
| Token | Môn học |
|-------|--------|
| `--subject-math` | Toán (purple) |
| `--subject-english` | Tiếng Anh (pink) |
| `--subject-science` | KHTN (teal) |
| `--subject-history` | Lịch sử & Địa lí (orange) |
| `--subject-literature` | Ngữ văn (violet) |
| `--subject-civics` | GDCD (amber) |
| `--subject-technology` | Công nghệ (blue) |

### 1.2 Typography

| Token | Value | Dùng cho |
|-------|-------|----------|
| `--font-family` | `'Nunito', sans-serif` | Tất cả text |
| `--font-size-xs` | `0.75rem` (12px) | Caption, metadata |
| `--font-size-sm` | `0.875rem` (14px) | Labels, secondary |
| `--font-size-base` | `1rem` (16px) | Body text |
| `--font-size-lg` | `1.125rem` (18px) | Subheadings |
| `--font-size-xl` | `1.5rem` (24px) | Headings |
| `--font-size-2xl` | `2rem` (32px) | Page titles |
| `--font-size-3xl` | `2.5rem` (40px) | Hero text |

### 1.3 Spacing

Scale dựa trên `4px` base:
```
--space-1:  0.25rem  (4px)
--space-2:  0.5rem   (8px)
--space-3:  0.75rem  (12px)
--space-4:  1rem     (16px)
--space-6:  1.5rem   (24px)
--space-8:  2rem     (32px)
--space-12: 3rem     (48px)
--space-16: 4rem     (64px)
```

### 1.4 Border Radius

| Token | Value | Dùng cho |
|-------|-------|----------|
| `--radius-sm` | `6px` | Chips, tags |
| `--radius-md` | `10px` | Inputs, small cards |
| `--radius-lg` | `16px` | Cards, modals |
| `--radius-xl` | `24px` | Hero sections |
| `--radius-full` | `9999px` | Avatars, pills |

### 1.5 Shadows

| Token | Dùng cho |
|-------|----------|
| `--shadow-sm` | Cards resting |
| `--shadow-md` | Cards hover |
| `--shadow-lg` | Modals, dropdowns |
| `--shadow-xl` | Hero sections |

---

## 2. Component Catalog

### 2.1 Buttons
| Class | Dùng cho | Ví dụ |
|-------|----------|-------|
| `.btn.btn-primary` | CTA chính | "Đăng nhập", "Bắt đầu ôn" |
| `.btn.btn-success` | Xác nhận | "Lưu", "Tạo" |
| `.btn.btn-danger` | Hành động nguy hiểm | "Xóa" |
| `.btn.btn-outline` | CTA phụ | "Quay lại" |
| `.btn.btn-ghost` | Link-style | "Hủy" |
| `.btn.btn-pill` | Bo tròn hoàn toàn | "Xem thống kê" |
| `.btn.btn-lg` | Nút lớn (cho trẻ em) | Login button |

### 2.2 Cards
| Class | Dùng cho |
|-------|----------|
| `.card` | Container chung |
| `.card.card-subject` | Card chọn môn học |
| `.card.card-hover` | Card có hover effect |

### 2.3 Forms
| Class | Dùng cho |
|-------|----------|
| `.form-group` | Wrapper cho label + input |
| `.form-input` | Text input |
| `.form-select` | Dropdown select |
| `.code-input-group` | 6 ô nhập mã đăng nhập |

### 2.4 Others
| Component | Class | Dùng cho |
|-----------|-------|----------|
| Toast | `.toast` | Thông báo (success/error/info) |
| Modal | `.modal-overlay` + `.modal` | Dialog |
| Chip | `.chip` | Tag, filter pills |
| Avatar | `.avatar` | Initials circle |
| Spinner | `.spinner` | Loading indicator |
| Empty State | `.empty-state` | Khi không có data |
| Stat Card | `.stat-card` | Dashboard metrics |

---

## 3. Layout System

### 3.1 Breakpoints
| Breakpoint | Width | Target |
|------------|-------|--------|
| Mobile | `≤ 480px` | Điện thoại |
| Tablet | `≤ 768px` | iPad |
| Desktop | `≤ 1024px` | Laptop |
| Wide | `> 1024px` | Monitor |

### 3.2 Grid
```css
.grid-auto {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: var(--space-6);
}
```

### 3.3 Page Layout
```
┌──────────────────────────────────────────────┐
│                   Navbar                      │
├──────────────────────────────────────────────┤
│                                               │
│              .page-container                  │
│                                               │
│   ┌─────────────────────────────────────┐    │
│   │            .container               │    │
│   │     (max-width: 1200px, centered)   │    │
│   └─────────────────────────────────────┘    │
│                                               │
├──────────────────────────────────────────────┤
│                   Footer                      │
└──────────────────────────────────────────────┘
```

---

## 4. Animation Catalog

| Keyframe | Duration | Dùng cho |
|----------|----------|----------|
| `fadeInUp` | 0.4s | Page load, card appear |
| `slideInRight` | 0.3s | Toast notifications |
| `bounce` | 1s infinite | Loading icons |
| `pulse` | 2s infinite | Attention grabbers |
| `shake` | 0.5s | Error feedback |
| `confettiDrop` | 1.5s | Result celebration |
| `float` | 3s infinite | Decorative elements |
| `progressFill` | 1s | Score circle animation |

### Stagger Pattern
```css
.stagger-children > * {
  animation-delay: calc(var(--i, 0) * 0.05s);
}
```

---

## 5. Accessibility

| Feature | Implementation |
|---------|---------------|
| Color contrast | Tất cả text đạt WCAG AA (4.5:1) |
| Focus visible | `:focus-visible` outline trên tất cả interactive elements |
| Reduced motion | `@media (prefers-reduced-motion)` tắt animations |
| Font size | Base 16px, không dùng px cố định cho text |
| Touch target | Minimum 44×44px cho mobile buttons |

---

*Design System "Candy Pop" v1.0 | Font: Nunito | Cập nhật: 2026-04-18*
