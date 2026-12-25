# Project Design & Skill Guardrails

1. `design-system.md` và `DESIGN.md` tại thư mục gốc là Single Source of Truth:
   - **UI Chrome & Modals:** Chỉ Light mode (`#F5F3EE` paper, `#FCFBF8` surface, chữ `#171716`), chữ rõ nét, không cài `shadcn/ui`, `next-themes` hay `@react-three/fiber`.
   - **3D Floral Forest Meadow (7 Dự án):** Cảnh quan 3D ban ngày tràn viền `100dvh` có lối đi ở chính giữa, rừng cây hai bên và 7 bảng màu hoa & khí quyển tự nhiên sáng dịu chuyển mượt theo từng dự án.
2. Dùng `three` thuần cho toàn bộ đồng cỏ, 7 loài hoa, cây rừng, cánh hoa bay và chữ mọc trên đường chân trời (GPU instancing, custom GLSL shaders, `dispose()` đầy đủ, fallback tĩnh khi `prefers-reduced-motion: reduce` hoặc không có WebGL).
3. Khi kích hoạt `/ui-styling` hoặc `/ui-ux-pro-max`: BỎ QUA bước tạo Design System mới, chỉ lấy chuẩn Tailwind v4, responsive và A11y để thực thi đúng `DESIGN.md`.
4. Giữ phần trả lời trong chat thật ngắn gọn, nhưng toàn bộ copy tiếng Việt hiển thị trên giao diện phải viết tự nhiên, đúng chất editorial.
