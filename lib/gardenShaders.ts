import * as THREE from "three";
import { createRng, GARDEN_COLORS } from "@/lib/gardenTextures";

export interface GardenShaderUniforms {
  uTime: { value: number };
  uPointerWorld: { value: THREE.Vector3 };
  uPointerVel: { value: THREE.Vector2 };
  uGust: { value: number };
}

/**
 * MeshBasicMaterial enhanced with organic ambient wind + localized pointer breeze
 * while preserving Three.js InstancedMesh transforms, alphaTest, map, and Fog.
 */
export function createWindFoliageMaterial(
  map: THREE.CanvasTexture,
  shared: GardenShaderUniforms
): THREE.MeshBasicMaterial {
  const mat = new THREE.MeshBasicMaterial({
    map,
    alphaTest: 0.35,
    side: THREE.DoubleSide,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = shared.uTime;
    shader.uniforms.uPointerWorld = shared.uPointerWorld;
    shader.uniforms.uPointerVel = shared.uPointerVel;
    shader.uniforms.uGust = shared.uGust;

    shader.vertexShader = `
      uniform float uTime;
      uniform vec3 uPointerWorld;
      uniform vec2 uPointerVel;
      uniform float uGust;
      ${shader.vertexShader}
    `;

    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 instPos = vec3(instanceMatrix[3].x, instanceMatrix[3].y, instanceMatrix[3].z);
        float swaySeed = instPos.x * 0.65 + instPos.z * 0.42;
      #else
        vec3 instPos = vec3(0.0);
        float swaySeed = 0.0;
      #endif

      float hNorm = clamp(position.y / 1.5, 0.0, 1.0);
      float swayCurve = hNorm * hNorm;

      // Ambient botanical breeze
      transformed.x += sin(uTime * 1.15 + swaySeed) * 0.085 * swayCurve;
      transformed.z += cos(uTime * 0.85 + swaySeed * 1.35) * 0.035 * swayCurve;

      // Interactive localized pointer gust parting nearby foliage
      float dPtr = distance(instPos.xz, uPointerWorld.xz);
      float ptrMask = smoothstep(7.0, 0.8, dPtr) * uGust;
      float pushDir = sign(instPos.x - uPointerWorld.x + 0.001);
      transformed.x += (uPointerVel.x * 0.42 + pushDir * 0.16) * ptrMask * swayCurve;
      transformed.z += (uPointerVel.y * 0.18) * ptrMask * swayCurve;`
    );
  };

  mat.customProgramCacheKey = () => "garden-pointer-breeze-foliage-v2";
  return mat;
}

/**
 * Drifting botanical pollen & tiny paper petals reacting gently to pointer velocity.
 */
export function createPetalSystem(
  shared: GardenShaderUniforms,
  pixelRatio: number
): {
  points: THREE.Points;
  uniforms: { uPixelRatio: { value: number } };
  dispose: () => void;
} {
  const count = 190;
  const rand = createRng(409);
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const sizes = new Float32Array(count);
  const kinds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (rand() - 0.5) * 15;
    positions[i * 3 + 1] = 0.35 + rand() * 4.6;
    positions[i * 3 + 2] = 9 - rand() * 70;
    phases[i] = rand() * Math.PI * 2;
    const isPetal = i % 3 === 0;
    kinds[i] = isPetal ? 1.0 : 0.0;
    sizes[i] = isPetal ? 5.2 + rand() * 2.8 : 2.1 + rand() * 2.0;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute("aKind", new THREE.BufferAttribute(kinds, 1));

  const uPixelRatio = { value: pixelRatio };
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: shared.uTime,
      uPointerWorld: shared.uPointerWorld,
      uPointerVel: shared.uPointerVel,
      uGust: shared.uGust,
      uPixelRatio,
      uAccent: { value: new THREE.Color(GARDEN_COLORS.accent) },
      uPetal: { value: new THREE.Color(GARDEN_COLORS.surface) },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute float aPhase;
      attribute float aSize;
      attribute float aKind;
      uniform float uTime;
      uniform vec3 uPointerWorld;
      uniform vec2 uPointerVel;
      uniform float uGust;
      uniform float uPixelRatio;
      varying float vFade;
      varying float vKind;
      varying float vAngle;

      void main() {
        vec3 p = position;
        p.x += sin(uTime * 0.45 + aPhase) * 0.34;
        p.y += cos(uTime * 0.32 + aPhase * 1.4) * 0.22;

        // Swirl near pointer breeze
        float dPtr = distance(p.xz, uPointerWorld.xz);
        float swirl = smoothstep(8.0, 0.5, dPtr) * uGust;
        p.x += uPointerVel.x * 0.65 * swirl;
        p.y += (0.28 + abs(uPointerVel.x) * 0.2) * swirl;

        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        float dist = -mvPos.z;
        vFade = smoothstep(32.0, 11.0, dist) * smoothstep(1.0, 3.6, dist);
        vKind = aKind;
        vAngle = uTime * 0.8 + aPhase;

        gl_PointSize = aSize * uPixelRatio;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uAccent;
      uniform vec3 uPetal;
      varying float vFade;
      varying float vKind;
      varying float vAngle;

      void main() {
        vec2 c = gl_PointCoord - 0.5;
        if (vKind > 0.5) {
          // Delicate rotated paper petal oval with thin moss rim
          float s = sin(vAngle);
          float co = cos(vAngle);
          vec2 r = vec2(c.x * co - c.y * s, c.x * s + c.y * co);
          float d = length(vec2(r.x * 1.15, r.y * 2.1));
          if (d > 0.46) discard;
          vec3 col = d > 0.34 ? uAccent : uPetal;
          gl_FragColor = vec4(col, vFade * 0.78);
        } else {
          if (dot(c, c) > 0.25) discard;
          gl_FragColor = vec4(uAccent, vFade * 0.44);
        }
      }
    `,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;

  return {
    points,
    uniforms: { uPixelRatio },
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}
