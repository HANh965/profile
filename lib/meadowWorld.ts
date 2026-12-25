import * as THREE from "three";
import {
  GLSL_PATH_FN,
  type MeadowSharedUniforms,
} from "@/lib/meadowShaders";

export function createRng(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/**
 * Horizontal ribbon geometry (x ∈ [-46..+46], y ∈ [0..1]) for procedural shader mountains.
 */
export function createMountainRibbonGeometry(segmentsX = 180): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segmentsX; i++) {
    const x = -48 + (i / segmentsX) * 96;
    positions.push(x, 0, 0);
    positions.push(x, 1, 0);
  }

  for (let i = 0; i < segmentsX; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, c, b, b, c, d);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  return geo;
}

/**
 * Tapered 5-segment curved 3D grass blade geometry (base y=0, tip y=1).
 */
export function createCurvedBladeGeometry(): THREE.BufferGeometry {
  const segs = 5;
  const baseHalfW = 0.024;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < segs; i++) {
    const t = i / segs;
    const w = baseHalfW * (1 - t * 0.88);
    const curveZ = t * t * 0.09;
    positions.push(-w, t, curveZ, w, t, curveZ);
  }
  // Sharp tip vertex at index `segs * 2`
  positions.push(0, 1.0, 0.11);
  const tipIdx = segs * 2;

  for (let i = 0; i < segs - 1; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }
  const lastLeft = (segs - 1) * 2;
  const lastRight = lastLeft + 1;
  indices.push(lastLeft, lastRight, tipIdx);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  return geo;
}

/**
 * Builds the GPU-instanced lush grass field flanking both sides of the center garden path.
 */
export function buildInstancedGrassField(
  bladeCount: number,
  material: THREE.ShaderMaterial
): { mesh: THREE.InstancedMesh; geometry: THREE.InstancedBufferGeometry } {
  const baseBlade = createCurvedBladeGeometry();
  const instGeo = new THREE.InstancedBufferGeometry();
  instGeo.index = baseBlade.index;
  instGeo.attributes.position = baseBlade.attributes.position;

  const offsets = new Float32Array(bladeCount * 3);
  const variations = new Float32Array(bladeCount * 2);
  const rand = createRng(109);

  for (let i = 0; i < bladeCount; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    // Concentrate density near the center path & mid-ground for lush visual richness
    const r = Math.pow(rand(), 1.35);
    const distFromPath = 1.02 + r * 14.5;
    const height = 0.62 + rand() * 0.52;
    const z = -24.0 + rand() * 29.2;

    offsets[i * 3] = side * distFromPath;
    offsets[i * 3 + 1] = height;
    offsets[i * 3 + 2] = z;

    variations[i * 2] = rand() * Math.PI * 2;
    variations[i * 2 + 1] = rand();
  }

  instGeo.setAttribute("aOffset", new THREE.InstancedBufferAttribute(offsets, 3));
  instGeo.setAttribute(
    "aVariation",
    new THREE.InstancedBufferAttribute(variations, 2)
  );

  baseBlade.dispose();

  const mesh = new THREE.InstancedMesh(instGeo, material, bladeCount);
  mesh.frustumCulled = false;
  return { mesh, geometry: instGeo };
}

/**
 * Builds 2,200 instanced meadow flowers blanketing both sides of the center path.
 */
export function buildInstancedMeadowFlowers(
  flowerCount: number,
  material: THREE.ShaderMaterial
): { mesh: THREE.InstancedMesh; geometry: THREE.InstancedBufferGeometry } {
  const quad = new THREE.PlaneGeometry(1, 1);
  const instGeo = new THREE.InstancedBufferGeometry();
  instGeo.index = quad.index;
  instGeo.attributes.position = quad.attributes.position;
  instGeo.attributes.uv = quad.attributes.uv;

  const flowerPos = new Float32Array(flowerCount * 3);
  const flowerMeta = new Float32Array(flowerCount * 3);
  const rand = createRng(317);

  for (let i = 0; i < flowerCount; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    // Rich clusters bordering the center garden path + scattered across the meadow
    const r = Math.pow(rand(), 1.5);
    const distFromPath = 1.08 + r * 12.2;
    const stemH = 0.54 + rand() * 0.56;
    const z = -23.5 + rand() * 28.5;

    flowerPos[i * 3] = side * distFromPath;
    flowerPos[i * 3 + 1] = stemH;
    flowerPos[i * 3 + 2] = z;

    flowerMeta[i * 3] = 0.14 + rand() * 0.14; // Blossom diameter
    flowerMeta[i * 3 + 1] = rand();           // Seed / spin
    flowerMeta[i * 3 + 2] = (rand() - 0.5) * 0.4;
  }

  instGeo.setAttribute(
    "aFlowerPos",
    new THREE.InstancedBufferAttribute(flowerPos, 3)
  );
  instGeo.setAttribute(
    "aFlowerMeta",
    new THREE.InstancedBufferAttribute(flowerMeta, 3)
  );
  quad.dispose();

  const mesh = new THREE.InstancedMesh(instGeo, material, flowerCount);
  mesh.frustumCulled = false;
  return { mesh, geometry: instGeo };
}

/**
 * Tall feathery white plumes (pampas / meadow catkins) swaying above the grass
 * just like the luminous white plumes in Katia Smet's meadow!
 */
export function buildFeatheryPlumes(
  count: number,
  u: MeadowSharedUniforms
): {
  mesh: THREE.InstancedMesh;
  dispose: () => void;
} {
  // Paint crisp stippled botanical white plume + slender dark stalk onto CanvasTexture
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const randTex = createRng(91);

  // Slender arching dark stalk
  ctx.strokeStyle = "#2A3524";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(64, 512);
  ctx.quadraticCurveTo(62, 280, 66, 95);
  ctx.stroke();

  // Feathery stippled white plume head (y: 26..245)
  for (let i = 0; i < 420; i++) {
    const t = randTex();
    const py = 32 + t * 215;
    const envelope = Math.sin(t * Math.PI) * 26;
    const px = 65 + (randTex() - 0.5) * 2 * envelope;
    const r = 1.6 + randTex() * 3.2;
    ctx.fillStyle =
      randTex() > 0.2 ? "rgba(255, 253, 250, 0.92)" : "rgba(244, 238, 230, 0.78)";
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const plumeTex = new THREE.CanvasTexture(canvas);
  plumeTex.colorSpace = THREE.SRGBColorSpace;

  const basePlane = new THREE.PlaneGeometry(0.42, 1.85).translate(0, 0.925, 0);
  const instGeo = new THREE.InstancedBufferGeometry();
  instGeo.index = basePlane.index;
  instGeo.attributes.position = basePlane.attributes.position;
  instGeo.attributes.uv = basePlane.attributes.uv;
  basePlane.dispose();

  const offsets = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const rand = createRng(523);

  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const dist = 1.35 + Math.pow(rand(), 1.2) * 11.5;
    const scale = 0.85 + rand() * 0.55;
    const z = -22.5 + rand() * 27.0;
    offsets[i * 3] = side * dist;
    offsets[i * 3 + 1] = scale;
    offsets[i * 3 + 2] = z;
    seeds[i] = rand();
  }

  instGeo.setAttribute("aPlumePos", new THREE.InstancedBufferAttribute(offsets, 3));
  instGeo.setAttribute("aPlumeSeed", new THREE.InstancedBufferAttribute(seeds, 1));

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    alphaTest: 0.18,
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: plumeTex },
      uTime: u.uTime,
      uWalkTravel: u.uWalkTravel,
      uTransitionGust: u.uTransitionGust,
      uWindDir: u.uWindDir,
      uLakeMist: u.uLakeMist,
    },
    vertexShader: /* glsl */ `
      attribute vec3 aPlumePos;
      attribute float aPlumeSeed;
      uniform float uTime;
      uniform float uWalkTravel;
      uniform float uTransitionGust;
      uniform float uWindDir;
      varying vec2 vUv;
      varying float vFog;
      ${GLSL_PATH_FN}

      void main() {
        vUv = uv;
        float zSpan = 27.0;
        float wrappedZ = mod(aPlumePos.z + uWalkTravel + 22.5, zSpan) - 22.5;
        float cx = pathCenter(wrappedZ);
        float worldX = cx + aPlumePos.x;

        float distFromPath = abs(aPlumePos.x);
        float groundY = smoothstep(1.1, 7.5, distFromPath) * 0.42
                      - smoothstep(0.0, -25.0, wrappedZ) * 0.18;

        float wrapFade = smoothstep(-22.5, -18.5, wrappedZ) * (1.0 - smoothstep(2.8, 4.3, wrappedZ));
        float sc = aPlumePos.y * wrapFade;

        float hNorm = clamp(position.y / 1.85, 0.0, 1.0);
        float bend = hNorm * hNorm;
        float wave = sin(worldX * 0.36 + wrappedZ * 0.3 - uTime * 1.9 + aPlumeSeed * 6.28);
        float gust = 0.34 + wave * 0.26 + uTransitionGust * 0.75;

        vec3 p = vec3(position.x * sc, position.y * sc, 0.0);
        p.x += gust * 0.85 * uWindDir * bend * sc;
        p.y -= abs(gust) * 0.18 * bend * sc;

        vFog = smoothstep(-7.5, -22.2, wrappedZ);
        vec3 world = vec3(worldX + p.x, groundY + p.y, wrappedZ);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec3 uLakeMist;
      varying vec2 vUv;
      varying float vFog;

      void main() {
        vec4 tex = texture2D(uMap, vUv);
        if (tex.a < 0.18) discard;
        vec3 col = mix(tex.rgb, uLakeMist, vFog * 0.85);
        gl_FragColor = vec4(col, tex.a);
      }
    `,
  });

  const mesh = new THREE.InstancedMesh(instGeo, mat, count);
  mesh.frustumCulled = false;

  return {
    mesh,
    dispose: () => {
      plumeTex.dispose();
      instGeo.dispose();
      mat.dispose();
      mesh.dispose();
    },
  };
}

/**
 * Flanking Flowering Forest Grove (36 procedural multi-layered trees framing both sides
 * of the garden meadow, tinting canopy & blossoms dynamically per biome!).
 */
export function buildFlankingForestGrove(u: MeadowSharedUniforms): {
  mesh: THREE.InstancedMesh;
  dispose: () => void;
} {
  // Paint a multi-channel botanical tree mask texture:
  // R = Trunk & branches, G = Layered foliage canopy, B = Blossom clusters, A = Overall alpha
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const r = createRng(733);

  ctx.clearRect(0, 0, 384, 512);

  // 1. Foliage canopy puffs (drawn in pure Green channel)
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 68; i++) {
    const angle = r() * Math.PI * 2;
    const rad = Math.pow(r(), 0.7) * 128;
    const cx = 192 + Math.cos(angle) * rad;
    const cy = 195 + Math.sin(angle) * rad * 0.78;
    const pr = 24 + r() * 38;
    const grad = ctx.createRadialGradient(cx, cy, pr * 0.15, cx, cy, pr);
    grad.addColorStop(0, "rgba(0, 235, 0, 0.95)");
    grad.addColorStop(0.75, "rgba(0, 190, 0, 0.75)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Delicate multi-dot organic tree blossom sprays (Blue channel, soft varied clusters)
  for (let i = 0; i < 42; i++) {
    const angle = r() * Math.PI * 2;
    const rad = Math.pow(r(), 0.65) * 122;
    const cx = 192 + Math.cos(angle) * rad;
    const cy = 182 + Math.sin(angle) * rad * 0.74;
    // Draw a delicate 5-floret botanical spray instead of a flat solid circle
    for (let f = 0; f < 5; f++) {
      const fa = (f / 5) * Math.PI * 2 + r() * 0.5;
      const fd = 3 + r() * 7;
      const fx = cx + Math.cos(fa) * fd;
      const fy = cy + Math.sin(fa) * fd * 0.8;
      const pr = 2.4 + r() * 3.2;
      const bGrad = ctx.createRadialGradient(fx, fy, 0.5, fx, fy, pr);
      bGrad.addColorStop(0, "rgba(0, 0, 245, 0.92)");
      bGrad.addColorStop(1, "rgba(0, 0, 180, 0)");
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.arc(fx, fy, pr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. Slender branching trunk (Red channel drawn cleanly on top)
  ctx.globalCompositeOperation = "source-over";
  ctx.strokeStyle = "rgba(240, 20, 0, 0.98)";
  ctx.lineCap = "round";
  const drawBranch = (
    x0: number,
    y0: number,
    len: number,
    ang: number,
    w: number,
    depth: number
  ) => {
    const x1 = x0 + Math.sin(ang) * len;
    const y1 = y0 - Math.cos(ang) * len;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    if (depth > 0) {
      drawBranch(x1, y1, len * 0.72, ang - 0.36 - r() * 0.16, w * 0.66, depth - 1);
      drawBranch(x1, y1, len * 0.74, ang + 0.34 + r() * 0.18, w * 0.66, depth - 1);
    }
  };
  drawBranch(192, 508, 128, 0.02, 13, 3);

  const maskTex = new THREE.CanvasTexture(canvas);
  const count = 38;
  const basePlane = new THREE.PlaneGeometry(3.8, 5.2).translate(0, 2.5, 0);
  const instGeo = new THREE.InstancedBufferGeometry();
  instGeo.index = basePlane.index;
  instGeo.attributes.position = basePlane.attributes.position;
  instGeo.attributes.uv = basePlane.attributes.uv;
  basePlane.dispose();

  const treePos = new Float32Array(count * 3);
  const treeSeed = new Float32Array(count);
  const rand = createRng(881);

  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const dist = 4.4 + rand() * 12.5;
    const scale = 0.85 + rand() * 0.65;
    const z = -25.0 + (i / count) * 28.5 + (rand() - 0.5) * 1.2;
    treePos[i * 3] = side * dist;
    treePos[i * 3 + 1] = scale * (rand() > 0.5 ? 1 : -1); // Negative flips X for natural variety
    treePos[i * 3 + 2] = z;
    treeSeed[i] = rand();
  }

  instGeo.setAttribute("aTreePos", new THREE.InstancedBufferAttribute(treePos, 3));
  instGeo.setAttribute("aTreeSeed", new THREE.InstancedBufferAttribute(treeSeed, 1));

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    alphaTest: 0.2,
    side: THREE.DoubleSide,
    uniforms: {
      uMask: { value: maskTex },
      uTime: u.uTime,
      uWalkTravel: u.uWalkTravel,
      uTransitionGust: u.uTransitionGust,
      uWindDir: u.uWindDir,
      uTreeCanopy: u.uTreeCanopy,
      uTreeBlossom: u.uTreeBlossom,
      uTreeScale: u.uTreeScale,
      uLakeMist: u.uLakeMist,
    },
    vertexShader: /* glsl */ `
      attribute vec3 aTreePos;
      attribute float aTreeSeed;
      uniform float uTime;
      uniform float uWalkTravel;
      uniform float uTransitionGust;
      uniform float uWindDir;
      uniform float uTreeScale;
      varying vec2 vUv;
      varying float vFog;
      varying float vSeed;
      ${GLSL_PATH_FN}

      void main() {
        vUv = uv;
        vSeed = aTreeSeed;
        float zSpan = 29.0;
        float wrappedZ = mod(aTreePos.z + uWalkTravel + 25.0, zSpan) - 25.0;
        float cx = pathCenter(wrappedZ);
        float worldX = cx + aTreePos.x;

        float wrapFade = smoothstep(-25.0, -20.5, wrappedZ) * (1.0 - smoothstep(1.8, 3.8, wrappedZ));
        float scMag = abs(aTreePos.y) * uTreeScale * wrapFade;
        float flipX = sign(aTreePos.y);

        float hNorm = clamp(position.y / 5.2, 0.0, 1.0);
        float sway = sin(uTime * 1.1 + aTreeSeed * 6.28 + worldX * 0.2) * 0.14
                   + uTransitionGust * 0.36 * uWindDir;

        vec3 p = vec3(
          position.x * scMag * flipX + sway * hNorm * hNorm * scMag,
          position.y * scMag,
          0.0
        );

        float groundY = 0.22 - smoothstep(0.0, -25.0, wrappedZ) * 0.18;
        vFog = smoothstep(-6.5, -24.5, wrappedZ);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(worldX + p.x, groundY + p.y, wrappedZ, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMask;
      uniform vec3 uTreeCanopy;
      uniform vec3 uTreeBlossom;
      uniform vec3 uLakeMist;
      varying vec2 vUv;
      varying float vFog;
      varying float vSeed;

      void main() {
        vec4 m = texture2D(uMask, vUv);
        float trunk = m.r;
        float canopy = m.g;
        float blossom = m.b;
        float alpha = clamp(max(trunk, max(canopy * 1.15, blossom)), 0.0, 1.0);
        if (alpha < 0.22) discard;

        vec3 barkCol = vec3(0.24, 0.21, 0.19);
        vec3 leafCol = uTreeCanopy * (0.88 + 0.24 * vSeed + vUv.y * 0.14);
        vec3 col = mix(leafCol, uTreeBlossom, clamp(blossom * 0.9, 0.0, 1.0));
        col = mix(col, barkCol, smoothstep(0.35, 0.75, trunk));
        col = mix(col, uLakeMist, vFog * 0.88);

        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const mesh = new THREE.InstancedMesh(instGeo, mat, count);
  mesh.frustumCulled = false;

  return {
    mesh,
    dispose: () => {
      maskTex.dispose();
      instGeo.dispose();
      mat.dispose();
      mesh.dispose();
    },
  };
}

/**
 * Renders the giant sculptural Horizon Title Plane nestled right at `z = -8.6`
 * so tall plumes & meadow grass sway naturally in front of its lower edge!
 */
export function drawHorizonTitleCanvas(
  canvas: HTMLCanvasElement,
  indexStr: string,
  horizonTitle: string,
  viSubtitle: string,
  accentHex: string
) {
  const ctx = canvas.getContext("2d")!;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Small botanical index badge above title
  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.78;
  ctx.font = '500 28px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(`✻  ${indexStr} / 07  ✻`, W / 2, 102);

  // Auto-fit giant sculptural display title so multi-word Vietnamese titles never clip
  let titleSize = 168;
  ctx.font = `600 ${titleSize}px "Bricolage Grotesque", Georgia, serif`;
  while (titleSize > 88 && ctx.measureText(horizonTitle).width > W - 180) {
    titleSize -= 8;
    ctx.font = `600 ${titleSize}px "Bricolage Grotesque", Georgia, serif`;
  }
  ctx.globalAlpha = 0.94;
  ctx.fillText(horizonTitle, W / 2, 266);

  // Crisp Vietnamese project subtitle right underneath
  let subSize = 34;
  ctx.font = `500 ${subSize}px "Be Vietnam Pro", system-ui, sans-serif`;
  while (subSize > 22 && ctx.measureText(viSubtitle).width > W - 160) {
    subSize -= 2;
    ctx.font = `500 ${subSize}px "Be Vietnam Pro", system-ui, sans-serif`;
  }
  ctx.globalAlpha = 0.86;
  ctx.fillText(viSubtitle, W / 2, 410);
  ctx.globalAlpha = 1.0;
}
