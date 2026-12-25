export type ProjectCategory = "Web App" | "Bảo mật" | "3D / UI";
export type FlowerMorphology = "lotus" | "thistle" | "fibonacci" | "sprig";
export type SpecimenMorphology = "prism" | "rosebud" | "sprout";

export interface ExhibitionStage {
  id: string;
  index: string;
  title: string;
  navLabel: string;
  progress: number;
}

export interface ProjectItem {
  index: string;
  slug: string;
  botanicalName: string;
  morphology: FlowerMorphology;
  title: string;
  summary: string;
  tags: string[];
  year: string;
  category: ProjectCategory;
  side: "left" | "right";
  exhibitZ: number;
  problem: string;
  role: string;
  solution: string;
  impact: string;
  demoUrl: string;
  repoUrl: string;
  previewImage: string;
}

export interface LabItem {
  index: string;
  botanicalName: string;
  morphology: SpecimenMorphology;
  title: string;
  summary: string;
  tags: string[];
  year: string;
  url: string;
  side: "left" | "right";
  exhibitZ: number;
  previewImage: string;
}

function makePreviewSvg(label: string, accentRatio: number): string {
  const barW = Math.round(280 * accentRatio);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none">
    <rect width="400" height="300" fill="#EBE8E1"/>
    <rect x="24" y="24" width="352" height="252" stroke="#D6D2C8" stroke-width="1"/>
    <line x1="24" y1="64" x2="376" y2="64" stroke="#D6D2C8" stroke-width="1"/>
    <line x1="24" y1="236" x2="376" y2="236" stroke="#D6D2C8" stroke-width="1"/>
    <rect x="48" y="138" width="${barW}" height="24" fill="#2F4B39" fill-opacity="0.16"/>
    <rect x="48" y="138" width="${Math.max(24, Math.round(barW * 0.25))}" height="24" fill="#2F4B39"/>
    <circle cx="348" cy="44" r="4" fill="#2F4B39"/>
    <text x="48" y="50" font-family="monospace" font-size="13" fill="#4A4843">${label}</text>
    <text x="48" y="260" font-family="monospace" font-size="12" fill="#66635C">4:3 / SPECIMEN</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const EXHIBITION_STAGES: ExhibitionStage[] = [
  {
    id: "cong-vuon",
    index: "01",
    title: "Cổng vườn",
    navLabel: "Cổng vườn",
    progress: 0,
  },
  {
    id: "loi-trung-bay",
    index: "02",
    title: "Lối trưng bày",
    navLabel: "Dự án",
    progress: 0.28,
  },
  {
    id: "nha-kinh",
    index: "03",
    title: "Nhà kính",
    navLabel: "Lab",
    progress: 0.56,
  },
  {
    id: "khoang-trong",
    index: "04",
    title: "Khoảng trống",
    navLabel: "Giới thiệu",
    progress: 0.78,
  },
  {
    id: "cong-ra",
    index: "05",
    title: "Cổng ra",
    navLabel: "Liên hệ",
    progress: 1,
  },
];

export const PROFILE = {
  name: "Minh Khoa",
  fullName: "Nguyễn Minh Khoa",
  email: "hello@minhkhoa.dev",
  github: "https://github.com",
  linkedin: "https://linkedin.com",
};

export const SELECTED_WORKS: ProjectItem[] = [
  {
    index: "01",
    slug: "van-chuyen-xanh-ops",
    botanicalName: "Flora Architectura",
    morphology: "lotus",
    title: "Cổng điều phối vận tải nội đô",
    summary: "Bảng điều khiển theo dõi lộ trình thời gian thực cho đội xe 120 chiếc.",
    tags: ["Next.js", "PostgreSQL", "WebSocket", "TypeScript"],
    year: "2026",
    category: "Web App",
    side: "left",
    exhibitZ: -5.5,
    problem:
      "Đội điều phối phải đối chiếu trạng thái đơn hàng từ ba bảng tính rời rạc, gây trễ phản hồi khi có sự cố tuyến đường.",
    role: "Full-stack Developer — thiết kế schema, API đồng bộ sự kiện và giao diện điều phối.",
    solution:
      "Xây dựng cổng web hợp nhất với PostgreSQL + WebSocket, phân quyền theo vai trò và tối ưu bảng dữ liệu lớn không giật khung hình.",
    impact: "Giảm 42% thời gian xác nhận đơn lệch tuyến và cắt giảm hoàn toàn thao tác nhập tay cuối ngày.",
    demoUrl: "https://example.com/demo/ops",
    repoUrl: "https://github.com/example/ops-portal",
    previewImage: makePreviewSvg("01 / FLORA ARCHITECTURA", 0.82),
  },
  {
    index: "02",
    slug: "kiem-thu-api-noi-bo",
    botanicalName: "Carduus Custos",
    morphology: "thistle",
    title: "Đánh giá bảo mật cổng thanh toán B2B",
    summary: "Rà soát phân quyền API, token phiên và vá lỗ hổng trước khi mở rộng khách hàng.",
    tags: ["OWASP", "Burp Suite", "Node.js", "Security"],
    year: "2025",
    category: "Bảo mật",
    side: "right",
    exhibitZ: -11.5,
    problem:
      "Hệ thống API phục vụ đối tác doanh nghiệp thiếu kiểm tra quyền sở hữu tài nguyên ở một số endpoint báo cáo và xuất chứng từ.",
    role: "Security Engineer — mô hình hóa mối đe dọa, kiểm thử hộp đen và hướng dẫn bản vá.",
    solution:
      "Phát hiện và đóng các điểm truy cập vượt quyền (đã ẩn danh chi tiết hệ thống), bổ sung middleware kiểm tra policy tập trung và audit log.",
    impact: "Vá 100% phát hiện mức cao/trung bình trước đợt audit đối tác, không phát sinh sự cố sau triển khai.",
    demoUrl: "https://example.com/case/b2b-security",
    repoUrl: "https://github.com/example/security-notes",
    previewImage: makePreviewSvg("02 / CARDUUS CUSTOS", 0.64),
  },
  {
    index: "03",
    slug: "mat-luoi-dia-hinh-webgl",
    botanicalName: "Phyllotaxis Spiralis",
    morphology: "fibonacci",
    title: "Trình mô phỏng lưới bề mặt tương tác",
    summary: "Thử nghiệm shader biến dạng theo con trỏ với ngân sách dưới 3 draw calls.",
    tags: ["Three.js", "GLSL", "WebGL", "React"],
    year: "2025",
    category: "3D / UI",
    side: "left",
    exhibitZ: -17.5,
    problem:
      "Các trang giới thiệu 3D thường nặng và làm tụt FPS trên laptop văn phòng do post-processing và model lớn.",
    role: "Creative Developer — viết geometry procedural, custom shader và cơ chế fallback.",
    solution:
      "Dựng lưới bằng BufferGeometry thuần, chuyển toàn bộ tính toán biến dạng vào vertex shader, tự hạ DPR và tạm dừng khi khuất màn hình.",
    impact: "Duy trì ổn định 60fps trên GPU tích hợp với gói mã nguồn dưới 18 KB gzip.",
    demoUrl: "https://example.com/demo/mesh-lab",
    repoUrl: "https://github.com/example/mesh-lab",
    previewImage: makePreviewSvg("03 / PHYLLOTAXIS SPIRALIS", 0.74),
  },
  {
    index: "04",
    slug: "cong-tai-lieu-ky-thuat",
    botanicalName: "Herbarium Folia",
    morphology: "sprig",
    title: "Hệ thống tài liệu nội bộ & tìm kiếm tức thời",
    summary: "Trang tài liệu MDX gọn nhẹ, tải nhanh và hỗ trợ điều hướng hoàn toàn bằng bàn phím.",
    tags: ["Next.js", "MDX", "Tailwind", "A11y"],
    year: "2024",
    category: "Web App",
    side: "right",
    exhibitZ: -23.5,
    problem:
      "Tài liệu kỹ thuật nằm rải rác trên nhiều kho lưu trữ, khó tìm kiếm và thiếu chuẩn truy cập bằng bàn phím.",
    role: "Frontend & Architecture — thiết kế cấu trúc MDX, chỉ mục tìm kiếm và hệ thống component.",
    solution:
      "Chuẩn hóa luồng xuất bản từ Git, tích hợp tìm kiếm chỉ mục phía client và kiểm tra tương phản WCAG 2.1 AA.",
    impact: "LCP trung bình 0.9s trên mạng 4G và giảm thời gian tra cứu tài liệu cho thành viên mới.",
    demoUrl: "https://example.com/demo/docs",
    repoUrl: "https://github.com/example/docs-kit",
    previewImage: makePreviewSvg("04 / HERBARIUM FOLIA", 0.56),
  },
];

export const LAB_ITEMS: LabItem[] = [
  {
    index: "L01",
    botanicalName: "Capsula Prisma",
    morphology: "prism",
    title: "Bộ lọc gói tin HTTP trực quan",
    summary: "Công cụ nhỏ giúp đọc nhanh header bảo mật CSP, HSTS và CORS.",
    tags: ["TypeScript", "Security"],
    year: "2026",
    url: "https://github.com/example/http-header-lab",
    side: "left",
    exhibitZ: -31.0,
    previewImage: makePreviewSvg("L01 / CAPSULA PRISMA", 0.68),
  },
  {
    index: "L02",
    botanicalName: "Gemma Concentrica",
    morphology: "rosebud",
    title: "Shader đường đồng mức tối giản",
    summary: "Thử nghiệm render địa hình dạng đường kẻ mảnh 1px bằng GLSL.",
    tags: ["GLSL", "Three.js"],
    year: "2025",
    url: "https://github.com/example/contour-lines",
    side: "right",
    exhibitZ: -35.0,
    previewImage: makePreviewSvg("L02 / GEMMA CONCENTRICA", 0.52),
  },
  {
    index: "L03",
    botanicalName: "Cotyledon Duplex",
    morphology: "sprout",
    title: "Kiểm tra Focus Trap cho dialog",
    summary: "Hook React siêu nhẹ xử lý khóa cuộn, bẫy phím Tab và thoát bằng Esc.",
    tags: ["React", "A11y"],
    year: "2025",
    url: "https://github.com/example/focus-trap-note",
    side: "left",
    exhibitZ: -39.0,
    previewImage: makePreviewSvg("L03 / COTYLEDON DUPLEX", 0.8),
  },
];

export const SKILL_GROUPS = [
  {
    title: "Frontend & 3D",
    items: [
      "React, Next.js (App Router)",
      "TypeScript, Tailwind CSS v4",
      "Three.js thuần, GLSL Shaders",
      "HTML ngữ nghĩa, WCAG 2.1 AA",
    ],
  },
  {
    title: "Backend & System",
    items: [
      "Node.js, REST & WebSocket API",
      "PostgreSQL, thiết kế schema",
      "Docker, CI/CD, Linux cơ bản",
      "Tối ưu hiệu năng & caching",
    ],
  },
  {
    title: "Bảo mật thông tin",
    items: [
      "OWASP Top 10 & API Security",
      "Phân quyền RBAC / ABAC, Auth",
      "Kiểm thử xâm nhập web cơ bản",
      "Audit log & bảo mật cấu hình",
    ],
  },
] as const;
