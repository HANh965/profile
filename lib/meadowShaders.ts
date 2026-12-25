import * as THREE from "three";

export interface MeadowSharedUniforms {
  uTime: { value: number };
  uWalkTravel: { value: number };
  uTransitionGust: { value: number };
  uWindDir: { value: number };
  uPointerGround: { value: THREE.Vector2 };
  uPointerActive: { value: number };
  uSkyTop: { value: THREE.Color };
  uSkyHorizon: { value: THREE.Color };
  uLakeMist: { value: THREE.Color };
  uMountainFar: { value: THREE.Color };
  uMountainMid: { value: THREE.Color };
  uTreeCanopy: { value: THREE.Color };
  uTreeBlossom: { value: THREE.Color };
  uTreeScale: { value: number };
  uGrassBase: { value: THREE.Color };
  uGrassTip: { value: THREE.Color };
  uPathColor: { value: THREE.Color };
  uPetalPrimary: { value: THREE.Color };
  uPetalSecondary: { value: THREE.Color };
  uFlowerCore: { value: THREE.Color };
  uMountainSeed: { value: number };
  uShapeFrom: { value: number };
  uShapeTo: { value: number };
  uShapeMix: { value: number };
  uPixelRatio: { value: number };
}

export const GLSL_PATH_FN = /* glsl */ `
  float pathCenter(float z) {
    return sin(z * 0.17) * 0.62;
  }
`;

export function createSkyMaterial(u: MeadowSharedUniforms): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      uSkyTop: u.uSkyTop,
      uSkyHorizon: u.uSkyHorizon,
      uLakeMist: u.uLakeMist,
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSkyTop;
      uniform vec3 uSkyHorizon;
      uniform vec3 uLakeMist;
      varying vec2 vUv;

      void main() {
        float h = clamp(vUv.y, 0.0, 1.0);
        // Upper sky down to horizon
        float skyT = smoothstep(0.36, 0.96, h);
        vec3 col = mix(uSkyHorizon, uSkyTop, skyT);
        // Tranquil misty lake band near horizon (0.28..0.44)
        float lakeBand = smoothstep(0.24, 0.36, h) * (1.0 - smoothstep(0.38, 0.49, h));
        col = mix(col, uLakeMist, lakeBand * 0.85);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createMountainMaterial(
  u: MeadowSharedUniforms,
  layer: "far" | "mid"
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: layer === "far" ? u.uMountainFar : u.uMountainMid,
      uLakeMist: u.uLakeMist,
      uSkyHorizon: u.uSkyHorizon,
      uSeed: u.uMountainSeed,
      uLayerOffset: { value: layer === "far" ? 0.0 : 2.35 },
      uPeakAmp: { value: layer === "far" ? 1.0 : 0.52 },
    },
    vertexShader: /* glsl */ `
      uniform float uSeed;
      uniform float uLayerOffset;
      uniform float uPeakAmp;
      varying float vHeightNorm;
      varying float vRidgeMask;

      float ridgeProfile(float x, float s) {
        // Twin & triple alpine spires inspired by Katia Smet's horizon peaks
        float leftSpire = exp(-pow((x + 6.5 + sin(s) * 2.2) * 0.16, 2.0)) * 7.5;
        float rightSpire = exp(-pow((x - 10.5 - cos(s * 0.8) * 2.4) * 0.18, 2.0)) * 8.2;
        float centerSaddle = exp(-pow((x - 1.2 + sin(s * 1.3) * 1.8) * 0.13, 2.0)) * 6.4;
        float sharpCrags = abs(sin(x * 0.38 + s * 0.9)) * 1.65
                         + abs(sin(x * 0.82 - s * 1.2)) * 0.85;
        float rolling = (sin(x * 0.14 + s * 0.5) * 0.5 + 0.5) * 2.4;
        return (leftSpire + rightSpire + centerSaddle + sharpCrags * 0.75 + rolling) * uPeakAmp;
      }

      void main() {
        vec3 p = position;
        float h = ridgeProfile(p.x, uSeed + uLayerOffset);
        // position.y is 0 at base, 1 at top edge of ribbon
        vRidgeMask = p.y;
        p.y = p.y * (1.8 + h) - 0.4;
        vHeightNorm = clamp(p.y / 11.0, 0.0, 1.0);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform vec3 uLakeMist;
      uniform vec3 uSkyHorizon;
      varying float vHeightNorm;
      varying float vRidgeMask;

      void main() {
        vec3 base = mix(uLakeMist, uColor, smoothstep(0.02, 0.45, vRidgeMask));
        vec3 col = mix(base, mix(uColor, uSkyHorizon, 0.22), vHeightNorm);
        float alpha = smoothstep(0.0, 0.08, vRidgeMask) * 0.92;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

export function createGroundPathMaterial(
  u: MeadowSharedUniforms
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uGrassBase: u.uGrassBase,
      uGrassTip: u.uGrassTip,
      uPathColor: u.uPathColor,
      uLakeMist: u.uLakeMist,
      uWalkTravel: u.uWalkTravel,
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      ${GLSL_PATH_FN}

      void main() {
        vec3 p = position;
        float cx = pathCenter(p.z);
        float distFromPath = abs(p.x - cx);
        // Gentle meadow banking rising slightly on both sides of the center garden path
        float bank = smoothstep(1.1, 7.5, distFromPath) * 0.42;
        p.y += bank - smoothstep(0.0, -25.0, p.z) * 0.18;
        vWorldPos = p;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uGrassBase;
      uniform vec3 uGrassTip;
      uniform vec3 uPathColor;
      uniform vec3 uLakeMist;
      uniform float uWalkTravel;
      varying vec3 vWorldPos;
      ${GLSL_PATH_FN}

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      void main() {
        float cx = pathCenter(vWorldPos.z);
        float d = abs(vWorldPos.x - cx);

        // Subtle organic path edge variation moving with uWalkTravel
        float scrollZ = vWorldPos.z - uWalkTravel;
        float edgeWave = sin(scrollZ * 1.4) * 0.08 + cos(scrollZ * 2.9) * 0.04;
        float pathHalfW = 1.12 + edgeWave;

        float pathMask = 1.0 - smoothstep(pathHalfW - 0.28, pathHalfW + 0.22, d);

        // Subtle stepping-stone & pebble mottling along the path
        vec2 pebbleCell = floor(vec2((vWorldPos.x - cx) * 7.0, scrollZ * 5.5));
        float grain = hash21(pebbleCell);
        float steppingStone = smoothstep(0.55, 0.2, length(vec2((vWorldPos.x - cx) * 1.25, mod(scrollZ, 1.35) - 0.675)));

        vec3 stoneTint = mix(uPathColor, vec3(0.985, 0.98, 0.965), steppingStone * 0.55 + grain * 0.12);
        vec3 earthCol = mix(uGrassBase, uGrassTip, 0.24);
        vec3 col = mix(earthCol, stoneTint, pathMask);

        // Soft horizon mist blend
        float fogT = smoothstep(-7.0, -25.5, vWorldPos.z);
        col = mix(col, uLakeMist, fogT);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createGrassMaterial(u: MeadowSharedUniforms): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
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
      uLakeMist: u.uLakeMist,
    },
    vertexShader: /* glsl */ `
      attribute vec3 aOffset;   // x: offset from path center, y: blade scale, z: base Z
      attribute vec2 aVariation;// x: random yaw, y: color/phase seed
      uniform float uTime;
      uniform float uWalkTravel;
      uniform float uTransitionGust;
      uniform float uWindDir;
      uniform vec2 uPointerGround;
      uniform float uPointerActive;

      varying float vH;
      varying float vVar;
      varying float vFog;
      varying float vSheen;
      ${GLSL_PATH_FN}

      void main() {
        // Wrap Z endlessly in [-24.0 .. +5.2]
        float zSpan = 29.2;
        float wrappedZ = mod(aOffset.z + uWalkTravel + 24.0, zSpan) - 24.0;
        float cx = pathCenter(wrappedZ);
        float worldX = cx + aOffset.x;

        // Bank elevation matching ground mesh
        float distFromPath = abs(aOffset.x);
        float groundY = smoothstep(1.1, 7.5, distFromPath) * 0.42
                      - smoothstep(0.0, -25.0, wrappedZ) * 0.18;

        // Fade blade scale smoothly at far & near wrap boundaries so zero pop occurs
        float wrapFade = smoothstep(-24.0, -20.5, wrappedZ) * (1.0 - smoothstep(3.6, 5.1, wrappedZ));
        float pathEdgeScale = smoothstep(0.95, 1.85, distFromPath);
        float bladeH = aOffset.y * wrapFade * (0.42 + 0.58 * pathEdgeScale);

        vH = clamp(position.y, 0.0, 1.0);
        vVar = aVariation.y;

        // Rotate local blade around Y
        float c = cos(aVariation.x);
        float s = sin(aVariation.x);
        vec3 local = vec3(
          position.x * c - position.z * s,
          position.y * bladeH,
          position.x * s + position.z * c
        );

        // Rolling diagonal meadow wind waves (silky Katia Smet sweep)
        float bendCurve = vH * vH;
        float wave1 = sin(worldX * 0.42 + wrappedZ * 0.34 - uTime * 2.15 + aVariation.y * 3.1);
        float wave2 = cos(worldX * 0.18 - wrappedZ * 0.52 - uTime * 1.45) * 0.65;
        float breeze = 0.28 + (wave1 * 0.22 + wave2 * 0.16) + uTransitionGust * 0.65;

        local.x += (breeze * 0.72 * uWindDir + wave1 * 0.18) * bendCurve * bladeH;
        local.z += (wave2 * 0.24 - abs(breeze) * 0.14) * bendCurve * bladeH;
        // Slight height compression when strongly bent so blade length stays natural
        local.y -= min(0.38, abs(breeze) * 0.22) * bendCurve * bladeH;

        // Interactive pointer parting
        vec2 toBlade = vec2(worldX, wrappedZ) - uPointerGround;
        float pDist = length(toBlade);
        float pInfluence = smoothstep(2.6, 0.15, pDist) * uPointerActive;
        vec2 pDir = toBlade / max(pDist, 0.001);
        local.x += pDir.x * pInfluence * 0.68 * bendCurve;
        local.z += pDir.y * pInfluence * 0.68 * bendCurve;
        local.y -= pInfluence * 0.18 * bendCurve;

        vSheen = clamp(wave1 * 0.5 + 0.5 + uTransitionGust * 0.35, 0.0, 1.0);
        vFog = smoothstep(-7.5, -23.8, wrappedZ);

        vec3 finalPos = vec3(worldX + local.x, groundY + local.y, wrappedZ + local.z);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(finalPos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uGrassBase;
      uniform vec3 uGrassTip;
      uniform vec3 uLakeMist;
      varying float vH;
      varying float vVar;
      varying float vFog;
      varying float vSheen;

      void main() {
        vec3 tipTint = mix(uGrassTip, uGrassTip * 1.16 + vec3(0.05, 0.05, 0.02), vVar * 0.6);
        vec3 col = mix(uGrassBase, tipTint, pow(vH, 0.85));
        // Sunlit wind wave highlight across bent tips
        col += vec3(0.07, 0.08, 0.04) * vSheen * vH * vH;
        col = mix(col, uLakeMist, vFog);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * 7-species procedural SDF flower shader with smooth cross-species morphing!
 */
export function createBlossomMaterial(u: MeadowSharedUniforms): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: true,
    alphaTest: 0.25,
    uniforms: {
      uTime: u.uTime,
      uWalkTravel: u.uWalkTravel,
      uTransitionGust: u.uTransitionGust,
      uWindDir: u.uWindDir,
      uPointerGround: u.uPointerGround,
      uPointerActive: u.uPointerActive,
      uPetalPrimary: u.uPetalPrimary,
      uPetalSecondary: u.uPetalSecondary,
      uFlowerCore: u.uFlowerCore,
      uLakeMist: u.uLakeMist,
      uShapeFrom: u.uShapeFrom,
      uShapeTo: u.uShapeTo,
      uShapeMix: u.uShapeMix,
    },
    vertexShader: /* glsl */ `
      attribute vec3 aFlowerPos; // x: offset from path, y: stem height, z: base Z
      attribute vec3 aFlowerMeta;// x: size, y: phase/seed, z: tilt angle
      uniform float uTime;
      uniform float uWalkTravel;
      uniform float uTransitionGust;
      uniform float uWindDir;
      uniform vec2 uPointerGround;
      uniform float uPointerActive;

      varying vec2 vUv;
      varying float vFog;
      varying float vSeed;
      ${GLSL_PATH_FN}

      void main() {
        vUv = uv;
        vSeed = aFlowerMeta.y;

        float zSpan = 28.5;
        float wrappedZ = mod(aFlowerPos.z + uWalkTravel + 23.5, zSpan) - 23.5;
        float cx = pathCenter(wrappedZ);
        float worldX = cx + aFlowerPos.x;

        float distFromPath = abs(aFlowerPos.x);
        float groundY = smoothstep(1.1, 7.5, distFromPath) * 0.42
                      - smoothstep(0.0, -25.0, wrappedZ) * 0.18;

        float wrapFade = smoothstep(-23.5, -19.5, wrappedZ) * (1.0 - smoothstep(3.4, 4.9, wrappedZ));
        float stemH = aFlowerPos.y * wrapFade;

        // Match meadow wind sway at stem tip so blossoms ride naturally on the grass!
        float wave1 = sin(worldX * 0.42 + wrappedZ * 0.34 - uTime * 2.15 + aFlowerMeta.y * 3.1);
        float wave2 = cos(worldX * 0.18 - wrappedZ * 0.52 - uTime * 1.45) * 0.65;
        float breeze = 0.28 + (wave1 * 0.22 + wave2 * 0.16) + uTransitionGust * 0.65;

        float swayX = (breeze * 0.72 * uWindDir + wave1 * 0.18) * stemH;
        float swayZ = (wave2 * 0.24 - abs(breeze) * 0.14) * stemH;

        vec2 toFlower = vec2(worldX, wrappedZ) - uPointerGround;
        float pDist = length(toFlower);
        float pInf = smoothstep(2.6, 0.15, pDist) * uPointerActive;
        vec2 pDir = toFlower / max(pDist, 0.001);
        swayX += pDir.x * pInf * 0.65;
        swayZ += pDir.y * pInf * 0.65;

        // Tilted upward-facing blossom quad oriented gently toward camera
        float sz = aFlowerMeta.x * wrapFade;
        float spin = aFlowerMeta.y * 6.2831 + sin(uTime * 1.6 + aFlowerMeta.y * 5.0) * 0.12;
        float cs = cos(spin);
        float sn = sin(spin);
        vec2 q = vec2(position.x * cs - position.y * sn, position.x * sn + position.y * cs) * sz;

        vec3 worldCenter = vec3(worldX + swayX, groundY + stemH, wrappedZ + swayZ);
        // Tilt 42 degrees upward so camera sees full petal face across the meadow
        vec3 offset = vec3(q.x, q.y * 0.72, -q.y * 0.68);

        vFog = smoothstep(-7.5, -23.2, wrappedZ);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(worldCenter + offset, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uPetalPrimary;
      uniform vec3 uPetalSecondary;
      uniform vec3 uFlowerCore;
      uniform vec3 uLakeMist;
      uniform float uShapeFrom;
      uniform float uShapeTo;
      uniform float uShapeMix;
      varying vec2 vUv;
      varying float vFog;
      varying float vSeed;

      float evalFlowerRadius(float a, int kind) {
        if (kind == 0) {
          // 01 Sakura: 5 broad petals with delicate notched heart tip
          float c = abs(cos(a * 2.5));
          float notch = smoothstep(0.86, 1.0, c) * 0.09;
          return 0.22 + 0.25 * pow(c, 0.65) - notch;
        }
        if (kind == 1) {
          // 02 Camellia: lush rounded overlapping double-tier petals
          return 0.34 + 0.11 * cos(a * 7.0) + 0.04 * sin(a * 14.0);
        }
        if (kind == 2) {
          // 03 Siberian Iris: 3 large flared outer falls + 3 slender inner standards
          float outer = pow(max(0.0, cos(a * 3.0)), 1.4) * 0.28;
          float inner = pow(max(0.0, -cos(a * 3.0)), 2.2) * 0.19;
          return 0.18 + outer + inner;
        }
        if (kind == 3) {
          // 04 Chamomile Daisy: 12 crisp slender ray petals
          return 0.18 + 0.28 * pow(abs(cos(a * 6.0)), 1.5);
        }
        if (kind == 4) {
          // 05 Hydrangea: 4-petal rounded botanical floret
          return 0.22 + 0.23 * pow(abs(cos(a * 2.0)), 0.75);
        }
        if (kind == 5) {
          // 06 Star Magnolia: 8 elongated star tepals
          return 0.16 + 0.31 * pow(abs(cos(a * 4.0)), 1.8);
        }
        // 07 Forget-Me-Not (Myosotis): 5 rounded sky lobes
        return 0.25 + 0.20 * pow(abs(cos(a * 2.5)), 0.8);
      }

      void main() {
        vec2 p = vUv - 0.5;
        float r = length(p);
        float a = atan(p.y, p.x);

        int k0 = int(floor(uShapeFrom + 0.5));
        int k1 = int(floor(uShapeTo + 0.5));
        float rad = mix(evalFlowerRadius(a, k0), evalFlowerRadius(a, k1), uShapeMix);

        if (r > rad) discard;

        float petalGrad = clamp(r / max(rad, 0.001), 0.0, 1.0);
        vec3 petalCol = mix(
          uPetalSecondary,
          uPetalPrimary,
          smoothstep(0.18, 0.88, petalGrad) * (0.72 + 0.28 * vSeed)
        );

        // Crisp botanical flower core / stamen ring
        float coreMask = 1.0 - smoothstep(0.08, 0.15, r);
        vec3 col = mix(petalCol, uFlowerCore, coreMask);
        col = mix(col, uLakeMist, vFog);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * Foreground bokeh petals + mid-air swirling petals + cross-screen transition gust.
 */
export function createFloatingPetalsMaterial(
  u: MeadowSharedUniforms
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: u.uTime,
      uTransitionGust: u.uTransitionGust,
      uWindDir: u.uWindDir,
      uPetalPrimary: u.uPetalPrimary,
      uPetalSecondary: u.uPetalSecondary,
      uPixelRatio: u.uPixelRatio,
    },
    vertexShader: /* glsl */ `
      attribute vec3 aSeed; // x: phase, y: size, z: layer (0=mid-air, 1=close bokeh lens)
      uniform float uTime;
      uniform float uTransitionGust;
      uniform float uWindDir;
      uniform float uPixelRatio;

      varying float vPhase;
      varying float vLayer;
      varying float vAlpha;

      void main() {
        vPhase = aSeed.x;
        vLayer = aSeed.z;

        vec3 p = position;
        float speed = mix(0.65, 1.25, aSeed.z);
        float driftX = uTime * speed * 0.55 * uWindDir + uTransitionGust * 4.2 * uWindDir;
        p.x = mod(p.x + driftX + 14.0, 28.0) - 14.0;
        p.y += sin(uTime * 1.1 + aSeed.x * 6.28) * 0.42;
        p.z += cos(uTime * 0.8 + aSeed.x * 4.1) * 0.35;

        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        float dist = max(0.6, -mvPos.z);

        // Close foreground petals become large, dreamy bokeh shapes near screen edges
        float perspectiveSize = aSeed.y * (14.0 / dist);
        gl_PointSize = clamp(perspectiveSize, 4.0, 92.0) * uPixelRatio;

        vAlpha = mix(0.72, 0.56, aSeed.z) * smoothstep(28.0, 6.0, dist);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uPetalPrimary;
      uniform vec3 uPetalSecondary;
      uniform float uTime;
      varying float vPhase;
      varying float vLayer;
      varying float vAlpha;

      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float ang = uTime * (0.9 + vLayer * 0.5) + vPhase * 6.2831;
        float sn = sin(ang);
        float cs = cos(ang);
        vec2 r = vec2(c.x * cs - c.y * sn, c.x * sn + c.y * cs);

        // Organic tapered petal ellipse
        r.x *= 1.15;
        r.y *= 1.65 - r.x * 0.35;
        float d = length(r);
        if (d > 0.48) discard;

        // Foreground bokeh petals have a softer feathered edge like Katia Smet's lens petals
        float softness = mix(0.08, 0.22, vLayer);
        float edge = 1.0 - smoothstep(0.48 - softness, 0.48, d);
        vec3 col = mix(uPetalSecondary, uPetalPrimary, smoothstep(-0.25, 0.35, r.x));

        gl_FragColor = vec4(col, edge * vAlpha);
      }
    `,
  });
}
