import * as THREE from "three";

/**
 * Generates warm golden-hour weathered travertine / architectural limestone texture (512x512):
 * layered warm sandstone-ochre mineral washes, fine tactile patina, formwork seams,
 * and subtle architectural tie-rod recesses — kills sterile CAD flatness.
 */
export function createAndoConcreteTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  // Rich warm travertine parchment base (warmer golden-sandstone undertone like Persepolis stone)
  ctx.fillStyle = "#E5DAC9";
  ctx.fillRect(0, 0, size, size);

  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  // Soft painterly mineral patina clouds (adds organic warmth & depth across curved walls)
  for (let i = 0; i < 42; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 48 + rand() * 110;
    const warm = rand() > 0.45;
    const g = ctx.createRadialGradient(x, y, 6, x, y, r);
    g.addColorStop(0, warm ? "rgba(210, 184, 148, 0.16)" : "rgba(155, 138, 118, 0.12)");
    g.addColorStop(1, "rgba(210, 184, 148, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine tactile limestone grain
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * 18;
    d[i] = Math.min(255, Math.max(0, d[i] + n));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + n * 0.96));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + n * 0.88));
  }
  ctx.putImageData(img, 0, 0);

  // Subtle architectural slab panel seams
  ctx.strokeStyle = "rgba(128, 112, 92, 0.22)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.5);
  ctx.lineTo(size, size * 0.5);
  ctx.moveTo(size * 0.5, 0);
  ctx.lineTo(size * 0.5, size);
  ctx.stroke();

  // Delicate architectural formwork recesses
  const xs = [0.125, 0.375, 0.625, 0.875];
  const ys = [0.16, 0.34, 0.66, 0.84];
  for (const fx of xs) {
    for (const fy of ys) {
      const x = fx * size;
      const y = fy * size;
      ctx.fillStyle = "rgba(116, 100, 82, 0.30)";
      ctx.beginPath();
      ctx.arc(x, y, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 248, 236, 0.42)";
      ctx.beginPath();
      ctx.arc(x + 1, y + 1, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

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
 * Golden-hour shallow museum reflecting mirror pool shader with concentric micro-ripples & warm skylight glow.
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
        float r1 = sin(distCenter * 3.6 - uTime * 1.05) * 0.5;
        float r2 = cos(vWorldPos.x * 2.0 + vWorldPos.z * 2.2 + uTime * 0.62) * 0.5;
        float ripple = (r1 + r2) * 0.5;

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, vec3(0.0, 1.0, 0.0)), 0.0), 2.2);

        vec3 base = mix(uWaterTint, uSkyColor, clamp(0.40 + fresnel * 0.56 + ripple * 0.08, 0.0, 1.0));
        // Warm golden oculus skylight reflection shimmering on the central water basin
        float oculusRefl = 1.0 - smoothstep(1.0, 6.4, distCenter);
        base = mix(base, uSkyColor + vec3(0.04, 0.025, 0.0), oculusRefl * 0.36);

        float dist = length(cameraPosition - vWorldPos);
        float fog = smoothstep(20.0, 62.0, dist);
        base = mix(base, uFogColor, fog);

        gl_FragColor = vec4(base, 0.92);
        #include <colorspace_fragment>
      }
    `,
  });
}
