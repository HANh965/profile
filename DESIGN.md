# Design System: 7-Season Floral Forest Portfolio

## 1. Visual Theme & Atmosphere

An Awwwards-grade, full-viewport (`100dvh`) living botanical meadow & forest portfolio inspired by **katiasmet.com**, tailored with a **clear center garden path**, **lush green grass & flanking woodland trees**, and **7 distinct blooming flower & forest biomes** corresponding to 7 demonstrable projects.

- **UI Chrome Philosophy:** Editorial Minimalism — ultra-thin 1-line top bar, scalloped 12-petal `< >` flower navigation badges, crisp light-paper modals (`#F5F3EE` / `#FCFBF8`) with charcoal ink (`#171716`), zero UI bloat.
- **3D World Philosophy:** Painterly daylight nature — living green grass bending in rolling wind waves, thousands of blossoms morphing smoothly across 7 flower species, tall feathery white plumes, layered woodland trees on both flanks, shifting misty mountain silhouettes, foreground bokeh petals, and sculptural project typography rising directly from the meadow horizon.

---

## 2. Color Palette & 7 Floral Biomes

### UI Surface & Ink Tokens
| Token | Hex | Role |
|---|---|---|
| `--paper` | `#F5F3EE` | Modal & fallback canvas |
| `--surface` | `#FCFBF8` | Elevated flat cards, pills, demo frame |
| `--sunken` | `#EBE8E1` | Subtle hover & active pill states |
| `--ink` | `#171716` | Primary headings & body copy |
| `--ink-2` | `#4A4843` | Secondary descriptions |
| `--ink-3` | `#66635C` | Monospace metadata & captions |
| `--line` | `#D6D2C8` | 1px hairline borders |
| `--line-strong` | `#8A867D` | Interactive control borders |

### 7 Per-Project Daylight Biomes (3D WebGL Scene)
1. **01 · Sakura Morning (*Hoa Anh Đào*)** — Blush mist sky, spring emerald grass, cherry & birch grove, `#3F3552` accent.
2. **02 · Moss Camellia (*Bạch Trà Rừng Rêu*)** — Porcelain-white blooms, deep pine/moss forest, jade lake haze, `#2F4B39` accent.
3. **03 · Valley Iris (*Diên Vĩ Tím Sương*)** — Violet-periwinkle iris petals, lavender mountain mist, willow/cypress grove, `#3B3E79` accent.
4. **04 · Sunlit Chamomile (*Cúc Họa Mi Nắng Sớm*)** — White-and-honey daisies, warm cream morning sun, oak meadow hills, `#5C4724` accent.
5. **05 · Lakeside Hydrangea (*Cẩm Tú Cầu Bên Hồ*)** — Powder-blue & celadon florets, tranquil fjord mist, cedar forest, `#294C60` accent.
6. **06 · Highland Magnolia (*Mộc Lan Đồi Gió*)** — Ivory-apricot star blossoms, warm paper sky, broadleaf trees, `#633A34` accent.
7. **07 · Pine Forget-Me-Not (*Lưu Ly Rừng Thông*)** — Sky-cobalt blossoms, tall Nordic pine silhouettes, silver alpine peaks, `#2B465E` accent.

---

## 3. Typography Rules

Loaded via `next/font/google` (`subsets: ['latin', 'vietnamese']`, `display: 'swap'`):
- **Display (`--font-display`):** `Bricolage Grotesque` (500, 600) — used for horizon-embedded sculptural titles and modal headings (`line-height >= 1.08`).
- **Body (`--font-body`):** `Be Vietnam Pro` (400, 500) — clean editorial Vietnamese UI & case study copy.
- **Mono (`--font-mono`):** `IBM Plex Mono` (400, 500) — station counters (`01 / 07`), botanical binomials, tech tags, years.

---

## 4. Spatial Choreography & Components

- **1-Line Top Bar (`KatiaTopBar`):** Availability status (left) · Brand `✻` Role (center) · `dự án (7) ✻ giới thiệu ✻ liên hệ ✻ [sound]` (right).
- **Scalloped Flower Nav Badges (`FlowerNavBadge`):** Left `<` and Right `>` 12-petal SVG outline buttons (`48×48px`), tinted dynamically with the active biome's `uiAccent`.
- **Center Path & Horizon Title (`KatiaMeadowScene`):** Sun-dappled stone/earth path down the center leading to the project's Display title nestled in the 3D horizon (foreground plumes & grass tips sway gently across its lower edge).
- **Station Gliding:** Wheel, touch swipe, `← / →` keys, `< >` buttons, or bottom seed dots advance the camera along the center path with a wind gust that sweeps foreground petals across the lens while morphing flowers, trees, mountains, and sky.
- **Live Demo & Case Study Modal (`ProjectDemoModal`):** Dual-tab viewer (*Xem thử Demo* + *Chi tiết Case Study*) with focus trap, `Esc` close, and prev/next switching.

---

## 5. Technical & Accessibility Guardrails

- Pure `three` only (no `@react-three/fiber`, no `shadcn/ui`, no `next-themes`).
- DPR capped at `1.5` (auto-drop to `1.0` if average FPS < 45); pause rAF when tab hidden; full `dispose()` on unmount.
- Optional procedural Web Audio breeze & botanical chimes (`OFF` by default).
- Full keyboard navigation, WCAG 2.1 AA contrast on all UI controls, and static SVG biome fallback under `prefers-reduced-motion: reduce` or when WebGL is unavailable.
