import * as THREE from "three";

/**
 * Generates soft, sunlit Venetian lime-plaster texture (512x512):
 * airy warm limestone cloud washes and delicate mineral patina —
 * zero harsh concrete grid seams or rigid tie-rod holes.
 */
export function createAndoConcreteTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  // Luminous warm lime-plaster base
  ctx.fillStyle = "#F1EAE0";
  ctx.fillRect(0, 0, size, size);

  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  // Broad, silky limewash trowel clouds (soft organic warmth across curved walls)
  for (let i = 0; i < 64; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 64 + rand() * 130;
    const warm = rand() > 0.42;
    const g = ctx.createRadialGradient(x, y, 8, x, y, r);
    g.addColorStop(
      0,
      warm ? "rgba(255, 250, 240, 0.22)" : "rgba(216, 198, 174, 0.14)"
    );
    g.addColorStop(1, "rgba(241, 234, 224, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ultra-fine organic plaster grain (subtle tactile softness)
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * 10;
    d[i] = Math.min(255, Math.max(0, d[i] + n));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + n * 0.98));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + n * 0.94));
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.5);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Luminous shallow museum reflecting mirror pool shader with concentric micro-ripples & warm skylight glow.
 */
export function createReflectingWaterMaterial(
  uTime: { value: number },
  uSkyColor: { value: THREE.Color },
  uWaterTint: { value: THREE.Color },
  uFogColor: { value: THREE.Color }
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime,
      uSkyColor,
      uWaterTint,
      uFogColor,
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSkyColor;
      uniform vec3 uWaterTint;
      uniform vec3 uFogColor;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        float distCenter = length(vWorldPos.xz);
        float r1 = sin(distCenter * 3.4 - uTime * 0.95) * 0.5;
        float r2 = cos(vWorldPos.x * 1.9 + vWorldPos.z * 2.1 + uTime * 0.58) * 0.5;
        float ripple = (r1 + r2) * 0.5;

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, vec3(0.0, 1.0, 0.0)), 0.0), 2.1);

        vec3 base = mix(uWaterTint, uSkyColor, clamp(0.46 + fresnel * 0.52 + ripple * 0.07, 0.0, 1.0));
        float oculusRefl = 1.0 - smoothstep(1.0, 6.6, distCenter);
        base = mix(base, uSkyColor + vec3(0.035, 0.024, 0.0), oculusRefl * 0.38);

        float dist = length(cameraPosition - vWorldPos);
        float fog = smoothstep(20.0, 62.0, dist);
        base = mix(base, uFogColor, fog);

        gl_FragColor = vec4(base, 0.92);
        #include <colorspace_fragment>
      }
    `,
  });
}
