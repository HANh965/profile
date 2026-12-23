---
trigger: always_on
---

# Project Design & Skill Guardrails

1. `design-system.md` tại thư mục gốc là Single Source of Truth. Mọi UI/CSS/3D bắt buộc tuân thủ: chỉ Light mode (`#F5F3EE`), chữ `#171716`, accent `#2F4B39`, không shadow/gradient, không cài `shadcn/ui`, `next-themes` hay `@react-three/fiber`.
2. Dùng `three` thuần cho Hero 3D (procedural geometry, dưới 3 draw calls, `dispose()` đầy đủ, fallback SVG trên mobile/coarse pointer).
3. Khi kích hoạt `/ui-styling` hoặc `/ui-ux-pro-max`: BỎ QUA bước tạo Design System mới, chỉ lấy chuẩn Tailwind v4, responsive và A11y để thực thi đúng `design-system.md`.
4. Giữ phần trả lời trong chat thật ngắn gọn (không giải thích dài dòng), nhưng toàn bộ copy tiếng Việt hiển thị trên giao diện phải viết tự nhiên, đúng chất editorial (không dùng giọng cộc lốc/caveman trên UI).