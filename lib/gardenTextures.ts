import * as THREE from "three";

export const GARDEN_COLORS = {
  paper: "#F5F3EE",
  surface: "#FCFBF8",
  sunken: "#EBE8E1",
  hillFar: "#E8E4DA",
  hillNear: "#E2DDD1",
  ink: "#171716",
  ink2: "#4A4843",
  ink3: "#66635C",
  line: "#D6D2C8",
  stone: "#DFDAD0",
  accent: "#2F4B39",
  leaves: ["#B9C6AC", "#8FA386", "#D3DAC6"] as const,
};

type Ctx = CanvasRenderingContext2D;
type Rand = () => number;
type Pt = [number, number];

export const createRng = (seed: number): Rand => {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
};

function drawLeaf(
  c: Ctx,
  [x, y]: Pt,
  angle: number,
  len: number,
  fill: string,
  fat = 0.34,
  veins = false
) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(len * 0.45, -len * fat, len, 0);
  c.quadraticCurveTo(len * 0.45, len * fat, 0, 0);
  c.fillStyle = fill;
  c.fill();
  c.lineWidth = 2.4;
  c.stroke();

  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(len * 0.84, 0);
  c.lineWidth = 1.4;
  c.stroke();

  if (veins && len > 52) {
    c.lineWidth = 1.05;
    for (let k = 1; k <= 3; k++) {
      const vx = len * (0.22 * k);
      const vy = len * fat * 0.48 * (1 - k * 0.16);
      c.beginPath();
      c.moveTo(vx, 0);
      c.lineTo(vx + len * 0.14, -vy);
      c.moveTo(vx, 0);
      c.lineTo(vx + len * 0.14, vy);
      c.stroke();
    }
  }
  c.restore();
}

function drawStem(c: Ctx, a: Pt, b: Pt, d: Pt, width: number) {
  c.beginPath();
  c.moveTo(...a);
  c.quadraticCurveTo(...b, ...d);
  c.lineWidth = width;
  c.stroke();
  return (t: number) => {
    const u = 1 - t;
    const p: Pt = [
      u * u * a[0] + 2 * u * t * b[0] + t * t * d[0],
      u * u * a[1] + 2 * u * t * b[1] + t * t * d[1],
    ];
    const angle = Math.atan2(
      u * (b[1] - a[1]) + t * (d[1] - b[1]),
      u * (b[0] - a[0]) + t * (d[0] - b[0])
    );
    return { p, angle };
  };
}

const SPECIES_DRAWERS: Array<(c: Ctx, r: Rand) => void> = [
  // 0: Cây lá rộng bách thảo
  (c, r) => {
    for (let s = 0; s < 6; s++) {
      const x = 120 + r() * 270;
      const at = drawStem(
        c,
        [256, 768],
        [256 + (r() - 0.5) * 45, 420],
        [x, 80 + r() * 240],
        6
      );
      for (let i = 0; i < 8; i++) {
        const { p, angle } = at(0.28 + i * 0.1);
        drawLeaf(
          c,
          p,
          angle + (i % 2 ? 1 : -1) * (0.68 + r() * 0.36),
          72 + r() * 44,
          GARDEN_COLORS.leaves[(s + i) % 3],
          0.34,
          true
        );
      }
    }
  },
  // 1: Dương xỉ
  (c, r) => {
    for (let s = 0; s < 9; s++) {
      const dir = (s - 4) / 4;
      const at = drawStem(
        c,
        [256, 768],
        [256 + dir * 115, 195 + r() * 115],
        [256 + dir * 235, 325 + Math.abs(dir) * 170],
        4.4
      );
      for (let i = 1; i < 18; i++) {
        const { p, angle } = at(i / 18);
        const len = 58 * (1 - i / 23);
        drawLeaf(c, p, angle + 1.15, len, GARDEN_COLORS.leaves[s % 2], 0.21);
        drawLeaf(c, p, angle - 1.15, len, GARDEN_COLORS.leaves[s % 2], 0.21);
      }
    }
  },
  // 2: Hoa giấy bách thảo đồng cỏ
  (c, r) => {
    for (let s = 0; s < 7; s++) {
      const top: Pt = [80 + r() * 350, 82 + r() * 320];
      const at = drawStem(
        c,
        [256, 768],
        [256 + (r() - 0.5) * 40, 465],
        top,
        4.5
      );
      for (let i = 0; i < 3; i++) {
        const { p, angle } = at(0.22 + i * 0.18);
        drawLeaf(
          c,
          p,
          angle + (i % 2 ? 0.88 : -0.88),
          72,
          GARDEN_COLORS.leaves[i % 3],
          0.24
        );
      }
      const petals = 8 + Math.floor(r() * 4);
      for (let i = 0; i < petals; i++) {
        drawLeaf(
          c,
          top,
          (i / petals) * Math.PI * 2,
          44 + r() * 9,
          GARDEN_COLORS.surface,
          0.28
        );
      }
      c.beginPath();
      c.arc(top[0], top[1], 13, 0, Math.PI * 2);
      c.fillStyle = GARDEN_COLORS.accent;
      c.fill();
      c.beginPath();
      c.arc(top[0], top[1], 4.8, 0, Math.PI * 2);
      c.fillStyle = GARDEN_COLORS.surface;
      c.fill();
    }
  },
  // 3: Cỏ lau mảnh
  (c, r) => {
    for (let s = 0; s < 32; s++) {
      const x = 36 + r() * 440;
      const at = drawStem(
        c,
        [256 + (r() - 0.5) * 95, 768],
        [256 + (x - 256) * 0.32, 430],
        [x, 165 + r() * 390],
        3.4
      );
      if (s % 4 === 0) {
        const { p, angle } = at(1);
        drawLeaf(c, p, angle, 64, GARDEN_COLORS.leaves[1], 0.15);
      }
    }
  },
];

export function createSpeciesTextures(anisotropy: number): THREE.CanvasTexture[] {
  return SPECIES_DRAWERS.map((draw, idx) => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 768;
    const ctx = canvas.getContext("2d")!;
    ctx.strokeStyle = GARDEN_COLORS.accent;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    draw(ctx, createRng(11 + idx * 97));

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(anisotropy, 4);
    tex.needsUpdate = true;
    return tex;
  });
}

export function createHorizonSilhouetteTexture(
  seed: number,
  fillColor: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;
  const rand = createRng(seed);

  ctx.beginPath();
  ctx.moveTo(0, 384);
  ctx.lineTo(0, 260);

  const steps = 16;
  for (let i = 1; i <= steps; i++) {
    const x = (i / steps) * 1024;
    const prevX = ((i - 1) / steps) * 1024;
    const midX = (prevX + x) * 0.5;
    const peakY = 145 + Math.sin(i * 0.75 + seed) * 55 + rand() * 32;
    const endY = 205 + Math.cos(i * 0.6 + seed) * 42;
    ctx.quadraticCurveTo(midX, peakY, x, endY);
  }
  ctx.lineTo(1024, 384);
  ctx.closePath();

  ctx.fillStyle = fillColor;
  ctx.fill();

  ctx.strokeStyle = "rgba(23, 23, 22, 0.14)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
