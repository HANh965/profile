# Design System: Dev Portfolio & Lab

## 1. Visual Theme & Atmosphere

A quiet, editorial portfolio built as **"Triển lãm trong vườn"** (a garden exhibition) for a **Full-stack Web Developer · Information Security · Creative Dev**. Within 10 seconds, recruiters and freelance clients must know who you are, what you build, and how to contact you.

- **Direction:** Editorial Minimalism + Swiss Grid infused with fine-line botanical illustration (*tranh bách thảo nét mảnh*). Warm paper canvas (`--paper`), charcoal ink (`--ink`), 1px hairline rules, and a single moss-green accent (`--accent`).
- **5-Stage Narrative Structure:**
  1. **Cổng vườn** *(Hero)* — Opening title, role summary, two clear CTAs, and the fine-line botanical illustration centerpiece.
  2. **Lối trưng bày** *(Selected Works)* — Filterable Project Rows with quiet hover previews and case-study slide-over.
  3. **Nhà kính** *(Lab)* — Small experiments arranged in a crisp 1 / 2 / 3 column Project Card grid.
  4. **Khoảng trống** *(About)* — Generous whitespace, concise working philosophy (`max-w-[65ch]`), and three skill groups.
  5. **Cổng ra** *(Contact & Footer)* — Direct email with one-click copy, optional social links, and a single 1px hairline footer.
- **Core Principles:**
  1. Typography, whitespace, and hairline rules define the layout. No gradients, no glow, no drop shadows.
  2. Left-aligned, snapped strictly to columns. Whitespace groups elements before borders do.
  3. The moss-green accent is reserved exclusively for interaction, botanical focal points, and active state.
  4. The single expressive visual element is the fine-line botanical illustration at *Cổng vườn*.
- **Theme Mode:** Light mode only (`color-scheme: light`). No dark mode by default.

---

## 2. Color Palette & Roles

Area ratio: approximately **90%** paper/surface, **8%** ink, **< 2%** accent.

| Token | Hex | Role | Contrast on `--paper` |
|---|---|---|---|
| `--paper` | `#F5F3EE` | Page background canvas | — |
| `--surface` | `#FCFBF8` | Cards, inputs, elevated flat panels | — |
| `--sunken` | `#EBE8E1` | Hover background, code blocks | — |
| `--ink` | `#171716` | Headings, primary body text | 16.18:1 |
| `--ink-2` | `#4A4843` | Secondary descriptions, nav links | 8.24:1 |
| `--ink-3` | `#66635C` | Metadata, captions, index numbers | 5.40:1 |
| `--line` | `#D6D2C8` | Decorative 1px hairline dividers | — |
| `--line-strong` | `#8A867D` | Input and control borders (on paper/surface) | 3.27:1 |
| `--accent` | `#2F4B39` | Links, primary CTAs, focus ring, active underline | 8.66:1 |
| `--accent-hover` | `#213629` | Accent hover/active state | 11.66:1 |
| `--on-accent` | `#FCFBF8` | Text on accent-filled surfaces | — |
| `--danger` | `#9B2C1F` | Error indicator only | 6.83:1 |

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

---

## 3. Typography Rules

All three families support the `vietnamese` subset on Google Fonts and are loaded via `next/font/google` with `subsets: ['latin', 'vietnamese']` and `display: 'swap'`.

| Role | Font Family | Weights | CSS Variable |
|---|---|---|---|
| Display / Heading | **Bricolage Grotesque** | 500, 600 | `--font-display` |
| Body / UI | **Be Vietnam Pro** | 400, 500 | `--font-body` |
| Monospace | **IBM Plex Mono** | 400, 500 | `--font-mono` |

### Type Scale

| Style | Size | Line-height | Tracking | Font & Weight |
|---|---|---|---|---|
| `display` | `clamp(2.75rem, 1.5rem + 5.5vw, 7rem)` | `1.08` | `-0.025em` | Display 600 |
| `h1` | `clamp(2.25rem, 1.6rem + 2.8vw, 4.5rem)` | `1.12` | `-0.02em` | Display 600 |
| `h2` | `clamp(1.75rem, 1.4rem + 1.5vw, 3rem)` | `1.18` | `-0.015em` | Display 500 |
| `h3` | `clamp(1.375rem, 1.2rem + 0.7vw, 2rem)` | `1.25` | `-0.01em` | Display 500 |
| `lead` | `clamp(1.125rem, 1.05rem + 0.35vw, 1.375rem)` | `1.6` | `0` | Body 400 |
| `body` | `1rem` | `1.7` | `0` | Body 400 |
| `ui` | `0.9375rem` | `1.4` | `0` | Body 500 |
| `meta` | `0.8125rem` | `1.5` | `0.01em` | Mono 400 |

### Vietnamese Typography Rules
- Headings must never use a line-height below `1.08` to prevent stacked diacritic collisions (`Ễ`, `Ộ`, `Ữ`).
- Mask-based text reveals must include `padding-block: 0.15em`.
- Never use all-caps (`text-transform: uppercase`) for Vietnamese text.
- Body paragraphs max out at `65ch`.
- Monospace is reserved for index numbers, tags, years, timestamps, and coordinates.

---

## 4. Component Stylings

### Navbar
- Height: `64px` mobile, `72px` desktop. Sticky top, solid `--paper` background, `1px solid var(--line)` bottom border when scrolled.
- Layout: Left = name, Center = `Dự án`, `Lab`, `Giới thiệu`, Right = `Liên hệ` button.
- Active item: accent underline and `aria-current="page"`.
- Mobile: "Menu" button opens a full-screen overlay with `h2`-sized links; locks body scroll, traps focus, closes on `Esc`.

### Button
| Variant | Default | Hover |
|---|---|---|
| `primary` | `--accent` background, `--on-accent` text | `--accent-hover` background |
| `secondary` | `1px solid var(--line-strong)` border, `--ink` text | `--sunken` background |
| `text` | `--accent` text, underline | `--accent-hover` text |

- Heights: `44px` (`md`), `52px` (`lg`). Horizontal padding: `20px` (`md`) / `28px` (`lg`).
- Radius: `--radius-sm` (`2px`).
- Active: `translateY(1px)`. Disabled: `opacity: 0.45`, no pointer events.
- Loading: preserve exact width, swap visible label (e.g., `"Đang gửi…"`), set `aria-busy="true"`.
- Action-oriented labels: `"Xem dự án"`, `"Tải CV"`, `"Gửi tin nhắn"`.

### Project Row (Default for Selected Works)
- Desktop 12-column row: Index (col 1) · Title + 1-line summary (col 2–7) · Tags (col 8–10) · Year (col 11–12).
- Mobile: Index and year on the first line, followed by title, summary, and tags.
- Separated by `1px solid var(--line)`, `--radius-0` (`0px`).
- Entire row is interactive with a single primary action/link.
- Hover/focus (desktop): `--sunken` background, title shifts right `8px`, `4:3` preview (`280px` wide) follows pointer with smooth lag.
- Touch / coarse pointer: no pointer-following preview; render static preview inline inside the row.

### Project Card (Lab / Experiments Only)
- `4:3` media frame, title, 1-line summary, tags.
- `1px solid var(--line)` border, `--surface` background, `--radius-0`.
- Grid: 1 / 2 / 3 columns.
- Hover: border transitions to `--ink`, image scales to `1.02` inside its frame.

### Tag & Filter Button
- Mono `meta`, `1px solid var(--line)`, `--radius-sm` (`2px`), padding `4px 8px`, `--ink-2` text.
- Non-interactive tags have no hover state.
- Filter controls are `<button>` elements with `aria-pressed`, min touch height `44px`; active state uses `--ink` background and `--paper` text.
- Maximum **4 tags** per project.

### Case Study Content Requirements
- Must include: problem, your role, solution, measurable impact, demo/repo links.
- Security projects: disclose only authorized details; redact system names and unpatched exploit specifics.

---

## 5. Layout Principles & Spacing

- **Container:** max-width `1440px`, centered.
- **Grid Breakpoints:**

| Breakpoint | Columns | Gutter | Page Margin |
|---|---|---|---|
| `< 768px` | 4 | `16px` | `20px` |
| `768–1023px` | 8 | `20px` | `32px` |
| `≥ 1024px` | 12 | `24px` | `48px` |

- **Section Layout:** Desktop places section title in columns `1–3` and content in columns `4–12`. Mobile stacks vertically.
- **Hero Layout:** Desktop places copy in columns `1–8` (or `1–7`) and 3D scene in columns `8–12` without overlapping text.

### Spacing Scale (4px step)
`4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128 · 160`

| Context | Value |
|---|---|
| Section vertical gap | `clamp(4rem, 10vw, 10rem)` |
| Heading to content | `24–48px` |
| Project row padding | `24px` mobile, `40px` desktop |
| Card padding | `20px` mobile, `32px` desktop |

---

## 6. Depth, Border & Elevation

- **Borders:** `1px solid var(--line)` only. No thick decorative borders.
- **Border Radius:**
  - `--radius-0: 0px` for sections, rows, cards, images.
  - `--radius-sm: 2px` for buttons, inputs, tags.
  - `--radius-md: 6px` for floating menus and dialogs only.
- **Shadows:** None. Layering is achieved solely via flat background shifts (`--paper`, `--surface`, `--sunken`) and 1px borders.
- **Focus Ring:** `outline: 2px solid var(--accent); outline-offset: 3px;`.

---

## 7. Motion

```css
:root {
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in-out: cubic-bezier(0.76, 0, 0.24, 1);
  --dur-fast: 160ms;   /* color, border */
  --dur-base: 320ms;   /* hover, translate */
  --dur-slow: 700ms;   /* hero, menu open */
}
```

- Animate only `transform` and `opacity` (background/border color transitions use `--dur-fast`).
- Single hero entrance choreography on load with `60ms` stagger. No per-section scroll fade-ups.
- Pointer damping formula: `current += (target - current) * (1 - Math.exp(-8 * dt))`, where `dt` is in seconds.
- Never hijack scroll or replace the system cursor.
- `prefers-reduced-motion: reduce`: disable stagger, lag, and transforms; keep 3D object static.

---

## 8. Generative 3D Botanical Garden Exhibition Specification (Three.js)

- **Subject:** Multi-plane botanical print meadow (*đồng hoa bách thảo tạo sinh*) along a meandering stepping-stone path across 5 architectural stages: *Cổng vườn* (entrance archway), *Lối trưng bày* (4 unique procedural 3D paper-origami Project Flowers: *Flora Architectura*, *Carduus Custos*, *Phyllotaxis Spiralis*, *Herbarium Folia*), *Nhà kính* (5 pitched 1px glasshouse ribs + 3 procedural Lab Specimen Buds on botanical stands), *Khoảng trống* (open circular compass terrace), and *Cổng ra* (minimal exit archway + reeds).
- **Color Usage:** Paper-white `#FCFBF8` and sage `#D3DAC6` / `#B9C6AC` / `#8FA386` petals & foliage outlined in `--accent` (`#2F4B39`) and `--ink-2` (`#4A4843`); distant horizon silhouettes in `#E8E4DA` / `#E2DDD1`; architectural hairlines & ground etched rings in `--ink` (`0.17–0.28` opacity); fog locked to `--paper` (`#F5F3EE`). Zero shadows, zero gradients, zero post-processing.
- **Implementation:** Pure `three` loaded via `next/dynamic(..., { ssr: false })`. Procedural `BufferGeometry` curved paper petals (`< 1,200` vertices per flower), `CanvasTexture` + `InstancedMesh` for meadow flora & stepping stones, single `LineSegments` pass for architecture and etched ground anchors, single `Points` pass for drifting pollen & paper petals.
- **Motion, Breeze & Blooming:** Native `window.scrollY` drives camera along a `CatmullRomCurve3` without hijacking scroll (`1 - Math.exp(-5.8 * dt)`). Vertex-shader ambient wind + localized pointer breeze parts nearby leaves and swirls petals. Hovering or focusing a flower smoothly blooms its 3D petals open.
- **Spatial Camera Focus, 360° Inspection & Botanical Mini-Map:** Clicking any flower (or selecting it on the top-down SVG `GardenMiniMap` / `QuickIndexModal`) glides the camera to frame the blooming 3D flower on the left half while `CaseStudyDrawer` opens on the right; dragging on the left rotates the 3D flower 360° with inertia. Projected 3D→2D **Botanical Spec-Tag** floats beside hovered flowers without replacing the OS cursor.
- **Procedural Web Audio (Off by Default):** Optional Web Audio API filtered pink-noise wind + pentatonic chimes (`lib/gardenAudio.ts`), zero external `.mp3` assets, strictly muted until toggled on by the user, auto-suspended when tab is hidden.
- **Performance, Cleanup & 404:** `Math.min(devicePixelRatio, 1.5)` (auto-drop to `1` if FPS < 45); pause rAF on `visibilitychange`; full `dispose()` on unmount; matching botanical compass `app/not-found.tsx`.
- **Reduced Motion & Mobile Fallback:** Under `< 768px`, `pointer: coarse`, `prefers-reduced-motion: reduce`, or no WebGL, never initialize Three.js or Web Audio — render the static botanical SVG backdrop behind the 5-stage HTML editorial layout.

---

## 9. Do's and Don'ts

**Do:**
- Keep light mode `#F5F3EE`, `#171716`, and `#2F4B39` exact.
- Use `Bricolage Grotesque`, `Be Vietnam Pro`, and `IBM Plex Mono` with Vietnamese subsets.
- Enforce WCAG 2.1 AA contrast and full keyboard navigation.
- Test layouts at `360px`, `768px`, `1024px`, and `1440px` with zero horizontal scroll.

**Don't:**
- Do not add dark mode, gradients, glows, or drop shadows.
- Do not install `shadcn/ui`, `next-themes`, or `@react-three/fiber`.
- Do not use line-height below `1.08` on headings or uppercase Vietnamese text.
- Do not overlap text with the 3D Hero canvas.

---

## 10. Acceptance Criteria

- Steady `60fps` on standard laptops; drop DPR to `1` if below `45fps`.
- `LCP < 2.5s`, `CLS < 0.1`, `INP < 200ms`.
- WCAG 2.1 AA compliant, fully keyboard navigable.
- Zero horizontal overflow at `360`, `768`, `1024`, and `1440px`.
