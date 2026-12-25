import * as THREE from "three";
import {
  GLSL_PATH_FN,
  type MeadowSharedUniforms,
} from "@/lib/meadowShaders";
import { createRng } from "@/lib/meadowWorld";

/**
 * Builds a single high-craft 3D botanical flower prototype geometry (~86 triangles):
 * - Part 0.0 (Stem, pair of leaves & green calyx cup): rooted at y=0 up to y=1.0
 * - Part 1.0 (Outer ring of 7 curved, cupped 3D petals)
 * - Part 2.0 (Inner offset ring of 5 cupped 3D petals)
 * - Part 3.0 (Raised domed stamen / pollen core)
 *
 * Vertex attributes:
 * - position: local 3D coordinates (head centered at (0, 1.0, 0))
 * - uv: (u across petal -1..1, v along petal 0..1)
 * - aPart: 0=greenery, 1=outer petal, 2=inner petal, 3=core
 */
function createRealistic3DFlowerPrototype(): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const parts: number[] = [];
  const indices: number[] = [];

  const pushVertex = (
    x: number,
    y: number,
    z: number,
    u: number,
    v: number,
    part: number
  ): number => {
    const idx = positions.length / 3;
    positions.push(x, y, z);
    uvs.push(u, v);
    parts.push(part);
    return idx;
  };

  // 1. Slender 3-segment arched 3D stem (y: 0 -> 1.0)
  const stemSegs = 3;
  const stemR = 0.011;
  for (let i = 0; i <= stemSegs; i++) {
    const t = i / stemSegs;
    const archX = Math.sin(t * Math.PI * 0.5) * 0.025;
    const r = stemR * (1 - t * 0.25);
    pushVertex(archX - r, t, -r * 0.6, -1, t, 0);
    pushVertex(archX + r, t, -r * 0.6, 1, t, 0);
    pushVertex(archX, t, r, 0, t, 0);
  }
  for (let i = 0; i < stemSegs; i++) {
    const b = i * 3;
    const n = (i + 1) * 3;
    indices.push(b, b + 1, n + 1, b, n + 1, n);
    indices.push(b + 1, b + 2, n + 2, b + 1, n + 2, n + 1);
    indices.push(b + 2, b, n, b + 2, n, n + 2);
  }

  // 2. Two graceful stem leaves at y=0.36 and y=0.62
  const addStemLeaf = (yBase: number, dir: number, len: number, w: number) => {
    const i0 = pushVertex(0, yBase, 0, 0, 0, 0);
    const i1 = pushVertex(dir * len * 0.52, yBase + len * 0.46, w, -1, 0.5, 0);
    const i2 = pushVertex(dir * len * 0.52, yBase + len * 0.46, -w, 1, 0.5, 0);
    const i3 = pushVertex(dir * len, yBase + len * 0.68, 0, 0, 1, 0);
    indices.push(i0, i1, i3, i0, i3, i2);
  };
  addStemLeaf(0.34, 1, 0.17, 0.032);
  addStemLeaf(0.58, -1, 0.14, 0.026);

  // 3. Green calyx / sepal cup cradling the blossom at y=0.97..1.01
  const calyxCenter = pushVertex(0, 0.96, 0, 0, 0.8, 0);
  const sepalCount = 5;
  const sepalRing: number[] = [];
  for (let i = 0; i < sepalCount; i++) {
    const a = (i / sepalCount) * Math.PI * 2;
    sepalRing.push(
      pushVertex(
        Math.cos(a) * 0.048,
        1.005,
        Math.sin(a) * 0.048,
        0,
        1,
        0
      )
    );
  }
  for (let i = 0; i < sepalCount; i++) {
    indices.push(
      calyxCenter,
      sepalRing[i],
      sepalRing[(i + 1) % sepalCount]
    );
  }

  // 4. Sculpted 3D Cupped Petals (2 overlapping tiers: Outer 7 + Inner 6)
  // Each petal has 7 vertices (base, mid-left, mid-center, mid-right, upper-left, upper-right, rounded tip) = 5 triangles with real 3D bowl curvature!
  const addPetalTier = (
    count: number,
    partId: number,
    len: number,
    halfW: number,
    elevAngle: number,
    cupDepth: number,
    droopTip: number,
    yawOffset: number,
    yBase: number
  ) => {
    const cosE = Math.cos(elevAngle);
    const sinE = Math.sin(elevAngle);

    for (let i = 0; i < count; i++) {
      const yaw = yawOffset + (i / count) * Math.PI * 2;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);

      // Maps local petal space (lateral x, radial r, cup/droop h) -> 3D flower head space
      const p3 = (
        lat: number,
        rad: number,
        lift: number,
        u: number,
        v: number
      ) => {
        const outR = rad * cosE - lift * sinE;
        const upY = yBase + rad * sinE + lift * cosE;
        const wx = outR * cosY - lat * sinY;
        const wz = outR * sinY + lat * cosY;
        return pushVertex(wx, upY, wz, u, v, partId);
      };

      const vBase = p3(0, 0.018, 0, 0, 0);
      const vMidL = p3(-halfW * 0.92, len * 0.44, cupDepth, -1, 0.44);
      const vMidC = p3(0, len * 0.46, -cupDepth * 0.35, 0, 0.46);
      const vMidR = p3(halfW * 0.92, len * 0.44, cupDepth, 1, 0.44);
      const vUpL = p3(-halfW * 0.74, len * 0.82, cupDepth * 0.55 - droopTip * 0.4, -0.8, 0.82);
      const vUpR = p3(halfW * 0.74, len * 0.82, cupDepth * 0.55 - droopTip * 0.4, 0.8, 0.82);
      const vTip = p3(0, len, -droopTip, 0, 1.0);

      indices.push(
        vBase, vMidL, vMidC,
        vBase, vMidC, vMidR,
        vMidL, vUpL, vMidC,
        vMidC, vUpL, vTip,
        vMidC, vTip, vUpR,
        vMidC, vUpR, vMidR
      );
    }
  };

  // Outer cupped petals
  addPetalTier(7, 1.0, 0.165, 0.068, 0.36, 0.024, 0.022, 0.0, 1.0);
  // Inner more upright cupped petals nestled inside
  addPetalTier(5, 2.0, 0.128, 0.054, 0.68, 0.022, 0.01, 0.45, 1.008);

  // 5. Raised 3D Domed Stamen / Pollen Crown at center (y: 1.01..1.055)
  const domeTop = pushVertex(0, 1.055, 0, 0, 0, 3.0);
  const domeSides = 7;
  const domeRing: number[] = [];
  for (let i = 0; i < domeSides; i++) {
    const a = (i / domeSides) * Math.PI * 2;
    domeRing.push(
      pushVertex(
        Math.cos(a) * 0.038,
        1.012,
        Math.sin(a) * 0.038,
        Math.cos(a),
        1,
        3.0
      )
    );
  }
  for (let i = 0; i < domeSides; i++) {
    indices.push(domeTop, domeRing[(i + 1) % domeSides], domeRing[i]);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute("aPart", new THREE.Float32BufferAttribute(parts, 1));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an organic clumped 3D wildflower meadow (clustered botanical drifts,
 * buds + full blooms, real stems/leaves, subsurface sunlit shading & species morphing).
 */
export function buildRealisticMeadowFlowers3D(
  flowerCount: number,
  u: MeadowSharedUniforms
): {
  mesh: THREE.InstancedMesh;
  dispose: () => void;
} {
  const proto = createRealistic3DFlowerPrototype();
  const instGeo = new THREE.InstancedBufferGeometry();
  instGeo.index = proto.index;
  instGeo.attributes.position = proto.attributes.position;
  instGeo.attributes.normal = proto.attributes.normal;
  instGeo.attributes.uv = proto.attributes.uv;
  instGeo.attributes.aPart = proto.attributes.aPart;
  proto.dispose();

  // Generate organic botanical CLUMPS (mother drifts) so flowers grow in natural patches!
  const clumpCount = Math.max(40, Math.floor(flowerCount / 8));
  const rand = createRng(613);
  const clumps: Array<{ side: number; dist: number; z: number; spread: number; tall: number }> = [];

  for (let c = 0; c < clumpCount; c++) {
    const side = c % 2 === 0 ? 1 : -1;
    // Rich clusters bordering the center garden path + rolling drifts across the meadow
    const dist = 1.18 + Math.pow(rand(), 1.35) * 11.2;
    const z = -23.5 + rand() * 28.5;
    const spread = 0.35 + rand() * 0.75;
    const tall = 0.58 + rand() * 0.42;
    clumps.push({ side, dist, z, spread, tall });
  }

  const aFlowerPos = new Float32Array(flowerCount * 3);  // x: pathOffset, y: stemHeight, z: baseZ
  const aFlowerMeta = new Float32Array(flowerCount * 4); // x: headScale, y: yaw, z: bloomOpen (0.45..1.15), w: hueVar

  for (let i = 0; i < flowerCount; i++) {
    const clump = clumps[i % clumpCount];
    const ang = rand() * Math.PI * 2;
    const rad = Math.pow(rand(), 0.75) * clump.spread;
    const rawX = clump.side * clump.dist + Math.cos(ang) * rad;
    // Guarantee center garden path [ -1.08 .. +1.08 ] stays clear!
    const safeX =
      Math.abs(rawX) < 1.12 ? (rawX >= 0 ? 1.12 + rand() * 0.35 : -1.12 - rand() * 0.35) : rawX;

    const stemH = clump.tall * (0.76 + rand() * 0.44);
    const z = clump.z + Math.sin(ang) * rad;

    aFlowerPos[i * 3] = safeX;
    aFlowerPos[i * 3 + 1] = stemH;
    aFlowerPos[i * 3 + 2] = z;

    // Mix of full open blooms (1.0..1.2), medium blooms (0.75..0.95) and tender buds (0.42..0.65)
    const maturity = rand();
    const headScale = maturity < 0.22 ? 0.58 + rand() * 0.22 : 0.85 + rand() * 0.52;
    const bloomOpen = maturity < 0.22 ? 0.42 + rand() * 0.22 : 0.82 + rand() * 0.35;

    aFlowerMeta[i * 4] = headScale;
    aFlowerMeta[i * 4 + 1] = rand() * Math.PI * 2;
    aFlowerMeta[i * 4 + 2] = bloomOpen;
    aFlowerMeta[i * 4 + 3] = rand();
  }

  instGeo.setAttribute(
    "aFlowerPos",
    new THREE.InstancedBufferAttribute(aFlowerPos, 3)
  );
  instGeo.setAttribute(
    "aFlowerMeta",
    new THREE.InstancedBufferAttribute(aFlowerMeta, 4)
  );

  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uTime: u.uTime,
      uWalkTravel: u.uWalkTravel,
      uTransitionGust: u.uTransitionGust,
      uWindDir: u.uWindDir,
      uPointerGround: u.uPointerGround,
      uPointerActive: u.uPointerActive,
      uGrassBase: u.uGrassBase,
      uGrassTip: u.uGrassTip,
      uPetalPrimary: u.uPetalPrimary,
      uPetalSecondary: u.uPetalSecondary,
      uFlowerCore: u.uFlowerCore,
      uLakeMist: u.uLakeMist,
      uShapeFrom: u.uShapeFrom,
      uShapeTo: u.uShapeTo,
      uShapeMix: u.uShapeMix,
    },
    vertexShader: /* glsl */ `
      attribute float aPart;
      attribute vec3 aFlowerPos;
      attribute vec4 aFlowerMeta;

      uniform float uTime;
      uniform float uWalkTravel;
      uniform float uTransitionGust;
      uniform float uWindDir;
      uniform vec2 uPointerGround;
      uniform float uPointerActive;
      uniform float uShapeFrom;
      uniform float uShapeTo;
      uniform float uShapeMix;

      varying float vPart;
      varying vec2 vUv;
      varying float vFog;
      varying float vHueVar;
      varying vec3 vNormalApprox;
      ${GLSL_PATH_FN}

      // Per-species 3D petal proportion & openness profile: vec3(radialStretch, widthScale, cupLift)
      vec3 speciesProfile(int kind) {
        if (kind == 0) return vec3(1.05, 1.10, 0.02);  // Sakura: soft cupped broad petals
        if (kind == 1) return vec3(0.92, 1.32, 0.055); // Camellia: lush rounded deep bowl
        if (kind == 2) return vec3(1.34, 0.72, -0.045);// Iris: elongated gracefully drooping falls
        if (kind == 3) return vec3(1.26, 0.68, -0.02); // Chamomile: wide flat sunlit daisy rays
        if (kind == 4) return vec3(0.86, 1.25, 0.04);  // Hydrangea: compact rounded cluster
        if (kind == 5) return vec3(1.38, 0.78, 0.05);  // Magnolia: tall sculpted tulip-star tepals
        return vec3(0.84, 1.15, 0.015);                // Myosotis: delicate dainty 5-lobe blossom
      }

      void main() {
        vPart = aPart;
        vUv = uv;
        vHueVar = aFlowerMeta.w;

        float zSpan = 28.5;
        float wrappedZ = mod(aFlowerPos.z + uWalkTravel + 23.5, zSpan) - 23.5;
        float cx = pathCenter(wrappedZ);
        float worldX = cx + aFlowerPos.x;

        float distFromPath = abs(aFlowerPos.x);
        float groundY = smoothstep(1.1, 7.5, distFromPath) * 0.42
                      - smoothstep(0.0, -25.0, wrappedZ) * 0.18;

        float wrapFade = smoothstep(-23.5, -19.5, wrappedZ) * (1.0 - smoothstep(3.5, 5.0, wrappedZ));
        float stemH = aFlowerPos.y * wrapFade;
        float headSc = aFlowerMeta.x * wrapFade;
        float bloomOpen = aFlowerMeta.z;

        vec3 p = position;

        // Morph 3D petal geometry smoothly between flower species!
        if (aPart > 0.5 && aPart < 2.5) {
          int k0 = int(floor(uShapeFrom + 0.5));
          int k1 = int(floor(uShapeTo + 0.5));
          vec3 prof = mix(speciesProfile(k0), speciesProfile(k1), uShapeMix);

          vec3 headRel = p - vec3(0.0, 1.0, 0.0);
          // Scale radial spread by bloomOpen & species profile, lift by cupLift
          float openSpread = mix(0.45, 1.12, bloomOpen) * prof.x;
          headRel.xz *= openSpread * mix(1.0, prof.y, abs(uv.x) * 0.5);
          headRel.y = headRel.y * mix(1.25, 0.85, bloomOpen) + prof.z * uv.y;

          // Delicate petal tip flutter in the breeze
          float flutter = sin(uTime * 3.4 + aFlowerMeta.w * 12.0 + uv.x * 2.0) * 0.008 * uv.y;
          headRel.y += flutter;
          p = vec3(0.0, 1.0, 0.0) + headRel;
        }

        // Scale flower head around (0, 1.0, 0) and stretch stem along Y to stemH
        if (p.y > 0.94 && aPart > 0.5) {
          vec3 headOffset = (p - vec3(0.0, 1.0, 0.0)) * headSc;
          p = vec3(headOffset.x, stemH + headOffset.y, headOffset.z);
        } else if (p.y > 0.94) {
          // Calyx scales with head
          vec3 calOffset = (p - vec3(0.0, 1.0, 0.0)) * headSc;
          p = vec3(calOffset.x, stemH + calOffset.y, calOffset.z);
        } else {
          p.y *= stemH;
          p.xz *= mix(0.75, 1.05, headSc);
        }

        // Rotate flower around Y + subtle natural head nod toward sunlight
        float c = cos(aFlowerMeta.y);
        float s = sin(aFlowerMeta.y);
        vec3 rotP = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c);
        vec3 rotN = vec3(normal.x * c - normal.z * s, normal.y, normal.x * s + normal.z * c);

        // Apply synchronized meadow wind bend from root (y=0) to bloom head (y=stemH)
        float hNorm = clamp(rotP.y / max(stemH, 0.01), 0.0, 1.25);
        float bend = min(1.35, hNorm * hNorm);

        float wave1 = sin(worldX * 0.42 + wrappedZ * 0.34 - uTime * 2.15 + aFlowerMeta.w * 3.1);
        float wave2 = cos(worldX * 0.18 - wrappedZ * 0.52 - uTime * 1.45) * 0.65;
        float breeze = 0.28 + (wave1 * 0.22 + wave2 * 0.16) + uTransitionGust * 0.65;

        rotP.x += (breeze * 0.72 * uWindDir + wave1 * 0.18) * bend * stemH;
        rotP.z += (wave2 * 0.24 - abs(breeze) * 0.14) * bend * stemH;
        rotP.y -= min(0.34, abs(breeze) * 0.2) * bend * stemH;

        // Interactive pointer parting
        vec2 toFlower = vec2(worldX, wrappedZ) - uPointerGround;
        float pDist = length(toFlower);
        float pInf = smoothstep(2.6, 0.15, pDist) * uPointerActive;
        vec2 pDir = toFlower / max(pDist, 0.001);
        rotP.x += pDir.x * pInf * 0.68 * bend;
        rotP.z += pDir.y * pInf * 0.68 * bend;
        rotP.y -= pInf * 0.16 * bend;

        vNormalApprox = normalize(rotN);
        vFog = smoothstep(-7.5, -23.4, wrappedZ);

        vec3 finalPos = vec3(worldX + rotP.x, groundY + rotP.y, wrappedZ + rotP.z);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(finalPos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uGrassBase;
      uniform vec3 uGrassTip;
      uniform vec3 uPetalPrimary;
      uniform vec3 uPetalSecondary;
      uniform vec3 uFlowerCore;
      uniform vec3 uLakeMist;

      varying float vPart;
      varying vec2 vUv;
      varying float vFog;
      varying float vHueVar;
      varying vec3 vNormalApprox;

      void main() {
        vec3 sunDir = normalize(vec3(0.35, 0.86, 0.36));
        float ndl = dot(vNormalApprox, sunDir) * 0.5 + 0.5;

        vec3 col;

        if (vPart < 0.5) {
          // Stem, stem leaves & calyx cup — rich living botanical green
          col = mix(uGrassBase * 0.92, uGrassTip * 1.04, clamp(vUv.y * 0.85 + ndl * 0.25, 0.0, 1.0));
        } else if (vPart > 2.5) {
          // Raised domed stamen / pollen crown with warm micro-stippling
          float domeGrad = clamp(1.0 - vUv.y, 0.0, 1.0);
          col = mix(uFlowerCore * 0.82, uFlowerCore * 1.18 + vec3(0.08, 0.05, 0.0), domeGrad);
        } else {
          // 3D Sculpted Petals (Outer = 1.0, Inner = 2.0)
          float radial = clamp(vUv.y, 0.0, 1.0);
          float edgeDist = abs(vUv.x);

          // Natural pigment micro-shift per flower clump
          vec3 pri = uPetalPrimary + (vHueVar - 0.5) * vec3(0.06, 0.03, 0.05);
          vec3 sec = uPetalSecondary;

          // Inner throat warmth -> mid petal body -> translucent sunlit tip
          vec3 basePetal = mix(pri, sec, smoothstep(0.15, 0.92, radial));
          if (vPart > 1.5) {
            // Inner petals slightly brighter & more delicate
            basePetal = mix(basePetal, sec, 0.28);
          }

          // Delicate longitudinal botanical petal veins
          float veins = sin(vUv.x * 22.0) * 0.5 + 0.5;
          basePetal -= pri * (0.045 * veins * (1.0 - radial * 0.5));

          // Soft ambient occlusion deep inside the flower cup + warm subsurface rim glow
          float cupAO = mix(0.76, 1.04, smoothstep(0.0, 0.55, radial));
          float sss = pow(clamp(radial * 0.7 + edgeDist * 0.35, 0.0, 1.0), 1.6) * 0.14;
          float diffuse = mix(0.84, 1.1, ndl);

          col = basePetal * cupAO * diffuse + vec3(1.0, 0.98, 0.94) * sss;
        }

        col = mix(col, uLakeMist, vFog);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.InstancedMesh(instGeo, mat, flowerCount);
  mesh.frustumCulled = false;

  return {
    mesh,
    dispose: () => {
      instGeo.dispose();
      mat.dispose();
      mesh.dispose();
    },
  };
}
