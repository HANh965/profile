# Design System: 7-Season Floral Forest Portfolio

**Vai trò:** Full-stack Web Developer · Information Security · Creative Dev
**Đối tượng:** Nhà tuyển dụng và khách freelance. Trong 10 giây họ biết ngay bạn là ai, xem được 7 dự án có Live Demo, và liên hệ ở đâu.
**Hướng mỹ thuật:** Editorial Minimalism kết hợp **Vườn Hoa & Rừng 3D Ban Ngày** (lấy cảm hứng từ `katiasmet.com`, nâng cấp lối đi mở ở chính giữa và 7 hệ sinh thái hoa + rừng cây biến đổi mượt).

---

## 1. Color System

### UI Chrome & Editorial Overlays (Light Mode)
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

### 7 Hệ sinh thái Hoa & Rừng 3D (Per-Project Daylight Biomes)
Mỗi dự án (`01` → `07`) sở hữu bảng màu khí quyển ban ngày sáng dịu riêng (bầu trời sương sớm, sương mặt hồ, dãy núi xa, tán rừng hai bên, thảm cỏ xanh tươi, màu cánh hoa chủ đạo và `uiAccent` cho huy hiệu `< >` + tiêu đề chân trời):
1. **01 · Hoa Anh Đào (*Prunus Serrulata*)** — Sương hồng phấn, cỏ xuân xanh non, rừng anh đào & bạch dương, nhấn tím than `#3F3552`.
2. **02 · Bạch Trà Rừng Rêu (*Camellia Japonica*)** — Cánh trắng nhụy vàng, rừng thông xanh rêu, sương ngọc bích, nhấn xanh rêu `#2F4B39`.
3. **03 · Diên Vĩ Tím Sương (*Iris Sibirica*)** — Cánh lam tím, núi sương lam, rừng liễu & bách, nhấn lam tím `#3B3E79`.
4. **04 · Cúc Họa Mi Nắng Sớm (*Matricaria Chamomilla*)** — Cánh trắng nhụy vàng mật, nắng sớm kem ấm, đồi sồi xanh, nhấn nâu hổ phách `#5C4724`.
5. **05 · Cẩm Tú Cầu Bên Hồ (*Hydrangea Macrophylla*)** — Chùm hoa lam phấn & lục nhạt, hồ sương yên ả, rừng tuyết tùng, nhấn lam trầm `#294C60`.
6. **06 · Mộc Lan Đồi Gió (*Magnolia Stellata*)** — Hoa sao kem đào, sương chiều giấy ấm, rừng lá rộng, nhấn đỏ đất trầm `#633A34`.
7. **07 · Lưu Ly Rừng Thông (*Myosotis Sylvatica*)** — Hoa xanh thiên thanh điểm trắng, rừng thông cao, núi bạc, nhấn xanh đá `#2B465E`.

---

## 2. Typography

- **Display / Horizon Title:** `Bricolage Grotesque` (500, 600) — `--font-display`
- **Body / UI:** `Be Vietnam Pro` (400, 500) — `--font-body`
- **Mono / Index:** `IBM Plex Mono` (400, 500) — `--font-mono`
- Tất cả nạp qua `next/font/google` với `subsets: ['latin', 'vietnamese']`, `display: 'swap'`. Line-height heading không dưới `1.08` để bảo vệ dấu tiếng Việt.

---

## 3. Spatial Layout & Navigation (`100dvh` Panorama)

- **Top-bar 1 dòng tối giản:** Trái = Trạng thái nhận việc · Giữa = Tên `✻` Vai trò · Phải = `dự án (7) ✻ giới thiệu ✻ liên hệ ✻ [âm thanh]`.
- **Nút `<` `>` hình bông hoa 12 cánh (`FlowerNavBadge`):** Căn giữa dọc hai mép trái/phải (`48×48px`), đổi màu theo `uiAccent` của loài hoa hiện tại.
- **Lối đi ở chính giữa (`Center Garden Path`):** Mở lối mòn đất/đá sáng chính giữa thảm cỏ hoa dẫn thẳng tới chữ tiêu đề mọc trên đường chân trời.
- **Chuyển trạm (`01/07 ↔ 07/07`):** Bấm `< >`, lăn chuột, vuốt cảm ứng hoặc phím `← →` đẩy camera tiến dọc lối đi, thổi đợt cánh hoa bay qua ống kính và biến đổi mượt loài hoa + rừng cây + dáng núi.
- **Modal Live Demo & Case Study:** Mở ngay trên cảnh vườn với 2 tab (*Xem thử Demo* & *Chi tiết Case Study*), hỗ trợ focus trap và phím `Esc`.

---

## 4. Performance & Accessibility

- `three` thuần, GPU `InstancedMesh` cho cỏ, 7 loài hoa, bông lau trắng và cánh hoa bay; 60fps trên laptop phổ thông (tự hạ DPR xuống `1` nếu `< 45fps`).
- Tạm dừng rAF khi ẩn tab (`visibilitychange`), `dispose()` toàn bộ tài nguyên GPU khi unmount.
- `prefers-reduced-motion: reduce` hoặc không có WebGL: chuyển sang bản cảnh vườn SVG tĩnh hỗ trợ duyệt đủ 7 dự án và mở Demo/Case Study đầy đủ.
- Đạt chuẩn WCAG 2.1 AA, điều hướng trọn vẹn bằng bàn phím.
