export type ProjectCategory =
  | "Brand & Editorial"
  | "Interactive & Media"
  | "Platform & Showroom";

export type PetalMorphology =
  | "sakura"
  | "camellia"
  | "iris"
  | "daisy"
  | "hydrangea"
  | "magnolia"
  | "myosotis";

export interface FloralBiomeSpec {
  flowerVi: string;
  botanicalName: string;
  petalShapeIndex: number; // 0..6 for shader SDF morphing
  morphology: PetalMorphology;
  skyTop: string;
  skyHorizon: string;
  lakeMist: string;
  mountainFar: string;
  mountainMid: string;
  treeCanopy: string;
  treeBlossom: string;
  grassBase: string;
  grassTip: string;
  pathColor: string;
  petalPrimary: string;
  petalSecondary: string;
  flowerCore: string;
  uiAccent: string;
  mountainSeed: number;
  treeScale: number;
}

export interface ProjectItem {
  index: string;
  slug: string;
  horizonTitle: string;
  title: string;
  summary: string;
  tags: string[];
  year: string;
  category: ProjectCategory;
  embedIframe?: boolean;
  problem: string;
  role: string;
  solution: string;
  impact: string;
  demoUrl: string;
  repoUrl: string;
  previewImage: string;
  biome: FloralBiomeSpec;
}

export const OPENING_SANCTUARY_BIOME: FloralBiomeSpec = {
  flowerVi: "Vườn Xuân Khai Mở",
  botanicalName: "Hortus vernalis",
  petalShapeIndex: 1,
  morphology: "camellia",
  skyTop: "#F8F6F0",
  skyHorizon: "#EAEFE6",
  lakeMist: "#EEF1EA",
  mountainFar: "#CBD6CB",
  mountainMid: "#B2C3B5",
  treeCanopy: "#4B6B50",
  treeBlossom: "#FFFDF9",
  grassBase: "#2E5236",
  grassTip: "#7BA364",
  pathColor: "#F1ECE3",
  petalPrimary: "#FFFDF9",
  petalSecondary: "#F7D9DF",
  flowerCore: "#E4B248",
  uiAccent: "#2A4736",
  mountainSeed: 0.25,
  treeScale: 1.12,
};

export const PROFILE = {
  name: "NGUYỄN HẢI ANH",
  fullName: "Nguyễn Hải Anh",
  role: "CREATIVE & FULL-STACK DEV",
  availability: "Sẵn sàng cho vị trí chính thức & dự án freelance",
  email: "anhnhhe194412@gmail.com",
  phone: "0986349613",
  phoneDisplay: "0986 349 613",
  zaloUrl: "https://zalo.me/0986349613",
  github: "https://github.com/HANh965",
  linkedin: "",
};

export const SELECTED_WORKS: ProjectItem[] = [
  {
    index: "01",
    slug: "huong-toi-vpho",
    horizonTitle: "Hướng Tới VPhO",
    title: "Hướng Tới VPhO — Bồi dưỡng Học sinh giỏi Quốc gia Vật Lý",
    summary:
      "Nền tảng học thuật chuyên sâu và lộ trình ôn luyện dành cho học sinh chuyên Lý hướng tới kỳ thi HSG Quốc gia.",
    tags: ["Next.js", "EdTech", "TypeScript", "Tailwind CSS"],
    year: "2026",
    category: "Platform & Showroom",
    embedIframe: true,
    problem:
      "Tài liệu chuyên đề Vật Lý nâng cao thường rời rạc, khó theo dõi lộ trình tiến bộ và thiếu không gian học tập trực tuyến mạch lạc.",
    role: "Full-stack & UI Developer — thiết kế cấu trúc học liệu, giao diện đọc tập trung và tối ưu tốc độ tải.",
    solution:
      "Xây dựng cổng học tập cấu trúc rõ ràng theo chuyên đề, typography tối ưu cho công thức và nội dung học thuật dài, phản hồi tức thời trên mọi thiết bị.",
    impact:
      "Tạo không gian ôn luyện trực quan, tốc độ phản hồi trang nhanh và trải nghiệm đọc dễ chịu cho học sinh chuyên Lý.",
    demoUrl: "https://vatly-mountix.vercel.app/",
    repoUrl: "https://github.com/HANh965",
    previewImage: "/projects/01.webp",
    biome: {
      flowerVi: "Hoa Anh Đào",
      botanicalName: "Prunus serrulata",
      petalShapeIndex: 0,
      morphology: "sakura",
      skyTop: "#FBF3F2",
      skyHorizon: "#F4DFDF",
      lakeMist: "#EFE8E6",
      mountainFar: "#DFC8CA",
      mountainMid: "#CFAEB3",
      treeCanopy: "#6D835C",
      treeBlossom: "#F7C5CE",
      grassBase: "#3A5A32",
      grassTip: "#88A85D",
      pathColor: "#F0EAE1",
      petalPrimary: "#F8C3CD",
      petalSecondary: "#FFF5F7",
      flowerCore: "#D96B7E",
      uiAccent: "#43345B",
      mountainSeed: 1.1,
      treeScale: 1.05,
    },
  },
  {
    index: "02",
    slug: "shi-thai-cuisine",
    horizonTitle: "Shi Thái",
    title: "Shi Thái — Trải nghiệm ẩm thực đậm đà hương vị Thái",
    summary:
      "Website thương hiệu ẩm thực Thái Lan với thực đơn trực quan, sắc màu bản địa ấm áp và luồng đặt bàn tinh gọn.",
    tags: ["Next.js", "F&B Brand", "Responsive UI", "Motion"],
    year: "2026",
    category: "Brand & Editorial",
    embedIframe: true,
    problem:
      "Nhà hàng cần một diện mạo số truyền tải được sự nồng ấm, hấp dẫn của món Thái ngay từ cái nhìn đầu tiên trên điện thoại lẫn máy tính.",
    role: "Creative Frontend Developer — thiết kế thị giác, bố cục thực đơn và chuyển động giao diện mượt mà.",
    solution:
      "Kết hợp nghệ thuật sắp đặt hình ảnh món ăn nổi bật, phân cấp thông tin rõ ràng và hành trình khám phá thực đơn/đặt bàn không rào cản.",
    impact:
      "Nâng tầm nhận diện thương hiệu trực tuyến của Shi Thái với trải nghiệm duyệt thực đơn nhanh, mượt trên di động.",
    demoUrl: "https://shushi-mountix.vercel.app/",
    repoUrl: "https://github.com/HANh965",
    previewImage: "/projects/02.webp",
    biome: {
      flowerVi: "Cúc Họa Mi Nắng Sớm",
      botanicalName: "Matricaria chamomilla",
      petalShapeIndex: 3,
      morphology: "daisy",
      skyTop: "#FCF8EE",
      skyHorizon: "#F5E9CE",
      lakeMist: "#F6F0E0",
      mountainFar: "#E0D1B3",
      mountainMid: "#CCB994",
      treeCanopy: "#668248",
      treeBlossom: "#FFFDF5",
      grassBase: "#426331",
      grassTip: "#97B55B",
      pathColor: "#F3EDE0",
      petalPrimary: "#FFFDF8",
      petalSecondary: "#F9E7A8",
      flowerCore: "#E5A524",
      uiAccent: "#5C4520",
      mountainSeed: 4.9,
      treeScale: 0.98,
    },
  },
  {
    index: "03",
    slug: "glambot-viet-nam",
    horizonTitle: "Glambot VN",
    title: "Glambot Việt Nam — Cánh tay robot KUKA quay slow-motion 1000fps",
    summary:
      "Landing page điện ảnh giới thiệu dịch vụ cánh tay robot tốc độ cao cho sự kiện thảm đỏ, nhận video qua QR trong vài phút.",
    tags: ["Creative Web", "Showreel", "High-Conversion", "Next.js"],
    year: "2026",
    category: "Interactive & Media",
    embedIframe: true,
    problem:
      "Dịch vụ quay Glambot chuẩn Hollywood đòi hỏi một website truyền tải trọn vẹn chất điện ảnh tốc độ cao mà vẫn đảm bảo tốc độ tải nhanh và dễ đặt lịch.",
    role: "Frontend & Motion Engineer — dàn dựng nhịp điệu cuộn trang, khu vực trình chiếu video và luồng tư vấn sự kiện.",
    solution:
      "Thiết kế bố cục giàu tính sân khấu, làm nổi bật thông số kỹ thuật KUKA + 1000fps + quy trình trả video QR tức thì cùng CTA liên hệ rõ nét.",
    impact:
      "Khắc họa rõ đẳng cấp dịch vụ sự kiện cao cấp và tối ưu tỷ lệ chuyển đổi khách hàng doanh nghiệp / agency tổ chức sự kiện.",
    demoUrl: "https://glam-mountix.vercel.app/",
    repoUrl: "https://github.com/HANh965",
    previewImage: "/projects/03.webp",
    biome: {
      flowerVi: "Diên Vĩ Tím Sương",
      botanicalName: "Iris sibirica",
      petalShapeIndex: 2,
      morphology: "iris",
      skyTop: "#F3F2FA",
      skyHorizon: "#E2E0F3",
      lakeMist: "#EAE9F5",
      mountainFar: "#C8C6E2",
      mountainMid: "#AEACD0",
      treeCanopy: "#516E5C",
      treeBlossom: "#B7B2F0",
      grassBase: "#325340",
      grassTip: "#789E6E",
      pathColor: "#ECEAF0",
      petalPrimary: "#867FE6",
      petalSecondary: "#CEC9FA",
      flowerCore: "#F0C85B",
      uiAccent: "#383A78",
      mountainSeed: 3.7,
      treeScale: 1.02,
    },
  },
  {
    index: "04",
    slug: "ansha-maison-group",
    horizonTitle: "ANSHA Maison",
    title: "ANSHA Maison Group — Hiểu người phụ nữ. Đồng hành cùng chị.",
    summary:
      "Trang định vị hệ sinh thái kết nối thời trang, trải nghiệm, chăm sóc và công nghệ theo phong cách tạp chí tinh tế.",
    tags: ["Editorial Design", "Typography", "Brand Story", "Next.js"],
    year: "2026",
    category: "Brand & Editorial",
    embedIframe: false, // Server sends X-Frame-Options: SAMEORIGIN
    problem:
      "Kết nối nhiều mảng hoạt động (thời trang, chăm sóc, công nghệ) của một tập đoàn dưới một câu chuyện thương hiệu duy nhất giàu chiều sâu cảm xúc.",
    role: "Design Engineer — xây dựng hệ thống typography editorial, chuyển cảnh mềm mại và bảo mật HTTP headers.",
    solution:
      "Ứng dụng nhịp điệu kể chuyện tối giản, khoảng thở rộng và nghệ thuật sắp chữ giàu cảm xúc nhằm tôn vinh thông điệp cốt lõi của ANSHA Maison.",
    impact:
      "Thiết lập bản sắc số sang trọng, nhất quán và đạt độ hoàn thiện thẩm mỹ chuẩn studio thiết kế đương đại.",
    demoUrl: "https://ansha-mountix.vercel.app/",
    repoUrl: "https://github.com/HANh965",
    previewImage: "/projects/04.webp",
    biome: {
      flowerVi: "Mộc Lan Đồi Gió",
      botanicalName: "Magnolia stellata",
      petalShapeIndex: 5,
      morphology: "magnolia",
      skyTop: "#FCF4EE",
      skyHorizon: "#F3E0D4",
      lakeMist: "#F4EAE3",
      mountainFar: "#DEC5B7",
      mountainMid: "#C9AA9A",
      treeCanopy: "#657953",
      treeBlossom: "#FBE5D8",
      grassBase: "#3F5B35",
      grassTip: "#8DA35F",
      pathColor: "#F2EBE3",
      petalPrimary: "#FCE4D6",
      petalSecondary: "#FFFBF7",
      flowerCore: "#D47E6A",
      uiAccent: "#613831",
      mountainSeed: 7.5,
      treeScale: 1.08,
    },
  },
  {
    index: "05",
    slug: "teamcolor-villa",
    horizonTitle: "TeamColor Villa",
    title: "TeamColor Villa — Tham quan kiến trúc ảo & hậu kỳ bất động sản",
    summary:
      "Trải nghiệm bước vào không gian biệt thự cao cấp kết hợp giới thiệu năng lực sản xuất hình ảnh thương mại của studio TEAMCOLOR.",
    tags: ["Virtual Tour", "Luxury Real Estate", "Interactive", "Web"],
    year: "2026",
    category: "Interactive & Media",
    embedIframe: true,
    problem:
      "Bất động sản hạng sang cần trải nghiệm tham quan trực tuyến có chiều sâu không gian thay vì các thư viện ảnh tĩnh rời rạc.",
    role: "Interactive Web Developer — tích hợp luồng dẫn dắt không gian ảo, tối ưu tải tài nguyên hình ảnh độ phân giải cao.",
    solution:
      "Xây dựng cổng đón 'Step Into Architectural Excellence' mượt mà, chuyển tiếp không gian trực quan và tôn vinh chất lượng hậu kỳ ánh sáng.",
    impact:
      "Mang lại ấn tượng thị giác mạnh mẽ cho khách hàng bất động sản cao cấp ngay từ giây đầu tiên truy cập.",
    demoUrl: "https://house-mountix.vercel.app/",
    repoUrl: "https://github.com/HANh965",
    previewImage: "/projects/05.webp",
    biome: {
      flowerVi: "Bạch Trà Rừng Rêu",
      botanicalName: "Camellia japonica",
      petalShapeIndex: 1,
      morphology: "camellia",
      skyTop: "#F3F6F2",
      skyHorizon: "#DCE7DF",
      lakeMist: "#E6EFE8",
      mountainFar: "#BFCFC3",
      mountainMid: "#9EB5A5",
      treeCanopy: "#3E5F44",
      treeBlossom: "#FCFBF8",
      grassBase: "#284931",
      grassTip: "#6B945E",
      pathColor: "#EAEAE2",
      petalPrimary: "#FFFFFF",
      petalSecondary: "#E6EFE6",
      flowerCore: "#E6B44C",
      uiAccent: "#264432",
      mountainSeed: 2.4,
      treeScale: 1.18,
    },
  },
  {
    index: "06",
    slug: "vinfast-huy-hieu",
    horizonTitle: "VinFast Huy Hiệu",
    title: "VinFast Huy Hiệu — Hệ thống showroom xe máy điện chính hãng",
    summary:
      "Cổng trưng bày sản phẩm xe máy điện, phụ tùng, chính sách bảo hành pin 8 năm và tư vấn trả góp linh hoạt.",
    tags: ["E-Commerce", "Showroom", "Next.js", "SEO"],
    year: "2026",
    category: "Platform & Showroom",
    embedIframe: true,
    problem:
      "Khách mua xe máy điện cần tra cứu nhanh thông số dòng xe, chính sách pin/bảo hành và ước tính trả góp minh bạch trên điện thoại.",
    role: "Full-stack Web Developer — xây dựng danh mục dòng xe, bộ lọc thông số, trang chi tiết và luồng đăng ký lái thử/tư vấn.",
    solution:
      "Chuẩn hóa giao diện showroom số sáng rõ, tối ưu Core Web Vitals & SEO địa phương cùng hệ thống CTA tư vấn tức thời.",
    impact:
      "Giúp đại lý giới thiệu đầy đủ danh mục xe và chính sách hậu mãi chính hãng, gia tăng lượng khách đặt lịch tư vấn.",
    demoUrl: "https://vinfast-mountix.vercel.app/",
    repoUrl: "https://github.com/HANh965",
    previewImage: "/projects/06.webp",
    biome: {
      flowerVi: "Cẩm Tú Cầu Bên Hồ",
      botanicalName: "Hydrangea macrophylla",
      petalShapeIndex: 4,
      morphology: "hydrangea",
      skyTop: "#EFF6FA",
      skyHorizon: "#D8E9F2",
      lakeMist: "#E3EFF5",
      mountainFar: "#BACFD9",
      mountainMid: "#9BB7C6",
      treeCanopy: "#466B5B",
      treeBlossom: "#99C7EC",
      grassBase: "#2D5441",
      grassTip: "#6D9C74",
      pathColor: "#EAEFED",
      petalPrimary: "#7FB7E6",
      petalSecondary: "#BEE4DC",
      flowerCore: "#4C82B0",
      uiAccent: "#24485C",
      mountainSeed: 6.2,
      treeScale: 1.12,
    },
  },
  {
    index: "07",
    slug: "moc-an-atelier",
    horizonTitle: "Mộc An Atelier",
    title: "Mộc An Atelier — Kiến trúc & Nội thất Đương đại Hà Nội",
    summary:
      "Không gian số đậm chất thơ của studio kiến trúc tối giản — 'Kiến trúc của khoảng lặng', tôn vinh vật liệu bản địa và ánh sáng Bắc Bộ.",
    tags: ["Awwwards Style", "Architecture", "Minimalism", "Motion"],
    year: "2026",
    category: "Brand & Editorial",
    embedIframe: true,
    problem:
      "Một studio kiến trúc theo đuổi sự tĩnh lặng cần một website có nhịp thở chậm rãi, tinh khiết như chính công trình thực tế của họ.",
    role: "Creative Developer — chỉ đạo nghệ thuật giao diện, lưới biên tập Swiss/Editorial và chuyển động tinh tế.",
    solution:
      "Kết hợp tỷ lệ chữ giàu chất thơ, khoảng trắng có chủ đích, chuyển cảnh êm và trình bày hồ sơ công trình như một cuốn sách nghệ thuật.",
    impact:
      "Trở thành tác phẩm tiêu biểu thể hiện khả năng kết hợp thiết kế biên tập cao cấp và kỹ thuật frontend chuẩn Awwwards.",
    demoUrl: "https://awds-mountix.vercel.app/",
    repoUrl: "https://github.com/HANh965",
    previewImage: "/projects/07.webp",
    biome: {
      flowerVi: "Lưu Ly Rừng Thông",
      botanicalName: "Myosotis sylvatica",
      petalShapeIndex: 6,
      morphology: "myosotis",
      skyTop: "#F1F5FB",
      skyHorizon: "#DCE7F5",
      lakeMist: "#E6EEF7",
      mountainFar: "#BFCDE0",
      mountainMid: "#9FB3CC",
      treeCanopy: "#3B5E4B",
      treeBlossom: "#89B9F0",
      grassBase: "#284B37",
      grassTip: "#699669",
      pathColor: "#ECEFED",
      petalPrimary: "#68A3E8",
      petalSecondary: "#DCEBFC",
      flowerCore: "#F2C94C",
      uiAccent: "#27435C",
      mountainSeed: 8.8,
      treeScale: 1.22,
    },
  },
];

export const SKILL_GROUPS = [
  {
    title: "Creative & Frontend",
    items: [
      "React, Next.js (App Router)",
      "TypeScript, Tailwind CSS v4",
      "Three.js thuần, Custom GLSL Shaders",
      "Editorial UI, Motion & WCAG AA",
    ],
  },
  {
    title: "Full-stack & Platform",
    items: [
      "Node.js, REST & Real-time API",
      "PostgreSQL, Prisma / Drizzle",
      "Tối ưu Core Web Vitals & SEO",
      "Vercel, Docker & CI/CD",
    ],
  },
  {
    title: "Bảo mật & Chất lượng",
    items: [
      "OWASP Top 10 & HTTP Security",
      "Phân quyền, OAuth2 / Session",
      "Kiến trúc sạch, dễ bảo trì",
      "Tối ưu GPU / Memory 60fps",
    ],
  },
] as const;
