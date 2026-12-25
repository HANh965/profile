# Design System: 7-Season Floral Forest Portfolio

**Vai trò:** Full-stack Web Developer · Information Security · Creative Dev
**Đối tượng:** nhà tuyển dụng và khách freelance. Trong 10 giây họ biết bạn là ai, xem được 7 dự án và liên hệ ở đâu.
**Hướng mỹ thuật:** Editorial Minimalism + vườn hoa và rừng ban ngày, lối đi mở ở giữa. Lấy cảm hứng từ `katiasmet.com`, không sao chép.

---

## 1. Màu

### UI (chỉ light mode)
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

### 7 sinh thái (một dự án một sinh thái)

| # | Hoa | Trời | Sương | Núi | Cỏ | Cánh | Tán cây | uiAccent |
|---|---|---|---|---|---|---|---|---|
| 01 | Anh đào | #F3E3E2 | #FBF1EE | #D9AEB0 | #9DB56F | #F7A9B8 | #F4B6C2 | #3F3552 |
| 02 | Bạch trà | #DCEBE4 | #F0F6F1 | #9BB8AA | #6F9460 | #FFFDF7 | #3F6B52 | #2F4B39 |
| 03 | Diên vĩ | #DCDCF0 | #F2EEF8 | #9A97C4 | #7E9A72 | #7466C4 | #6F8F80 | #3B3E79 |
| 04 | Cúc họa mi | #F8ECCF | #FFF8E8 | #B9BC93 | #93AD55 | #FFFFFF | #7E9E52 | #5C4724 |
| 05 | Cẩm tú cầu | #CFE0EA | #EEF4F6 | #7FA0B5 | #6C9A78 | #86AEE8 | #4F7D6A | #294C60 |
| 06 | Mộc lan | #F6DECF | #FDF0E6 | #C9A08E | #98A45E | #FFE2CF | #7D9455 | #633A34 |
| 07 | Lưu ly | #D3E3F1 | #F1F6FA | #A9B8CC | #638562 | #7DB4EE | #35584A | #2B465E |

---

## 2. Chất lượng cảnh vật (bắt buộc)

- Hoa và cây dùng **ảnh sprite nền trong** (tranh vẽ hoặc ảnh chụp có giấy phép). Không dựng cánh hoa, lá, tán cây bằng `CircleGeometry`, hình nón hay khối.
- Mỗi sinh thái: 2 sprite hoa, 1 sprite cây. Dùng chung 1 atlas cỏ. WebP, cạnh dài tối đa 1024px, đặt tại `public/biomes/01` … `07`.
- Kích thước, chiều lật và sắc độ của sprite lệch nhau ngẫu nhiên. Không để lộ hàng lối lặp.
- Gió làm trong vertex shader: gốc đứng yên, ngọn lay, lệch pha theo vị trí.
- Phối cảnh khí quyển: càng xa càng ngả về màu sương. Núi 3 lớp, mép mềm.
- Tiền cảnh hơi nhòe (làm sẵn trong ảnh, không post-processing).
- Không đường viền, không mép răng cưa, không khối đa giác thấy rõ.

---

## 3. Typography

| Style | Size | Line-height | Font |
|---|---|---|---|
| Tiêu đề dự án | `clamp(2.25rem, 1.4rem + 4vw, 5.5rem)` | 1.1 | Bricolage Grotesque 600 |
| Tiêu đề panel | `clamp(1.5rem, 1.2rem + 1.5vw, 2.5rem)` | 1.2 | Bricolage Grotesque 500 |
| Body | `1rem` | 1.7 | Be Vietnam Pro 400 |
| UI | `0.9375rem` | 1.4 | Be Vietnam Pro 500 |
| Chỉ mục | `0.8125rem` | 1.5 | IBM Plex Mono 400 |

- Biến: `--font-display`, `--font-body`, `--font-mono`.
- Nạp bằng `next/font/google`, `subsets: ['latin', 'vietnamese']`, `display: 'swap'`.
- Tiêu đề là HTML đặt trên canvas, không dựng chữ trong Three.js. Hiện ra bằng mask, chừa `padding-block: 0.15em`.

---

## 4. Hình khối và khoảng trắng

- Nút và chỉ mục: radius `9999px`. Panel, ảnh: `20px`. Input: `12px`.
- Không dùng viền để phân vùng hay đóng khung. `--line` và `--line-strong` chỉ cho input và đường ngăn trong danh sách dài.
- Không đổ bóng cứng. Panel nổi dùng nền `--surface` opacity 0.92 + `backdrop-blur`.
- Spacing: `8 · 16 · 24 · 32 · 48 · 64 · 96`. Lề trang 20px mobile, 48px desktop.
- Focus: `outline: 2px solid var(--accent); outline-offset: 3px`.

---

## 5. Bố cục và điều hướng (`100dvh`)

- **Top bar desktop:** trái là trạng thái nhận việc, giữa là tên `✻` vai trò, phải là `dự án (7) ✻ giới thiệu ✻ liên hệ`.
- **Top bar mobile:** tên và nút "Menu".
- **Không có Lab.** Giới thiệu và Liên hệ mở trong panel trên cảnh vườn.
- **Nút trước/sau:** hình hoa 12 cánh, 48×48px, giữa hai mép, màu `uiAccent`, có `aria-label`.
- **Lối đi:** dải đất sáng ở giữa, rộng dần về phía người xem. Không trồng gì đè lên.
- **Chuyển trạm:** nút, phím `← →`, vuốt ngang, lăn chuột. Mỗi lần lăn chỉ đi một bước; tắt khi panel mở.
- Màn hình thấp: nội dung không bị cắt, panel tự cuộn.
- **Panel dự án:** 2 tab "Xem thử" và "Case study", giữ focus, đóng bằng `Esc`. Demo nhúng bằng `iframe` có `sandbox`; luôn có nút "Mở tab mới" phòng khi trang chặn nhúng.
- **Âm thanh:** chỉ hiện nút khi có file, mặc định tắt.
- **Dữ liệu:** một file duy nhất cho 7 dự án. Không bịa nội dung hay link.

---

## 6. Motion

| Chuyển động | Thời lượng | Easing |
|---|---|---|
| Đổi màu, hover | 160ms | `ease` |
| Panel mở/đóng | 320ms | `cubic-bezier(0.22, 1, 0.36, 1)` |
| Chuyển trạm | 1600ms | `cubic-bezier(0.76, 0, 0.24, 1)` |

Chuyển trạm: camera tiến dọc lối đi, một đợt cánh hoa lướt qua ống kính, màu và sprite hòa dần, không bật đột ngột.

---

## 7. Hiệu năng và Accessibility

- `three` thuần, `InstancedMesh`. Tối đa 20.000 lá cỏ, 2.000 hoa, 30 draw calls; mobile giảm một nửa.
- DPR tối đa 1.5, hạ xuống 1 nếu dưới 45fps. Mục tiêu 60fps trên laptop phổ thông.
- Chỉ tải sinh thái hiện tại và hai sinh thái kề. Mỗi sinh thái tối đa 1.5MB.
- Dừng rAF khi ẩn tab, `dispose()` khi unmount.
- `prefers-reduced-motion`: cảnh đứng yên, đổi trạm tức thì.
- Không có WebGL: nền gradient trời và ảnh tĩnh, vẫn duyệt đủ 7 dự án.
- WCAG 2.1 AA, dùng trọn vẹn bằng bàn phím, canvas `aria-hidden`.