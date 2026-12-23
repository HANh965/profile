# Design System: Dev Portfolio & Lab

**Vai trò:** Full-stack Web Developer · Information Security · Creative Dev
**Đối tượng:** nhà tuyển dụng và khách freelance. Trong 10 giây họ phải biết bạn là ai, làm được gì, liên hệ ở đâu.
**Hướng:** Editorial Minimalism + Swiss Grid. Nền giấy sáng, chữ đen than, đường kẻ 1px, một màu nhấn xanh rêu.

**Nguyên tắc**
1. Chữ và lưới làm bố cục. Không gradient, không glow, không đổ bóng.
2. Căn trái, thẳng theo cột. Khoảng trắng phân nhóm trước, đường kẻ sau.
3. Màu nhấn chỉ dành cho tương tác và trạng thái.
4. Điểm táo bạo duy nhất là vật thể 3D ở Hero.

---

## 1. Color Tokens

| Token | Hex | Dùng cho | Tương phản trên paper |
|---|---|---|---|
| `--paper` | `#F5F3EE` | Nền trang | |
| `--surface` | `#FCFBF8` | Card, input | |
| `--sunken` | `#EBE8E1` | Hover, code block | |
| `--ink` | `#171716` | Heading, body | 16.18:1 |
| `--ink-2` | `#4A4843` | Mô tả | 8.24:1 |
| `--ink-3` | `#66635C` | Meta, caption | 5.40:1 |
| `--line` | `#D6D2C8` | Đường kẻ trang trí | |
| `--line-strong` | `#8A867D` | Viền input, control (trên paper/surface) | 3.27:1 |
| `--accent` | `#2F4B39` | Link, CTA, focus | 8.66:1 |
| `--accent-hover` | `#213629` | Hover/active | 11.66:1 |
| `--danger` | `#9B2C1F` | Chỉ báo lỗi | 6.83:1 |

```css
:root {
  color-scheme: light;
  --paper: #F5F3EE;
  --surface: #FCFBF8;
  --sunken: #EBE8E1;
  --ink: #171716;
  --ink-2: #4A4843;
  --ink-3: #66635C;
  --line: #D6D2C8;
  --line-strong: #8A867D;
  --accent: #2F4B39;
  --accent-hover: #213629;
  --on-accent: #FCFBF8;
  --danger: #9B2C1F;
}
```

Tỉ lệ diện tích: khoảng 90% paper/surface, 8% ink, dưới 2% accent. Không có dark mode mặc định.

---

## 2. Typography

| Vai trò | Font | Weight | Biến CSS |
|---|---|---|---|
| Display / Heading | **Bricolage Grotesque** | 500, 600 | `--font-display` |
| Body / UI | **Be Vietnam Pro** | 400, 500 | `--font-body` |
| Mono | **IBM Plex Mono** | 400, 500 | `--font-mono` |

Cả ba có subset `vietnamese` trên Google Fonts. Nạp bằng `next/font/google` với `subsets: ['latin', 'vietnamese']`, `display: 'swap'`.

| Style | Size | Line-height | Tracking | Font |
|---|---|---|---|---|
| `display` | `clamp(2.75rem, 1.5rem + 5.5vw, 7rem)` | 1.08 | -0.025em | Display 600 |
| `h1` | `clamp(2.25rem, 1.6rem + 2.8vw, 4.5rem)` | 1.12 | -0.02em | Display 600 |
| `h2` | `clamp(1.75rem, 1.4rem + 1.5vw, 3rem)` | 1.18 | -0.015em | Display 500 |
| `h3` | `clamp(1.375rem, 1.2rem + 0.7vw, 2rem)` | 1.25 | -0.01em | Display 500 |
| `lead` | `clamp(1.125rem, 1.05rem + 0.35vw, 1.375rem)` | 1.6 | 0 | Body 400 |
| `body` | `1rem` | 1.7 | 0 | Body 400 |
| `ui` | `0.9375rem` | 1.4 | 0 | Body 500 |
| `meta` | `0.8125rem` | 1.5 | 0.01em | Mono 400 |

**Quy tắc tiếng Việt**
- Heading không dùng line-height dưới 1.08, tránh chồng dấu (Ễ, Ộ, Ữ).
- Reveal chữ bằng mask phải chừa `padding-block: 0.15em`.
- Không viết hoa toàn bộ. Đoạn văn tối đa `65ch`.
- Mono chỉ cho số chỉ mục, tag, năm, giờ, tọa độ.

---

## 3. Grid & Spacing

| Breakpoint | Cột | Gutter | Lề trang |
|---|---|---|---|
| `< 768px` | 4 | 16px | 20px |
| `768–1023px` | 8 | 20px | 32px |
| `≥ 1024px` | 12 | 24px | 48px |

- Container tối đa `1440px`.
- Desktop: tiêu đề section ở cột 1–3, nội dung ở cột 4–12. Mobile: xếp dọc.
- Hero desktop: chữ ở cột 1–8, 3D ở cột 8–12, không che chữ.

**Spacing (bước 4px):** `4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128 · 160`

| Ngữ cảnh | Giá trị |
|---|---|
| Khoảng cách section | `clamp(4rem, 10vw, 10rem)` |
| Heading đến nội dung | 24–48px |
| Padding project row | 24px mobile, 40px desktop |
| Padding card | 20px mobile, 32px desktop |

---

## 4. Border, Radius, Elevation

- Border: `1px solid var(--line)`. Không dùng viền dày để trang trí.
- `--radius-0: 0` cho section, row, ảnh.
- `--radius-sm: 2px` cho button, input, tag.
- `--radius-md: 6px` chỉ cho menu nổi, dialog.
- Shadow: không dùng. Phân lớp bằng nền và viền.
- Focus: `outline: 2px solid var(--accent); outline-offset: 3px`.

---

## 5. Component Rules

### Navbar
- Cao 64px mobile, 72px desktop. Sticky, nền `--paper` đặc, viền dưới 1px khi đã cuộn.
- Trái: tên. Giữa: Dự án, Lab, Giới thiệu. Phải: nút "Liên hệ".
- Mục hiện tại: gạch chân accent và `aria-current="page"`.
- Mobile: nút "Menu" mở overlay toàn màn hình, link cỡ `h2`. Khóa cuộn, giữ focus trong menu, Esc để đóng.

### Button

| Variant | Mặc định | Hover |
|---|---|---|
| `primary` | nền accent, chữ on-accent | nền accent-hover |
| `secondary` | viền line-strong, chữ ink | nền sunken |
| `text` | chữ accent, gạch chân | chữ accent-hover |

- Cao 44px (`md`), 52px (`lg`). Padding ngang 20px / 28px.
- Active: `translateY(1px)`. Disabled: opacity 0.45, không tương tác.
- Loading: giữ nguyên chiều rộng, đổi nhãn (ví dụ "Đang gửi…"), `aria-busy="true"`.
- Nhãn nói rõ hành động: "Xem dự án", "Tải CV", "Gửi tin nhắn".

### Project Row (mặc định cho danh sách dự án)
- Desktop: chỉ mục (cột 1) · tên + mô tả 1 dòng (cột 2–7) · tags (cột 8–10) · năm (cột 11–12).
- Mobile: chỉ mục và năm ở hàng đầu, rồi tên, mô tả, tags.
- Ngăn cách bằng đường 1px, không bo góc.
- Cả hàng bấm được, chỉ chứa một link thật.
- Hover/focus: nền sunken, tên dịch phải 8px, ảnh preview 4:3 rộng 280px trễ theo con trỏ.
- Cảm ứng: không preview theo con trỏ, hiện ảnh tĩnh trong hàng.

### Project Card (chỉ cho Lab / thử nghiệm)
- Ảnh 4:3, tên, một dòng mô tả, tags. Viền 1px, nền surface.
- Lưới 1 / 2 / 3 cột. Hover: viền chuyển ink, ảnh scale 1.02 trong khung.

### Tag
- Mono `meta`, viền 1px line, radius 2px, padding 4px 8px, chữ ink-2.
- Không bấm được thì không có hover. Bộ lọc là `button` có `aria-pressed`, vùng chạm cao tối thiểu 44px, khi chọn nền ink chữ paper.
- Tối đa 4 tag mỗi dự án.

### Nội dung bắt buộc
- Mỗi case study: vấn đề, vai trò của bạn, giải pháp, kết quả đo được, link demo/repo.
- Dự án bảo mật: chỉ công bố phần được phép, ẩn tên hệ thống và chi tiết khai thác chưa vá.

---

## 6. Motion

```css
:root {
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in-out: cubic-bezier(0.76, 0, 0.24, 1);
  --dur-fast: 160ms;   /* màu, viền */
  --dur-base: 320ms;   /* hover, dịch chuyển */
  --dur-slow: 700ms;   /* hero, mở menu */
}
```

- Chỉ animate `transform` và `opacity` (màu nền/viền dùng `--dur-fast`).
- Một lần dàn cảnh lúc vào trang ở Hero, stagger 60ms. Không fade-up từng section.
- Lực cản theo con trỏ: `current += (target - current) * (1 - Math.exp(-8 * dt))`, `dt` tính bằng giây.
- Không chiếm quyền cuộn, không thay con trỏ hệ thống.
- `prefers-reduced-motion`: tắt stagger, trễ và dịch chuyển; 3D đứng yên.

---

## 7. Three.js (Hero)

**Vật thể:** lưới wireframe từ `IcosahedronGeometry`, một mảng đỉnh lõm nhẹ về phía con trỏ, gợi ý "bề mặt đang được dò quét". Nét ink opacity 0.25, đỉnh gần con trỏ chuyển accent.

| Hạng mục | Quy định |
|---|---|
| Geometry | Procedural, không model hay texture |
| Vẽ | `LineSegments` + `Points`, tối đa 3 draw calls, dưới 3.000 đỉnh |
| Vật liệu | Không transmission, không post-processing, không đèn |
| Biến dạng | Trong vertex shader, truyền con trỏ qua uniform |
| Chuyển động | Tự xoay 0.05 rad/s, nghiêng theo con trỏ tối đa 12° |
| DPR | `Math.min(devicePixelRatio, 1.5)` |
| Tải | `next/dynamic` với `ssr: false` trong client component, không chặn LCP |
| Tạm dừng | Khi ngoài viewport hoặc tab ẩn |
| Dọn dẹp | `dispose()` geometry, material, renderer; hủy rAF và listener |
| Fallback | Dưới 768px, `pointer: coarse` hoặc không có WebGL: SVG tĩnh, không tải Three.js |
| A11y | Canvas `aria-hidden="true"`, `pointer-events: none` |

---

## 8. Chỉ tiêu nghiệm thu

- 60fps trên laptop phổ thông; tụt dưới 45fps thì hạ DPR xuống 1.
- LCP < 2.5s, CLS < 0.1, INP < 200ms.
- WCAG 2.1 AA, dùng được hoàn toàn bằng bàn phím.
- Kiểm tra ở 360, 768, 1024, 1440px, không cuộn ngang.
