"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  createAndoConcreteTexture,
  createReflectingWaterMaterial,
} from "@/lib/museumMaterials";

export interface ProjectedHotspot {
  visible: boolean;
  x: number;
  y: number;
  projectIndex: number;
}

export interface SpiralRotunda3DProps {
  /** 0 = Ground Atrium, 1..7 = 7 Ascending Spiral Floors, 8 = Top Oculus Profile Finale */
  stationIndex: number;
  /** Shared damped & plateau-shaped visual station timeline (0..8) */
  visualStationRef?: { readonly current: number };
  /** Total stations (9: 00 + 01..07 + 08) */
  totalStations?: number;
  /** Pause WebGL loop while a modal covers the viewport */
  modalOpen?: boolean;
  /** Called when the user clicks directly on a 3D exhibition frame */
  onOpenProject: (projectIdx: number) => void;
  /** Direct DOM ref callback updated every frame (zero React re-renders) for the 3D hotspot pin */
  onHotspotFrame?: (hs: ProjectedHotspot) => void;
}

interface RotundaMood {
  fog: string;
  sky: string;
  water: string;
  accent: string;
  sunTint: string;
}

/**
 * Airy Soft-Daylight Venetian Plaster Palettes — luminous warm parchment tones
 * with gentle atmospheric bounce, never heavy or muddy.
 */
const ROTUNDA_MOODS: RotundaMood[] = [
  // 00: Ground Rotunda Atrium — Soft Warm Plaster & Sage Water
  { fog: "#F5F0E6", sky: "#FFFBF2", water: "#D3DCD3", accent: "#2F4B39", sunTint: "#FFF1D6" },
  // 01: Hướng Tới VPhO
  { fog: "#F4EFE7", sky: "#FFFBF2", water: "#D6D4DC", accent: "#433863", sunTint: "#FFF0D4" },
  // 02: Shi Thái
  { fog: "#F6F0E3", sky: "#FFFAEC", water: "#E1D9C6", accent: "#8C6239", sunTint: "#FFEDC9" },
  // 03: Glambot VN
  { fog: "#F1EFF5", sky: "#FAF8FE", water: "#D2D5E0", accent: "#393E78", sunTint: "#FAF3E8" },
  // 04: ANSHA Maison
  { fog: "#F6EFE7", sky: "#FFFAF1", water: "#E1D8CE", accent: "#7A5248", sunTint: "#FFF0D6" },
  // 05: TeamColor Villa
  { fog: "#F0F4EE", sky: "#F9FCF7", water: "#CDDBD1", accent: "#2F4B39", sunTint: "#FBF5E4" },
  // 06: VinFast Huy Hiệu
  { fog: "#F0F3F7", sky: "#F9FBFE", water: "#CFDCE5", accent: "#244C66", sunTint: "#F7F5EC" },
  // 07: Mộc An Atelier
  { fog: "#F5F0E5", sky: "#FFFAEE", water: "#DDD7C9", accent: "#3B4A42", sunTint: "#FFEFCE" },
  // 08: Profile & Contact Top Oculus Sanctuary
  { fog: "#F6F1E8", sky: "#FFFBF2", water: "#D6DFD4", accent: "#2F4B39", sunTint: "#FFF1D6" },
];

// Counter-clockwise upward Guggenheim spiral constants
const R_OUTER = 14.4;
const R_INNER = 8.4;
const ROTUNDA_HEIGHT = 22.8;
const RAMP_TURNS = 1.68;
const RAMP_START_ANGLE = 0.35;
const RAMP_END_ANGLE = RAMP_START_ANGLE - RAMP_TURNS * Math.PI * 2;
const RAMP_MAX_Y = 19.2;
/** Ramp & handrail geometry terminate flush inside the top Sanctuary facade (doorTheta = -7.40 rad) */
const RAMP_VISIBLE_END_ANGLE = -7.40;
const RAMP_VISIBLE_U =
  (RAMP_START_ANGLE - RAMP_VISIBLE_END_ANGLE) / (RAMP_START_ANGLE - RAMP_END_ANGLE);

function rampYAtAngle(theta: number): number {
  const t = (RAMP_START_ANGLE - theta) / (RAMP_START_ANGLE - RAMP_END_ANGLE);
  return Math.max(0, t) * RAMP_MAX_Y;
}

function createSpiralRampGeometry(): THREE.BufferGeometry {
  const steps = Math.max(8, Math.round(160 * RAMP_VISIBLE_U));
  const profile: Array<[number, number]> = [
    [R_OUTER + 0.15, -0.52],
    [R_OUTER + 0.15, 0.0],
    [R_INNER + 0.32, 0.0],
    [R_INNER + 0.32, 1.08],
    [R_INNER - 0.12, 1.08],
    [R_INNER - 0.24, -0.52],
  ];
  const pn = profile.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= steps; i++) {
    const u = (i / steps) * RAMP_VISIBLE_U;
    const theta = RAMP_START_ANGLE + u * (RAMP_END_ANGLE - RAMP_START_ANGLE);
    const yBase = u * RAMP_MAX_Y;
    const ca = Math.cos(theta);
    const sa = Math.sin(theta);
    for (let j = 0; j < pn; j++) {
      const [r, dy] = profile[j];
      positions.push(ca * r, yBase + dy, sa * r);
      uvs.push(u * 28, j / pn);
    }
  }

  for (let i = 0; i < steps; i++) {
    const rowA = i * pn;
    const rowB = (i + 1) * pn;
    for (let j = 0; j < pn; j++) {
      const jNext = (j + 1) % pn;
      const a = rowA + j;
      const b = rowB + j;
      const c = rowB + jNext;
      const d = rowA + jNext;
      indices.push(a, b, d, b, c, d);
    }
  }

  // Closed end-cap polygons (slab quad + parapet quad) at both ramp ends -> zero open mesh holes.
  // Duplicated vertices keep the cap normals flat instead of smearing into the side faces.
  const capTris: Array<[number, number, number]> = [
    [0, 1, 2],
    [0, 2, 5],
    [2, 3, 4],
    [2, 4, 5],
  ];
  const addCap = (row: number, flip: boolean) => {
    const base = positions.length / 3;
    for (let j = 0; j < pn; j++) {
      const src = (row * pn + j) * 3;
      const x = positions[src];
      const y = positions[src + 1];
      const z = positions[src + 2];
      positions.push(x, y, z);
      uvs.push(profile[j][0] * 0.2, profile[j][1] * 0.2);
    }
    for (const [a, b, c] of capTris) {
      if (flip) indices.push(base + a, base + c, base + b);
      else indices.push(base + a, base + b, base + c);
    }
  };
  addCap(0, true);
  addCap(steps, false);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createSpiralHandrailGeometry(): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const steps = Math.max(8, Math.round(120 * RAMP_VISIBLE_U));
  for (let i = 0; i <= steps; i++) {
    const u = (i / steps) * RAMP_VISIBLE_U;
    const theta = RAMP_START_ANGLE + u * (RAMP_END_ANGLE - RAMP_START_ANGLE);
    const y = u * RAMP_MAX_Y + 1.12;
    const r = R_INNER + 0.1;
    pts.push(new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r));
  }
  return new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(pts),
    Math.max(8, Math.round(140 * RAMP_VISIBLE_U)),
    0.032,
    8,
    false
  );
}

/** Arched outline points: left jamb -> semicircular vault -> right jamb (open at the bottom) */
function archOutlinePoints(
  halfW: number,
  bottomY: number,
  springY: number,
  arcSegments = 24,
  jambSegments = 1
): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let s = 0; s <= jambSegments; s++) {
    pts.push([-halfW, bottomY + (springY - bottomY) * (s / jambSegments)]);
  }
  for (let s = 1; s < arcSegments; s++) {
    const ang = Math.PI - (s / arcSegments) * Math.PI;
    pts.push([Math.cos(ang) * halfW, springY + Math.sin(ang) * halfW]);
  }
  for (let s = jambSegments; s >= 0; s--) {
    pts.push([halfW, bottomY + (springY - bottomY) * (s / jambSegments)]);
  }
  return pts;
}

/** Closed arched THREE.Path / THREE.Shape (doorway & niche cutouts, cove panels) */
function createArchPath<T extends THREE.Path>(
  target: T,
  halfW: number,
  bottomY: number,
  springY: number
): T {
  target.moveTo(-halfW, bottomY);
  target.lineTo(-halfW, springY);
  target.absarc(0, springY, halfW, Math.PI, 0, true);
  target.lineTo(halfW, bottomY);
  target.closePath();
  return target;
}

/** Open arched recess shell (jambs + vault) extruded from zFront back along -Z by `depth` */
function createArchRecessGeometry(
  halfW: number,
  bottomY: number,
  springY: number,
  zFront: number,
  depth: number
): THREE.BufferGeometry {
  const outline = archOutlinePoints(halfW, bottomY, springY, 28);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let len = 0;
  for (let k = 0; k < outline.length; k++) {
    if (k > 0) {
      len += Math.hypot(outline[k][0] - outline[k - 1][0], outline[k][1] - outline[k - 1][1]);
    }
    const [x, y] = outline[k];
    positions.push(x, y, zFront, x, y, zFront - depth);
    uvs.push(len, 0, len, depth);
  }
  for (let k = 0; k < outline.length - 1; k++) {
    const a = k * 2;
    const b = k * 2 + 1;
    const c = (k + 1) * 2 + 1;
    const d = (k + 1) * 2;
    indices.push(a, b, d, b, c, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Smooth rounded rectangle THREE.Shape centered at (0,0) */
function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const cr = Math.min(r, hw, hh);
  const s = new THREE.Shape();
  s.moveTo(-hw + cr, -hh);
  s.lineTo(hw - cr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  s.lineTo(hw, hh - cr);
  s.quadraticCurveTo(hw, hh, hw - cr, hh);
  s.lineTo(-hw + cr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  s.lineTo(-hw, -hh + cr);
  s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  return s;
}

/** Rounded 16:9 screen plane with exact normalized [0..1] UVs so website screenshots never clip or stretch */
function createRoundedScreenGeometry(w: number, h: number, r: number): THREE.ShapeGeometry {
  const geo = new THREE.ShapeGeometry(createRoundedRectShape(w, h, r), 12);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = (pos.getX(i) + w * 0.5) / w;
    uvs[i * 2 + 1] = (pos.getY(i) + h * 0.5) / h;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  return geo;
}

interface ExhibitHandle {
  index: number;
  pivot: THREE.Group;
  hitMesh: THREE.Mesh;
  hotspotAnchor: THREE.Object3D;
  baseY: number;
  baseRotY: number;
}

interface KineticRingHandle {
  mesh: THREE.Mesh;
  baseY: number;
  phase: number;
  speed: number;
  tiltAmp: number;
}

export default function SpiralRotunda3D({
  stationIndex,
  visualStationRef,
  totalStations = 9,
  modalOpen = false,
  onOpenProject,
  onHotspotFrame,
}: SpiralRotunda3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const stationIdxRef = useRef(stationIndex);
  const visualRef = useRef(visualStationRef);
  const modalRef = useRef(modalOpen);
  const onOpenRef = useRef(onOpenProject);
  const onHotspotRef = useRef(onHotspotFrame);
  stationIdxRef.current = Math.max(0, Math.min(ROTUNDA_MOODS.length - 1, stationIndex));
  visualRef.current = visualStationRef;
  modalRef.current = modalOpen;
  onOpenRef.current = onOpenProject;
  onHotspotRef.current = onHotspotFrame;

  const [staticFallback, setStaticFallback] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(
      "(prefers-reduced-motion: reduce), (pointer: coarse), (max-width: 767px)"
    );
    const evaluate = () => setStaticFallback(mq.matches);
    evaluate();
    mq.addEventListener("change", evaluate);
    return () => mq.removeEventListener("change", evaluate);
  }, []);

  useEffect(() => {
    if (staticFallback) return;
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      setStaticFallback(true);
      return;
    }

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    host.appendChild(renderer.domElement);

    const disposables: Array<{ dispose: () => void }> = [];
    const scene = new THREE.Scene();

    const m0 = ROTUNDA_MOODS[stationIdxRef.current] ?? ROTUNDA_MOODS[0];
    scene.background = new THREE.Color(m0.sky);
    scene.fog = new THREE.Fog(new THREE.Color(m0.fog), 16, 52);

    const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.1, 110);

    // ------------------------------------------------------------------------
    // 1. SOFT PLASTER DAYLIGHT LIGHTING (Luminous Warm Bounce + Gentle Soft Shadows!)
    // ------------------------------------------------------------------------
    const hemiLight = new THREE.HemisphereLight("#FFFDF8", "#C8BCAE", 1.05);
    scene.add(hemiLight);

    // Gentle sunlit oculus daylight casting warm, soft architectural shadows without gloomy dark walls
    const oculusSun = new THREE.DirectionalLight(m0.sunTint, 1.72);
    oculusSun.position.set(14, 28, 10);
    oculusSun.castShadow = true;
    oculusSun.shadow.mapSize.set(1536, 1536);
    oculusSun.shadow.camera.near = 4;
    oculusSun.shadow.camera.far = 60;
    oculusSun.shadow.camera.left = -19;
    oculusSun.shadow.camera.right = 19;
    oculusSun.shadow.camera.top = 19;
    oculusSun.shadow.camera.bottom = -19;
    oculusSun.shadow.bias = -0.0005;
    scene.add(oculusSun);
    scene.add(oculusSun.target);

    // Warm airy bounce rising softly from the central mirror pool
    const poolBounce = new THREE.PointLight("#FBF0DD", 22, 32, 1.25);
    poolBounce.position.set(0, 3.6, 0);
    scene.add(poolBounce);

    // Soft museum gallery accent light illuminating active Exhibit
    const gallerySpot = new THREE.PointLight("#FFF6E6", 15, 16, 1.45);
    scene.add(gallerySpot);

    // ------------------------------------------------------------------------
    // 2. SOFT VENETIAN PLASTER, WARM TAUPE-BRONZE, MOSS & CHAMPAGNE BRASS
    // ------------------------------------------------------------------------
    const concreteTex = createAndoConcreteTexture();
    concreteTex.repeat.set(8, 3);
    const rampTex = createAndoConcreteTexture();
    rampTex.repeat.set(2.5, 1);
    disposables.push(concreteTex, rampTex);

    const rotundaWallMat = new THREE.MeshStandardMaterial({
      color: "#F4EEE5",
      map: concreteTex,
      roughness: 0.94,
      metalness: 0.01,
      side: THREE.BackSide,
    });
    const rampMat = new THREE.MeshStandardMaterial({
      color: "#F8F3EB",
      map: rampTex,
      roughness: 0.90,
      metalness: 0.01,
      side: THREE.DoubleSide,
    });
    const ribMat = new THREE.MeshStandardMaterial({
      color: "#EAE2D6",
      roughness: 0.92,
      metalness: 0.01,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      color: "#EDE6DA",
      roughness: 0.88,
      metalness: 0.02,
    });
    const darkBronzeMat = new THREE.MeshStandardMaterial({
      color: "#4B433B",
      roughness: 0.38,
      metalness: 0.48,
    });
    const mossMetalMat = new THREE.MeshStandardMaterial({
      color: "#3A5A46",
      roughness: 0.40,
      metalness: 0.32,
    });
    const warmBrassMat = new THREE.MeshStandardMaterial({
      color: "#C2A46D",
      roughness: 0.30,
      metalness: 0.58,
    });
    const frameTabletMat = new THREE.MeshStandardMaterial({
      color: "#FAF7F1",
      roughness: 0.72,
      metalness: 0.04,
    });
    const walnutDoorMat = new THREE.MeshStandardMaterial({
      color: "#7C5E47",
      roughness: 0.58,
      metalness: 0.08,
    });
    const walnutInsetMat = new THREE.MeshStandardMaterial({
      color: "#614734",
      roughness: 0.68,
      metalness: 0.06,
    });
    const entryStoneDoorMat = new THREE.MeshStandardMaterial({
      color: "#EDE6D8",
      map: rampTex,
      roughness: 0.78,
      metalness: 0.03,
    });
    const entryStoneInsetMat = new THREE.MeshStandardMaterial({
      color: "#DED5C5",
      roughness: 0.84,
      metalness: 0.02,
    });
    const sanctuaryGlowMat = new THREE.MeshBasicMaterial({
      color: "#FFF5DF",
      side: THREE.DoubleSide,
    });

    // Smooth monolithic Venetian plaster for both portals — low repeat on meter-based Extrude UVs
    // (zero mottled diamond tiling across the full-height Sanctuary facade & entrance wall)
    const portalPlasterTex = createAndoConcreteTexture();
    portalPlasterTex.wrapS = THREE.RepeatWrapping;
    portalPlasterTex.wrapT = THREE.RepeatWrapping;
    portalPlasterTex.repeat.set(0.18, 0.18);
    disposables.push(portalPlasterTex);
    const portalPlasterMat = new THREE.MeshStandardMaterial({
      color: "#F7F2E8",
      map: portalPlasterTex,
      roughness: 0.92,
      metalness: 0.01,
      side: THREE.DoubleSide,
    });
    const sanctuaryInteriorMat = new THREE.MeshStandardMaterial({
      color: "#F8F0E2",
      map: portalPlasterTex,
      roughness: 0.9,
      metalness: 0.01,
      side: THREE.DoubleSide,
    });
    const sanctuaryFloorMat = new THREE.MeshStandardMaterial({
      color: "#E8DCC8",
      roughness: 0.66,
      metalness: 0.03,
    });
    const nicheRecessMat = new THREE.MeshStandardMaterial({
      color: "#F4E8D3",
      emissive: "#FFE6BD",
      emissiveIntensity: 0.22,
      roughness: 0.86,
      metalness: 0.01,
      side: THREE.DoubleSide,
    });
    disposables.push(
      rotundaWallMat,
      rampMat,
      ribMat,
      floorMat,
      darkBronzeMat,
      mossMetalMat,
      warmBrassMat,
      frameTabletMat,
      walnutDoorMat,
      walnutInsetMat,
      entryStoneDoorMat,
      entryStoneInsetMat,
      sanctuaryGlowMat,
      portalPlasterMat,
      sanctuaryInteriorMat,
      sanctuaryFloorMat,
      nicheRecessMat
    );

    const uTime = { value: 0 };
    const uSkyColor = { value: new THREE.Color(m0.sky) };
    const uWaterTint = { value: new THREE.Color(m0.water) };
    const uFogUniform = { value: new THREE.Color(m0.fog) };

    // ------------------------------------------------------------------------
    // 3. GUGGENHEIM ROTUNDA SHELL, RIBS, SPIRAL RAMP & RADIAL OCULUS DOME
    // ------------------------------------------------------------------------
    const drumGeo = new THREE.CylinderGeometry(R_OUTER, R_OUTER, ROTUNDA_HEIGHT, 96, 1, true);
    const drumMesh = new THREE.Mesh(drumGeo, rotundaWallMat);
    drumMesh.position.y = ROTUNDA_HEIGHT * 0.5;
    drumMesh.receiveShadow = true;
    scene.add(drumMesh);
    disposables.push(drumGeo);

    // Slender rounded plaster half-columns hugging the curved drum (replaces harsh square pillars!)
    const ribGeo = new THREE.CylinderGeometry(0.18, 0.18, ROTUNDA_HEIGHT, 16);
    for (let r = 0; r < 12; r++) {
      const a = (r / 12) * Math.PI * 2;
      const rib = new THREE.Mesh(ribGeo, ribMat);
      rib.position.set(
        Math.cos(a) * (R_OUTER - 0.04),
        ROTUNDA_HEIGHT * 0.5,
        Math.sin(a) * (R_OUTER - 0.04)
      );
      rib.castShadow = true;
      rib.receiveShadow = true;
      scene.add(rib);
    }
    disposables.push(ribGeo);

    const rampGeo = createSpiralRampGeometry();
    const rampMesh = new THREE.Mesh(rampGeo, rampMat);
    rampMesh.castShadow = true;
    rampMesh.receiveShadow = true;
    scene.add(rampMesh);
    disposables.push(rampGeo);

    const railGeo = createSpiralHandrailGeometry();
    const railMesh = new THREE.Mesh(railGeo, darkBronzeMat);
    railMesh.castShadow = true;
    scene.add(railMesh);
    disposables.push(railGeo);

    // Floor + Circular Mirror Pool
    const floorGeo = new THREE.CircleGeometry(R_OUTER + 0.2, 72);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const poolRadius = 7.45;
    const poolCurbGeo = new THREE.TorusGeometry(poolRadius + 0.16, 0.16, 12, 72);
    poolCurbGeo.rotateX(Math.PI / 2);
    const poolCurb = new THREE.Mesh(poolCurbGeo, ribMat);
    poolCurb.position.y = 0.08;
    poolCurb.receiveShadow = true;
    scene.add(poolCurb);

    const waterGeo = new THREE.CircleGeometry(poolRadius, 64);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = createReflectingWaterMaterial(uTime, uSkyColor, uWaterTint, uFogUniform);
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.position.y = 0.06;
    scene.add(waterMesh);
    disposables.push(floorGeo, poolCurbGeo, waterGeo, waterMat);

    // Radial Skylight Oculus Roof
    const oculusGroup = new THREE.Group();
    oculusGroup.position.y = ROTUNDA_HEIGHT;
    scene.add(oculusGroup);

    const ceilingRingShape = new THREE.Shape();
    ceilingRingShape.absarc(0, 0, R_OUTER + 0.4, 0, Math.PI * 2, false);
    const oculusHole = new THREE.Path();
    oculusHole.absarc(0, 0, 10.6, 0, Math.PI * 2, true);
    ceilingRingShape.holes.push(oculusHole);
    const ceilingGeo = new THREE.ExtrudeGeometry(ceilingRingShape, {
      depth: 0.7,
      bevelEnabled: false,
      curveSegments: 64,
    });
    ceilingGeo.rotateX(Math.PI / 2);
    const ceilingMesh = new THREE.Mesh(ceilingGeo, ribMat);
    ceilingMesh.castShadow = true;
    ceilingMesh.receiveShadow = true;
    oculusGroup.add(ceilingMesh);

    const spokeGeo = new THREE.BoxGeometry(10.8, 0.44, 0.26);
    for (let s = 0; s < 12; s++) {
      const a = (s / 12) * Math.PI * 2;
      const spoke = new THREE.Mesh(spokeGeo, ribMat);
      spoke.position.set(Math.cos(a) * 5.3, -0.1, Math.sin(a) * 5.3);
      spoke.rotation.y = -a;
      spoke.castShadow = true;
      oculusGroup.add(spoke);
    }

    const ring1Geo = new THREE.TorusGeometry(6.8, 0.14, 10, 64);
    ring1Geo.rotateX(Math.PI / 2);
    const ring1 = new THREE.Mesh(ring1Geo, ribMat);
    ring1.castShadow = true;

    const ring2Geo = new THREE.TorusGeometry(3.2, 0.12, 10, 48);
    ring2Geo.rotateX(Math.PI / 2);
    const ring2 = new THREE.Mesh(ring2Geo, darkBronzeMat);
    ring2.castShadow = true;

    oculusGroup.add(ring1, ring2);
    disposables.push(ceilingGeo, spokeGeo, ring1Geo, ring2Geo);

    // ------------------------------------------------------------------------
    // 4. CENTERPIECE: 26 KINETIC BRONZE, MOSS & BRASS RINGS + SUNLIT DUST MOTES
    // ------------------------------------------------------------------------
    const sculptureGroup = new THREE.Group();
    scene.add(sculptureGroup);

    const wireGeo = new THREE.CylinderGeometry(0.016, 0.016, ROTUNDA_HEIGHT - 0.2, 8);
    const wireMesh = new THREE.Mesh(wireGeo, darkBronzeMat);
    wireMesh.position.y = ROTUNDA_HEIGHT * 0.5;
    sculptureGroup.add(wireMesh);
    disposables.push(wireGeo);

    const pedGeo = new THREE.CylinderGeometry(1.15, 1.35, 0.34, 48);
    const pedMesh = new THREE.Mesh(pedGeo, ribMat);
    pedMesh.position.y = 0.17;
    pedMesh.receiveShadow = true;
    sculptureGroup.add(pedMesh);
    disposables.push(pedGeo);

    const kineticRings: KineticRingHandle[] = [];
    const ringCount = 26;
    for (let i = 0; i < ringCount; i++) {
      const t = i / (ringCount - 1);
      const y = 1.65 + t * (ROTUNDA_HEIGHT - 3.6);
      const envelope = Math.sin(Math.pow(t, 0.92) * Math.PI);
      const radius = 1.15 + envelope * 2.55;
      const tube = i % 5 === 0 ? 0.048 : 0.032;

      const geo = new THREE.TorusGeometry(radius, tube, 14, 72);
      const mat =
        i % 4 === 0
          ? mossMetalMat
          : i % 5 === 2
            ? warmBrassMat
            : darkBronzeMat;
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = y;
      mesh.castShadow = true;
      sculptureGroup.add(mesh);
      disposables.push(geo);

      kineticRings.push({
        mesh,
        baseY: y,
        phase: t * Math.PI * 3.2,
        speed: 0.42 + (i % 3) * 0.08,
        tiltAmp: 0.28 + envelope * 0.26,
      });
    }

    // Floating warm golden atmospheric dust motes inside the sunlit atrium
    const moteCount = 190;
    const motePositions = new Float32Array(moteCount * 3);
    let mSeed = 8821;
    const mRand = () => {
      mSeed = (mSeed * 16807) % 2147483647;
      return mSeed / 2147483647;
    };
    for (let i = 0; i < moteCount; i++) {
      const ang = mRand() * Math.PI * 2;
      const rad = Math.sqrt(mRand()) * 11.2;
      motePositions[i * 3] = Math.cos(ang) * rad;
      motePositions[i * 3 + 1] = 1.2 + mRand() * (ROTUNDA_HEIGHT - 2.4);
      motePositions[i * 3 + 2] = Math.sin(ang) * rad;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: "#FFF1CE",
      size: 0.06,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);
    disposables.push(moteGeo, moteMat);

    // ------------------------------------------------------------------------
    // 5. 7 SOFT ROUNDED FLOATING 3D EXHIBITS ALONG THE SPIRAL (Zero Black TV Bezels or Square Fins!)
    // ------------------------------------------------------------------------
    const loader = new THREE.TextureLoader();
    const exhibits: ExhibitHandle[] = [];

    const frameW = 3.84;
    const frameH = 2.16;
    const screenGeo = createRoundedScreenGeometry(frameW, frameH, 0.11);
    const tabletGeo = new THREE.ExtrudeGeometry(
      createRoundedRectShape(frameW + 0.18, frameH + 0.18, 0.16),
      {
        depth: 0.055,
        bevelEnabled: true,
        bevelThickness: 0.022,
        bevelSize: 0.022,
        bevelSegments: 4,
        curveSegments: 12,
      }
    );
    tabletGeo.translate(0, 0, -0.07);
    tabletGeo.computeVertexNormals();
    disposables.push(screenGeo, tabletGeo);

    const exhibitThetaStart = -0.82;
    const exhibitThetaStep = -0.94;
    const exhibitPosList: Array<{ theta: number; y: number; pos: THREE.Vector3 }> = [];

    for (let i = 0; i < 7; i++) {
      const theta = exhibitThetaStart + i * exhibitThetaStep;
      const floorY = rampYAtAngle(theta);
      const baseY = floorY + 2.15;
      const rEx = R_OUTER - 1.15;
      const exX = Math.cos(theta) * rEx;
      const exZ = Math.sin(theta) * rEx;

      // Oriented toward the approaching counter-clockwise spiral camera
      const faceAngle = Math.atan2(-exX, -exZ) + 0.36;

      const pivot = new THREE.Group();
      pivot.position.set(exX, baseY, exZ);
      pivot.rotation.y = faceAngle;
      scene.add(pivot);

      // Sleek beveled warm-ivory floating tablet (replaces thick black rectangle & square flanking pillars!)
      const tablet = new THREE.Mesh(tabletGeo, frameTabletMat);
      tablet.castShadow = true;
      tablet.receiveShadow = true;
      pivot.add(tablet);

      const tex = loader.load(`/projects/0${i + 1}.webp`);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      disposables.push(tex);

      const screenMat = new THREE.MeshBasicMaterial({ map: tex });
      const hitMesh = new THREE.Mesh(screenGeo, screenMat);
      hitMesh.position.z = 0.015;
      hitMesh.userData = { projectIndex: i };
      pivot.add(hitMesh);
      disposables.push(screenMat);

      // Anchor point at lower-center-front of the 3D frame for the glowing Hotspot pin
      const hotspotAnchor = new THREE.Object3D();
      hotspotAnchor.position.set(0, -frameH * 0.38, 0.16);
      pivot.add(hotspotAnchor);

      exhibitPosList.push({ theta, y: baseY, pos: new THREE.Vector3(exX, baseY, exZ) });
      exhibits.push({
        index: i,
        pivot,
        hitMesh,
        hotspotAnchor,
        baseY,
        baseRotY: faceAngle,
      });
    }

    // ------------------------------------------------------------------------
    // 5B. TOP-FLOOR ARCHITECTURAL DOUBLE DOORS (Opens into the Private Profile & Booking Sanctuary!)
    //     Placed cleanly across the spiral walkway right past Project 07 (doorTheta = -7.40 rad).
    // ------------------------------------------------------------------------
    const doorTheta = exhibitThetaStart + 7 * exhibitThetaStep; // -7.40 rad
    const doorRadius = 11.2; // dead center between parapet (8.4m) and outer curved wall (14.4m)
    const doorFloorY = rampYAtAngle(doorTheta);
    const doorGroup = new THREE.Group();
    doorGroup.position.set(
      Math.cos(doorTheta) * doorRadius,
      doorFloorY,
      Math.sin(doorTheta) * doorRadius
    );
    // Local +Z faces directly back at the approaching camera; local -Z leads into the Sanctuary!
    doorGroup.rotation.y = -doorTheta;
    scene.add(doorGroup);

    const doorOpenW = 2.66;
    const doorOpenH = 3.12;

    // Full-height watertight Sanctuary facade: flush with the inner parapet outer face (r = 8.28m,
    // zero overhang) on the left, buried into the outer drum (r = 14.38m) on the right, from under
    // the slab (y = -0.55) all the way up to the rotunda ceiling.
    const facadeXLeft = R_INNER - 0.12 - doorRadius; // -2.92m
    const facadeXRight = R_OUTER - 0.02 - doorRadius; // +3.18m
    const facadeYBottom = -0.55;
    const facadeYTop = ROTUNDA_HEIGHT - doorFloorY + 0.15;
    const portalShape = new THREE.Shape();
    portalShape.moveTo(facadeXLeft, facadeYBottom);
    portalShape.lineTo(facadeXRight, facadeYBottom);
    portalShape.lineTo(facadeXRight, facadeYTop);
    portalShape.lineTo(facadeXLeft, facadeYTop);
    portalShape.closePath();

    const archR = doorOpenW * 0.5;
    const straightH = doorOpenH - archR;
    // Ground entrance reuses the original doorway opening (sill at y = 0)
    const archHole = createArchPath(new THREE.Path(), archR, 0, straightH);
    // Sanctuary doorway sill sits 3cm below the ramp end so it never z-fights the walkway
    portalShape.holes.push(createArchPath(new THREE.Path(), archR, -0.03, straightH));

    const portalWallGeo = new THREE.ExtrudeGeometry(portalShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.032,
      bevelSegments: 3,
      curveSegments: 36,
    });
    portalWallGeo.translate(0, 0, -0.12);
    portalWallGeo.computeVertexNormals();
    const portalWallMesh = new THREE.Mesh(portalWallGeo, portalPlasterMat);
    portalWallMesh.castShadow = true;
    portalWallMesh.receiveShadow = true;
    doorGroup.add(portalWallMesh);

    // Rounded plaster corner column sealing the facade's inner atrium edge (hides ramp/rail ends)
    const sanctuaryColumnH = facadeYTop - facadeYBottom;
    const sanctuaryColumnGeo = new THREE.CylinderGeometry(0.18, 0.18, sanctuaryColumnH, 20);
    const sanctuaryColumn = new THREE.Mesh(sanctuaryColumnGeo, portalPlasterMat);
    sanctuaryColumn.position.set(facadeXLeft + 0.06, facadeYBottom + sanctuaryColumnH * 0.5, 0);
    sanctuaryColumn.castShadow = true;
    sanctuaryColumn.receiveShadow = true;
    doorGroup.add(sanctuaryColumn);
    disposables.push(sanctuaryColumnGeo);

    // Curved full-height Sanctuary volume (world space): inner atrium flank wall hugging r = 8.28m,
    // back-closure radial wall, underside slab & roof cap -> solid from every 360° atrium angle.
    const sanctuarySweep = 0.55;
    const sanctuaryBackTheta = doorTheta - sanctuarySweep; // -7.95 rad
    const sanctuaryInnerR = R_INNER - 0.12; // 8.28m
    const volumeBottomY = doorFloorY + facadeYBottom;
    const volumeH = ROTUNDA_HEIGHT - volumeBottomY;

    // CylinderGeometry angle c maps to world (sin c, cos c) -> world theta = PI/2 - c
    const flankGeo = new THREE.CylinderGeometry(
      sanctuaryInnerR,
      sanctuaryInnerR,
      volumeH,
      24,
      1,
      true,
      Math.PI * 0.5 - doorTheta,
      sanctuarySweep
    );
    const flankWall = new THREE.Mesh(flankGeo, portalPlasterMat);
    flankWall.position.y = volumeBottomY + volumeH * 0.5;
    flankWall.castShadow = true;
    flankWall.receiveShadow = true;
    scene.add(flankWall);

    const backClosureW = R_OUTER - sanctuaryInnerR;
    const backClosureGeo = new THREE.PlaneGeometry(backClosureW, volumeH);
    const backClosure = new THREE.Mesh(backClosureGeo, portalPlasterMat);
    const backMidR = sanctuaryInnerR + backClosureW * 0.5;
    backClosure.position.set(
      Math.cos(sanctuaryBackTheta) * backMidR,
      volumeBottomY + volumeH * 0.5,
      Math.sin(sanctuaryBackTheta) * backMidR
    );
    backClosure.rotation.y = -sanctuaryBackTheta; // local +X -> radial outward
    backClosure.castShadow = true;
    backClosure.receiveShadow = true;
    scene.add(backClosure);

    // RingGeometry rotated +90° about X maps (r cos a, r sin a) -> world (x, z), so a = world theta
    const volumeCapGeo = new THREE.RingGeometry(
      sanctuaryInnerR,
      R_OUTER,
      24,
      1,
      sanctuaryBackTheta,
      sanctuarySweep
    );
    volumeCapGeo.rotateX(Math.PI / 2);
    const volumeUnderside = new THREE.Mesh(volumeCapGeo, portalPlasterMat);
    volumeUnderside.position.y = volumeBottomY;
    volumeUnderside.receiveShadow = true;
    scene.add(volumeUnderside);
    const volumeRoof = new THREE.Mesh(volumeCapGeo, portalPlasterMat);
    volumeRoof.position.y = ROTUNDA_HEIGHT - 0.01;
    volumeRoof.castShadow = true;
    scene.add(volumeRoof);
    disposables.push(flankGeo, backClosureGeo, volumeCapGeo);

    // Subtle champagne-brass arch trim halo framing the curved opening
    const archTrimCurvePts: THREE.Vector3[] = [];
    for (let a = 0; a <= 28; a++) {
      const ang = Math.PI - (a / 28) * Math.PI;
      archTrimCurvePts.push(
        new THREE.Vector3(Math.cos(ang) * (archR + 0.045), straightH + Math.sin(ang) * (archR + 0.045), 0.145)
      );
    }
    const archTrimGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(archTrimCurvePts),
      32,
      0.032,
      8,
      false
    );
    const archTrimMesh = new THREE.Mesh(archTrimGeo, warmBrassMat);
    doorGroup.add(archTrimMesh);

    // Two Arched Double-Door Leaves helper (reused for both Ground Entrance Portal & Top Sanctuary Doors)
    const buildDoorLeaf = (
      parentGroup: THREE.Group,
      side: -1 | 1,
      leafMat: THREE.Material,
      insetMat: THREE.Material,
      handleMat: THREE.Material
    ) => {
      const leafShape = new THREE.Shape();
      if (side === -1) {
        // Left leaf: hinge at x=0, extends to x = +archR - 0.02
        const w = archR - 0.02;
        leafShape.moveTo(0, 0);
        leafShape.lineTo(w, 0);
        leafShape.lineTo(w, doorOpenH - 0.02);
        // Quarter-circle top curve from (w, straightH + archR) back to (0, straightH)
        for (let s = 1; s <= 16; s++) {
          const ang = Math.PI * 0.5 + (s / 16) * (Math.PI * 0.5);
          leafShape.lineTo(archR + Math.cos(ang) * archR, straightH + Math.sin(ang) * archR);
        }
        leafShape.lineTo(0, 0);
      } else {
        // Right leaf: hinge at x=0, extends to x = -(archR - 0.02)
        const w = archR - 0.02;
        leafShape.moveTo(0, 0);
        leafShape.lineTo(-w, 0);
        leafShape.lineTo(-w, doorOpenH - 0.02);
        for (let s = 1; s <= 16; s++) {
          const ang = Math.PI * 0.5 - (s / 16) * (Math.PI * 0.5);
          leafShape.lineTo(-archR + Math.cos(ang) * archR, straightH + Math.sin(ang) * archR);
        }
        leafShape.lineTo(0, 0);
      }

      const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
        depth: 0.09,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.014,
        bevelSegments: 2,
        curveSegments: 16,
      });
      leafGeo.translate(0, 0, -0.045);
      leafGeo.computeVertexNormals();

      const pivot = new THREE.Group();
      pivot.position.set(side * archR, 0.01, -0.05);

      const leafMesh = new THREE.Mesh(leafGeo, leafMat);
      leafMesh.castShadow = true;
      leafMesh.receiveShadow = true;
      pivot.add(leafMesh);

      // Recessed architectural vertical panel groove + slender vertical pull handle
      const insetGeo = new THREE.BoxGeometry(archR * 0.58, straightH * 0.68, 0.105);
      const insetMesh = new THREE.Mesh(insetGeo, insetMat);
      insetMesh.position.set(-side * archR * 0.5, straightH * 0.52, 0);
      pivot.add(insetMesh);

      const handleGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.72, 12);
      const handleMesh = new THREE.Mesh(handleGeo, handleMat);
      handleMesh.position.set(-side * (archR - 0.17), 1.38, 0.085);
      pivot.add(handleMesh);

      disposables.push(leafGeo, insetGeo, handleGeo);
      parentGroup.add(pivot);
      return pivot;
    };

    const leftDoorPivot = buildDoorLeaf(doorGroup, -1, walnutDoorMat, walnutInsetMat, warmBrassMat);
    const rightDoorPivot = buildDoorLeaf(doorGroup, 1, walnutDoorMat, walnutInsetMat, warmBrassMat);

    // ------------------------------------------------------------------------
    // 5B-2. ENCLOSED SANCTUARY INTERIOR + LUMINOUS RECESSED ARCHED NICHE (hốc vòm hắt sáng ấm)
    //       doorGroup local: x ∈ [-2.55, 2.55], z ∈ [-0.12, -3.85], y ∈ [0, 4.3]
    //       (every corner stays within r ∈ [8.65m .. 14.28m], fully inside the curved volume)
    // ------------------------------------------------------------------------
    const roomHalfW = 2.55;
    const roomH = 4.3;
    const roomZFront = -0.12;
    const roomZBack = -3.85;
    const roomDepth = roomZFront - roomZBack; // 3.73m
    const roomZMid = (roomZFront + roomZBack) * 0.5;

    // Travertine floor slab running through the threshold (solid front lip, no z-fighting)
    const roomFloorGeo = new THREE.BoxGeometry(roomHalfW * 2, 0.04, 0.14 - roomZBack);
    const roomFloor = new THREE.Mesh(roomFloorGeo, sanctuaryFloorMat);
    roomFloor.position.set(0, -0.015, (0.14 + roomZBack) * 0.5);
    doorGroup.add(roomFloor);

    const roomCeilingGeo = new THREE.PlaneGeometry(roomHalfW * 2, roomDepth);
    roomCeilingGeo.rotateX(Math.PI / 2);
    const roomCeiling = new THREE.Mesh(roomCeilingGeo, sanctuaryInteriorMat);
    roomCeiling.position.set(0, roomH, roomZMid);
    doorGroup.add(roomCeiling);

    const roomSideGeo = new THREE.PlaneGeometry(roomDepth, roomH);
    roomSideGeo.rotateY(Math.PI / 2);
    for (const sx of [-1, 1]) {
      const roomSide = new THREE.Mesh(roomSideGeo, sanctuaryInteriorMat);
      roomSide.position.set(sx * roomHalfW, roomH * 0.5, roomZMid);
      doorGroup.add(roomSide);
    }

    // Interior back feature wall (z = -3.75) with a central arched niche cutout above a low plinth
    const nicheHalfW = 0.83; // 1.66m wide
    const nicheBaseY = 0.32;
    const nicheSpringY = nicheBaseY + 2.48 - nicheHalfW; // 2.48m tall arch
    const backWallZFront = -3.71;
    const backWallZBack = -3.79;
    const backWallShape = new THREE.Shape();
    backWallShape.moveTo(-roomHalfW, 0);
    backWallShape.lineTo(roomHalfW, 0);
    backWallShape.lineTo(roomHalfW, roomH);
    backWallShape.lineTo(-roomHalfW, roomH);
    backWallShape.closePath();
    // Cutout sill dips 2cm under the plinth top so the plinth reads as the niche shelf
    backWallShape.holes.push(
      createArchPath(new THREE.Path(), nicheHalfW, nicheBaseY - 0.02, nicheSpringY)
    );
    const backWallGeo = new THREE.ExtrudeGeometry(backWallShape, {
      depth: backWallZFront - backWallZBack,
      bevelEnabled: false,
      curveSegments: 32,
    });
    backWallGeo.translate(0, 0, backWallZBack);
    const backWall = new THREE.Mesh(backWallGeo, sanctuaryInteriorMat);
    doorGroup.add(backWall);

    // Low travertine plinth ledge; its top doubles as the alcove shelf (z -4.11 .. -3.30)
    const plinthZBack = -4.11;
    const plinthZFront = -3.3;
    const plinthGeo = new THREE.BoxGeometry(2.2, nicheBaseY, plinthZFront - plinthZBack);
    const plinth = new THREE.Mesh(plinthGeo, sanctuaryFloorMat);
    plinth.position.set(0, nicheBaseY * 0.5, (plinthZFront + plinthZBack) * 0.5);
    doorGroup.add(plinth);

    // Recessed plaster alcove shell (jambs + vault) from the wall's back face to z = -4.11
    const nicheRecessGeo = createArchRecessGeometry(
      nicheHalfW,
      nicheBaseY - 0.02,
      nicheSpringY,
      backWallZBack,
      backWallZBack - plinthZBack
    );
    const nicheRecess = new THREE.Mesh(nicheRecessGeo, nicheRecessMat);
    doorGroup.add(nicheRecess);

    // Soft warm backlit cove panel closing the alcove (1.72m x 2.54m, concentric arch)
    const coveHalfW = 0.86;
    const coveBaseY = 0.29;
    const coveGeo = new THREE.ShapeGeometry(
      createArchPath(new THREE.Shape(), coveHalfW, coveBaseY, coveBaseY + 2.54 - coveHalfW),
      32
    );
    const covePanel = new THREE.Mesh(coveGeo, sanctuaryGlowMat);
    covePanel.position.z = -4.1;
    doorGroup.add(covePanel);

    // Slender champagne-brass halo tracing the niche opening
    const nicheHaloPts = archOutlinePoints(nicheHalfW + 0.035, nicheBaseY, nicheSpringY, 28, 6).map(
      ([x, y]) => new THREE.Vector3(x, y, backWallZFront)
    );
    const nicheHaloGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(nicheHaloPts, false, "centripetal"),
      96,
      0.024,
      8,
      false
    );
    const nicheHalo = new THREE.Mesh(nicheHaloGeo, warmBrassMat);
    doorGroup.add(nicheHalo);

    disposables.push(
      roomFloorGeo,
      roomCeilingGeo,
      roomSideGeo,
      backWallGeo,
      plinthGeo,
      nicheRecessGeo,
      coveGeo,
      nicheHaloGeo
    );

    // Warm interior light washing the niche, plinth & floor as the walnut doors swing open
    const sanctuaryLight = new THREE.PointLight("#FFF3DA", 0, 9, 1.4);
    sanctuaryLight.position.set(0, 2.6, -2.2);
    doorGroup.add(sanctuaryLight);

    // Gentle warm daylight fill on the front face of the walnut doors so panels & brass handles gleam
    const doorFrontFill = new THREE.PointLight("#FFF2DC", 10, 11, 1.4);
    doorFrontFill.position.set(0, 2.2, 2.6);
    doorGroup.add(doorFrontFill);
    disposables.push(portalWallGeo, archTrimGeo);

    // ------------------------------------------------------------------------
    // 5C. GROUND-FLOOR ENTRANCE PORTAL (Sculpted Ivory Stone & Moss-Bronze Arch Doors)
    //     Slightly ajar (10°) beside the left Split Hero -> swings wide open into the Spiral Museum!
    // ------------------------------------------------------------------------
    const entryTheta = 0.56;
    const entryRadius = 11.2;
    const entryDoorGroup = new THREE.Group();
    entryDoorGroup.position.set(
      Math.cos(entryTheta) * entryRadius,
      0,
      Math.sin(entryTheta) * entryRadius
    );
    entryDoorGroup.rotation.y = -entryTheta;
    scene.add(entryDoorGroup);

    // Asymmetric facade spanning cleanly from the reflecting pool curb (-3.6m) to outer drum (+3.4m)
    const entryPortalShape = new THREE.Shape();
    entryPortalShape.moveTo(-3.65, 0);
    entryPortalShape.lineTo(3.45, 0);
    entryPortalShape.lineTo(3.45, 5.2);
    entryPortalShape.lineTo(-3.65, 5.2);
    entryPortalShape.closePath();
    entryPortalShape.holes.push(archHole);

    const entryWallGeo = new THREE.ExtrudeGeometry(entryPortalShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.032,
      bevelSegments: 3,
      curveSegments: 36,
    });
    entryWallGeo.translate(0, 0, -0.12);
    entryWallGeo.computeVertexNormals();
    const entryWallMesh = new THREE.Mesh(entryWallGeo, portalPlasterMat);
    entryWallMesh.castShadow = true;
    entryWallMesh.receiveShadow = true;
    entryDoorGroup.add(entryWallMesh);

    // Sculptural rounded pier terminating the left edge cleanly on the mirror-pool curb
    const entryPierGeo = new THREE.CylinderGeometry(0.24, 0.26, 5.25, 20);
    const entryPierMesh = new THREE.Mesh(entryPierGeo, ribMat);
    entryPierMesh.position.set(-3.68, 2.625, 0);
    entryPierMesh.castShadow = true;
    entryPierMesh.receiveShadow = true;
    entryDoorGroup.add(entryPierMesh);

    // Deep moss-bronze arch trim halo contrasting subtly with the champagne-brass top Sanctuary door
    const entryArchTrim = new THREE.Mesh(archTrimGeo, mossMetalMat);
    entryDoorGroup.add(entryArchTrim);

    const entryLeftPivot = buildDoorLeaf(
      entryDoorGroup,
      -1,
      entryStoneDoorMat,
      entryStoneInsetMat,
      mossMetalMat
    );
    const entryRightPivot = buildDoorLeaf(
      entryDoorGroup,
      1,
      entryStoneDoorMat,
      entryStoneInsetMat,
      mossMetalMat
    );
    // Start gently ajar (~10°) so warm gallery daylight invites the visitor inside
    entryLeftPivot.rotation.y = 0.18;
    entryRightPivot.rotation.y = -0.18;

    const entryInsideGlow = new THREE.PointLight("#FFF3D8", 18, 12, 1.3);
    entryInsideGlow.position.set(0, 2.25, -1.7);
    entryDoorGroup.add(entryInsideGlow);

    const entryFrontFill = new THREE.PointLight("#FFF8EC", 9, 11, 1.4);
    entryFrontFill.position.set(-0.4, 2.3, 2.9);
    entryDoorGroup.add(entryFrontFill);

    // Portico hood: 2m-deep plaster roof soffit + left pilaster return (z = -0.15 .. +1.85) give the
    // entrance solid architectural thickness from the upper floors while the Hero camera at
    // local (-1.22, 1.84, +5.35) keeps a 100% unobstructed view of the doorway.
    const porticoZFront = 1.85;
    const porticoZBack = -0.15;
    const porticoDepth = porticoZFront - porticoZBack;
    const porticoZMid = (porticoZFront + porticoZBack) * 0.5;
    const porticoRoofGeo = new THREE.BoxGeometry(3.45 + 3.7, 0.28, porticoDepth);
    const porticoRoof = new THREE.Mesh(porticoRoofGeo, portalPlasterMat);
    porticoRoof.position.set((3.45 - 3.7) * 0.5, 5.2 + 0.12, porticoZMid);
    porticoRoof.castShadow = true;
    porticoRoof.receiveShadow = true;
    entryDoorGroup.add(porticoRoof);

    const porticoReturnGeo = new THREE.BoxGeometry(0.24, 5.2, porticoDepth);
    const porticoReturn = new THREE.Mesh(porticoReturnGeo, portalPlasterMat);
    porticoReturn.position.set(-3.68, 2.6, porticoZMid);
    porticoReturn.castShadow = true;
    porticoReturn.receiveShadow = true;
    entryDoorGroup.add(porticoReturn);
    disposables.push(entryWallGeo, entryPierGeo, porticoRoofGeo, porticoReturnGeo);

    // ------------------------------------------------------------------------
    // 6. CALM CONSTANT-ORBIT HELIX CAMERA (Fixed r = 9.0m, Fixed FOV = 44°, Zero Zig-Zag!)
    //    Station 0 -> Atrium opening view looking gently up at Kinetic Rings
    //    Stations 1..7 -> One monotonic constant-speed circular climb framing each Exhibit cleanly
    // ------------------------------------------------------------------------
    const CAM_RADIUS = 9.0;
    const LOOK_AHEAD_RAD = 0.60;
    const CAM_THETA_START = exhibitThetaStart + LOOK_AHEAD_RAD - exhibitThetaStep; // +0.72 rad at Station 0

    const evalCalmCamera = (stationFloat: number, outPos: THREE.Vector3, outLook: THREE.Vector3) => {
      // Base counter-clockwise spiral helix across Projects 1..7 (stationFloat ∈ [1 .. 7])
      const helixF = Math.max(1.0, Math.min(7.0, stationFloat));
      const camTheta = CAM_THETA_START + helixF * exhibitThetaStep;
      const camY = Math.max(2.05, rampYAtAngle(camTheta) + 2.15);
      let px = Math.cos(camTheta) * CAM_RADIUS;
      let py = camY;
      let pz = Math.sin(camTheta) * CAM_RADIUS;

      const lookTheta = camTheta - LOOK_AHEAD_RAD;
      const lookY = Math.max(2.15, rampYAtAngle(lookTheta) + 2.08);
      let lx = Math.cos(lookTheta) * 10.6;
      let ly = lookY;
      let lz = Math.sin(lookTheta) * 10.6;

      // OPENING WALK-IN (stationFloat ∈ [0 .. 1]):
      // Frame the arched ivory-stone Entrance Doors on the right half beside the Split Hero,
      // then center, swing open, step inside the sunlit rotunda and sweep smoothly to Project 1.
      if (stationFloat < 1.0) {
        const entryFwdX = Math.sin(entryTheta);
        const entryFwdZ = -Math.cos(entryTheta);
        const entryRightX = Math.cos(entryTheta);
        const entryRightZ = Math.sin(entryTheta);
        const entryCX = Math.cos(entryTheta) * entryRadius;
        const entryCZ = Math.sin(entryTheta) * entryRadius;

        const uCenterRaw = Math.min(1, Math.max(0, stationFloat / 0.36));
        const uCenter = uCenterRaw * uCenterRaw * (3 - 2 * uCenterRaw);
        const uWalkRaw = Math.min(1, Math.max(0, stationFloat / 0.68));
        const uWalk = uWalkRaw * uWalkRaw * (3 - 2 * uWalkRaw);

        // At sf=0: shift left (-1.22m) so the entrance arch frames cleanly on the right beside the Hero
        const sideOffset = -1.22 * (1 - uCenter);
        const lookSideOffset = -1.08 * (1 - uCenter);
        const distFromEntry = 5.35 * (1 - uWalk) - 2.35 * uWalk;

        const epx = entryCX - entryFwdX * distFromEntry + entryRightX * sideOffset;
        const epy = 1.84 + 0.24 * uWalk;
        const epz = entryCZ - entryFwdZ * distFromEntry + entryRightZ * sideOffset;

        const elx = entryCX + entryFwdX * 3.8 + entryRightX * lookSideOffset;
        const ely = 1.82 + 0.55 * uWalk;
        const elz = entryCZ + entryFwdZ * 3.8 + entryRightZ * lookSideOffset;

        // Smooth blend from inside the open entrance portal onto Project 1's helix position
        const uHelixRaw = Math.min(1, Math.max(0, (stationFloat - 0.52) / 0.48));
        const uHelix = uHelixRaw * uHelixRaw * (3 - 2 * uHelixRaw);

        px = epx + (px - epx) * uHelix;
        py = epy + (py - epy) * uHelix;
        pz = epz + (pz - epz) * uHelix;
        lx = elx + (lx - elx) * uHelix;
        ly = ely + (ly - ely) * uHelix;
        lz = elz + (lz - elz) * uHelix;
      }

      if (stationFloat > 7.0) {
        const u = Math.min(1, stationFloat - 7.0); // 0 at Project 07 -> 1 inside Open Sanctuary
        const ease = u * u * (3 - 2 * u);

        // Approach straight toward the arched double doors, then glide smoothly across the threshold!
        // Forward tangent vector along the ramp into the Sanctuary: (sin(doorTheta), 0, -cos(doorTheta))
        const fwdX = Math.sin(doorTheta);
        const fwdZ = -Math.cos(doorTheta);
        const doorCenterX = Math.cos(doorTheta) * doorRadius;
        const doorCenterZ = Math.sin(doorTheta) * doorRadius;

        // Move from 6.8m in front of the golden arch -> 0.35m past the threshold into warm sanctuary light
        const distFromDoor = 6.8 * (1 - ease) - 0.35 * ease;
        const targetX = doorCenterX - fwdX * distFromDoor;
        const targetY = doorFloorY + 1.88;
        const targetZ = doorCenterZ - fwdZ * distFromDoor;

        // Smooth blend out of Project 07's position into the centered doorway walkthrough
        const alignBlend = Math.min(1, u / 0.38);
        const ab = alignBlend * alignBlend * (3 - 2 * alignBlend);
        px = px + (targetX - px) * ab;
        py = py + (targetY - py) * ab;
        pz = pz + (targetZ - pz) * ab;

        // Look serenely straight through the opening walnut doors into the sunlit sanctuary
        const lookTargetX = doorCenterX + fwdX * 3.4;
        const lookTargetY = doorFloorY + 1.82;
        const lookTargetZ = doorCenterZ + fwdZ * 3.4;
        lx = lx + (lookTargetX - lx) * ab;
        ly = ly + (lookTargetY - ly) * ab;
        lz = lz + (lookTargetZ - lz) * ab;
      }

      outPos.set(px, py, pz);
      outLook.set(lx, ly, lz);
    };

    // ------------------------------------------------------------------------
    // 7. RAYCASTING, 3D HOTSPOT SCREEN PROJECTION & RENDER LOOP
    // ------------------------------------------------------------------------
    const raycaster = new THREE.Raycaster();
    const ndcPointer = new THREE.Vector2(-99, -99);
    const pointerSmooth = new THREE.Vector2(0, 0);
    const pointerTarget = new THREE.Vector2(0, 0);
    const hitMeshes = exhibits.map((e) => e.hitMesh);
    let hoveredIdx = -1;

    const onPointerMove = (e: PointerEvent) => {
      const overUi =
        e.target instanceof Element &&
        Boolean(e.target.closest("a, button, [role='dialog'], [data-ui-control='true']"));
      pointerTarget.set(
        (e.clientX / window.innerWidth - 0.5) * 2,
        (0.5 - e.clientY / window.innerHeight) * 2
      );
      if (overUi || modalRef.current) {
        ndcPointer.set(-99, -99);
        if (hoveredIdx !== -1) {
          hoveredIdx = -1;
          document.body.style.cursor = "";
        }
        return;
      }
      ndcPointer.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
    };

    const onPointerLeave = () => {
      pointerTarget.set(0, 0);
      ndcPointer.set(-99, -99);
      hoveredIdx = -1;
      document.body.style.cursor = "";
    };

    const onClick = (e: MouseEvent) => {
      if (modalRef.current || hoveredIdx < 0) return;
      const overUi =
        e.target instanceof Element &&
        Boolean(e.target.closest("a, button, [role='dialog'], [data-ui-control='true']"));
      if (overUi) return;
      onOpenRef.current(hoveredIdx);
    };

    const resize = () => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();

    const targetFog = new THREE.Color(m0.fog);
    const targetSky = new THREE.Color(m0.sky);
    const targetWater = new THREE.Color(m0.water);
    const targetSun = new THREE.Color(m0.sunTint);

    const tmpCamPos = new THREE.Vector3();
    const tmpLookPos = new THREE.Vector3();
    const tmpRight = new THREE.Vector3();
    const tmpForward = new THREE.Vector3();
    const tmpSpot = new THREE.Vector3();
    const tmpProj = new THREE.Vector3();
    const tmpScale = new THREE.Vector3();
    const worldUp = new THREE.Vector3(0, 1, 0);

    let raf = 0;
    let paused = document.hidden;
    let last = performance.now();
    let elapsed = 0;
    let fpsFrames = 0;
    let fpsAccum = 0;
    const initStation = visualRef.current
      ? Math.max(0, Math.min(totalStations - 1, visualRef.current.current))
      : 0;
    let smoothScroll = initStation / Math.max(1, totalStations - 1);

    evalCalmCamera(initStation, camera.position, tmpLookPos);
    camera.lookAt(tmpLookPos);

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (paused || modalRef.current) {
        last = now;
        return;
      }

      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      elapsed += dt;
      uTime.value = elapsed;

      if (dpr > 1) {
        fpsFrames++;
        fpsAccum += dt;
        if (fpsAccum >= 1.2) {
          if (fpsFrames / fpsAccum < 45) {
            dpr = 1;
            renderer.setPixelRatio(1);
            resize();
          }
          fpsFrames = 0;
          fpsAccum = 0;
        }
      }

      // Single calm monotonic helical glide synced 1:1 to shared visualStationRef timeline
      const mk = 1 - Math.exp(-3.2 * dt);
      let stationFloat: number;
      if (visualRef.current) {
        stationFloat = Math.max(0, Math.min(totalStations - 1, visualRef.current.current));
        smoothScroll = stationFloat / Math.max(1, totalStations - 1);
      } else {
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        smoothScroll += (targetScroll - smoothScroll) * mk;
        stationFloat = smoothScroll * (totalStations - 1);
      }

      const liveStationIdx = Math.max(
        0,
        Math.min(ROTUNDA_MOODS.length - 1, Math.round(stationFloat))
      );
      const mood = ROTUNDA_MOODS[liveStationIdx] ?? ROTUNDA_MOODS[0];
      targetFog.set(mood.fog);
      targetSky.set(mood.sky);
      targetWater.set(mood.water);
      targetSun.set(mood.sunTint);

      const ck = 1 - Math.exp(-2.4 * dt);
      (scene.background as THREE.Color).lerp(targetSky, ck);
      (scene.fog as THREE.Fog).color.lerp(targetFog, ck);
      uFogUniform.value.lerp(targetFog, ck);
      uSkyColor.value.lerp(targetSky, ck);
      uWaterTint.value.lerp(targetWater, ck);
      oculusSun.color.lerp(targetSun, ck);

      pointerSmooth.lerp(pointerTarget, 1 - Math.exp(-2.8 * dt));
      evalCalmCamera(stationFloat, tmpCamPos, tmpLookPos);

      // Swing the ground-floor ivory-stone Entrance Doors open from 10° ajar -> 95° open (0.06 -> 0.54)
      const entryDoorRaw = Math.max(0, Math.min(1, (stationFloat - 0.06) / 0.48));
      const entryDoorEase = entryDoorRaw * entryDoorRaw * (3 - 2 * entryDoorRaw);
      const entryAngle = 0.18 + entryDoorEase * 1.48;
      entryLeftPivot.rotation.y = entryAngle;
      entryRightPivot.rotation.y = -entryAngle;
      entryInsideGlow.intensity = 16 + entryDoorEase * 12;

      // Swing the top-floor arched walnut double doors open smoothly as the visitor approaches (7.12 -> 7.74)
      const doorRaw = Math.max(0, Math.min(1, (stationFloat - 7.12) / 0.62));
      const doorEase = doorRaw * doorRaw * (3 - 2 * doorRaw);
      leftDoorPivot.rotation.y = doorEase * 1.65;
      rightDoorPivot.rotation.y = -doorEase * 1.65;
      sanctuaryLight.intensity = doorEase * 24;

      // Whisper-subtle pointer parallax (0.10m max) — never tilts horizon or causes dizziness
      tmpForward.subVectors(tmpLookPos, tmpCamPos).normalize();
      tmpRight.crossVectors(tmpForward, worldUp).normalize();

      camera.position
        .copy(tmpCamPos)
        .addScaledVector(tmpRight, pointerSmooth.x * 0.10);
      camera.position.y += pointerSmooth.y * 0.05;

      tmpLookPos.addScaledVector(tmpRight, pointerSmooth.x * 0.06);
      tmpLookPos.y += pointerSmooth.y * 0.035;
      camera.lookAt(tmpLookPos);

      // Rotate golden-hour skylight sun smoothly along the climb
      const sunAngle = 0.58 + smoothScroll * 1.4;
      oculusSun.position.set(Math.cos(sunAngle) * 16, 27, Math.sin(sunAngle) * 16);
      oculusSun.target.position.set(0, smoothScroll * 13, 0);
      oculusSun.target.updateMatrixWorld();

      // Aim warm museum spotlight at active exhibit
      const activeExIdx = Math.max(0, Math.min(6, liveStationIdx - 1));
      const activeEx = exhibitPosList[activeExIdx];
      if (activeEx) {
        tmpSpot.copy(activeEx.pos).multiplyScalar(0.76);
        tmpSpot.y = activeEx.y + 1.5;
        gallerySpot.position.lerp(tmpSpot, ck);
      }

      // Calm, hypnotic Kinetic Bronze, Moss & Brass Rings Helix (no jarring scroll speed spikes)
      for (let i = 0; i < kineticRings.length; i++) {
        const kr = kineticRings[i];
        const t = elapsed * kr.speed * 0.50 + kr.phase + smoothScroll * 1.2;
        kr.mesh.rotation.x = Math.PI * 0.5 + Math.sin(t) * kr.tiltAmp * 0.85;
        kr.mesh.rotation.y = Math.cos(t * 0.72) * kr.tiltAmp * 0.7;
        kr.mesh.rotation.z = elapsed * 0.09 * (i % 2 === 0 ? 1 : -1);
        kr.mesh.position.y = kr.baseY + Math.sin(t * 0.8) * 0.05;
      }

      // Drift golden sunlit motes lazily upward
      motes.rotation.y = elapsed * 0.015;
      motes.position.y = Math.sin(elapsed * 0.35) * 0.22;

      // Raycast hover detection on 3D exhibition frames
      if (ndcPointer.x > -2) {
        raycaster.setFromCamera(ndcPointer, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        const nearest = hits.find((h) => h.distance < 18);
        const nextHover = nearest ? (nearest.object.userData.projectIndex as number) : -1;
        if (nextHover !== hoveredIdx) {
          hoveredIdx = nextHover;
          document.body.style.cursor = hoveredIdx >= 0 ? "pointer" : "";
        }
      }

      for (let i = 0; i < exhibits.length; i++) {
        const ex = exhibits[i];
        const isHovered = hoveredIdx === i;
        const tY = ex.baseY + Math.sin(elapsed * 1.1 + i) * 0.03 + (isHovered ? 0.09 : 0);
        const tRotY = ex.baseRotY + (isHovered ? pointerSmooth.x * 0.12 : pointerSmooth.x * 0.03);
        const tRotX = isHovered ? -pointerSmooth.y * 0.05 : 0;
        const sc = isHovered ? 1.03 : 1.0;

        ex.pivot.position.y += (tY - ex.pivot.position.y) * mk;
        ex.pivot.rotation.y += (tRotY - ex.pivot.rotation.y) * mk;
        ex.pivot.rotation.x += (tRotX - ex.pivot.rotation.x) * mk;
        tmpScale.set(sc, sc, sc);
        ex.pivot.scale.lerp(tmpScale, mk);
      }

      renderer.render(scene, camera);

      // Project active Exhibit's 3D Hotspot Anchor into viewport CSS coordinates (zero React re-renders!)
      if (onHotspotRef.current) {
        if (
          liveStationIdx >= 1 &&
          liveStationIdx <= 7 &&
          Math.abs(stationFloat - liveStationIdx) < 0.44
        ) {
          const ex = exhibits[liveStationIdx - 1];
          ex.hotspotAnchor.getWorldPosition(tmpProj);
          const distToCam = tmpProj.distanceTo(camera.position);
          tmpProj.project(camera);
          const inFront = tmpProj.z > -1 && tmpProj.z < 1 && distToCam < 16;
          const x = (tmpProj.x * 0.5 + 0.5) * window.innerWidth;
          const y = (-tmpProj.y * 0.5 + 0.5) * window.innerHeight;
          const onScreen =
            inFront &&
            x > 64 &&
            x < window.innerWidth - 64 &&
            y > 64 &&
            y < window.innerHeight - 64;
          onHotspotRef.current({ visible: onScreen, x, y, projectIndex: liveStationIdx - 1 });
        } else {
          onHotspotRef.current({ visible: false, x: 0, y: 0, projectIndex: 0 });
        }
      }
    };

    const onVisibility = () => {
      paused = document.hidden;
      last = performance.now();
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", onVisibility);

    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      document.body.style.cursor = "";
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibility);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [staticFallback, totalStations]);

  const fallbackMood = ROTUNDA_MOODS[stationIndex] ?? ROTUNDA_MOODS[0];

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden"
      style={{ backgroundColor: fallbackMood.fog }}
    >
      {staticFallback ? (
        <div className="flex h-full w-full items-end justify-center px-6 pb-20">
          {stationIndex >= 1 && stationIndex <= 7 ? (
            <div className="glass-panel w-full max-w-[540px] rounded-[24px] p-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/projects/0${stationIndex}.webp`}
                alt=""
                className="aspect-video w-full rounded-[16px] object-cover"
              />
            </div>
          ) : (
            <div
              className="h-full w-full"
              style={{
                background:
                  "radial-gradient(circle at 60% 28%, #FFFBF2 0%, #F5F0E6 52%, #D3DCD3 100%)",
              }}
            />
          )}
        </div>
      ) : (
        <div ref={hostRef} className="absolute inset-0" />
      )}
    </div>
  );
}
