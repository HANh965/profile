# Project Design & Skill Guardrails

1. `design-system.md` ở thư mục gốc là nguồn chuẩn duy nhất. Không tạo hay đọc `DESIGN.md`. Khi skill nào gợi ý khác, `design-system.md` thắng.
2. Chỉ light mode. Không cài thêm thư viện (kể cả `shadcn/ui`, `next-themes`, `@react-three/fiber`).
3. 3D dùng `three` thuần: `InstancedMesh`, shader riêng, `dispose()` đầy đủ, có fallback tĩnh.
4. `/ui-styling` và `/ui-ux-pro-max`: không tạo Design System mới, chỉ áp dụng Tailwind v4, responsive và A11y.
5. Không bịa dự án, số liệu, link hay asset. Thiếu thì dừng và hỏi.
6. Trả lời trong chat ngắn gọn. Chữ hiển thị trên web là tiếng Việt tự nhiên, đủ câu.