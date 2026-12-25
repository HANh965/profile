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
 * Warm Golden-Hour Architectural Daylight Palettes — rich sandstone warmth & velvety shadow depth
 * inspired by Persepolis Reimagined's golden sunlight while staying anchored to DESIGN.md light mode.
 */
const ROTUNDA_MOODS: RotundaMood[] = [
  // 00: Ground Rotunda Atrium — Golden Sandstone Morning & Deep Moss
  { fog: "#EFE7D9", sky: "#FCF6E8", water: "#C7CFC4", accent: "#2F4B39", sunTint: "#FFE7BE" },
  // 01: Hướng Tới VPhO
  { fog: "#EFE6DA", sky: "#FCF5E8", water: "#CBC7CE", accent: "#433863", sunTint: "#FFE5BA" },
  // 02: Shi Thái
  { fog: "#F1E7D5", sky: "#FDF5E2", water: "#D6CCB6", accent: "#8C6239", sunTint: "#FFE0AC" },
  // 03: Glambot VN
  { fog: "#EAE6EC", sky: "#F7F3FA", water: "#C4C6D2", accent: "#393E78", sunTint: "#F7ECDC" },
  // 04: ANSHA Maison
  { fog: "#F1E6D9", sky: "#FCF4E7", water: "#D7CCC0", accent: "#7A5248", sunTint: "#FFE4BE" },
  // 05: TeamColor Villa
  { fog: "#E9ECE4", sky: "#F5F7EE", water: "#BFCEC3", accent: "#2F4B39", sunTint: "#F8F0D8" },
  // 06: VinFast Huy Hiệu
  { fog: "#E9ECF0", sky: "#F4F7FA", water: "#C1CFD9", accent: "#244C66", sunTint: "#F3F0E4" },
  // 07: Mộc An Atelier (Top Golden Oculus)
  { fog: "#F0E7D7", sky: "#FDF5E4", water: "#D3CCBC", accent: "#3B4A42", sunTint: "#FFE3B3" },
  // 08: Profile & Contact Top Oculus Sanctuary
  { fog: "#F2ECE0", sky: "#FCF7EA", water: "#CCD4C8", accent: "#2F4B39", sunTint: "#FFE7BF" },
];

// Counter-clockwise upward Guggenheim spiral constants
const R_OUTER = 14.4;
const R_INNER = 8.4;
const ROTUNDA_HEIGHT = 22.8;
const RAMP_TURNS = 1.68;
const RAMP_START_ANGLE = 0.35;
const RAMP_END_ANGLE = RAMP_START_ANGLE - RAMP_TURNS * Math.PI * 2;
const RAMP_MAX_Y = 19.2;

function rampYAtAngle(theta: number): number {
  const t = (RAMP_START_ANGLE - theta) / (RAMP_START_ANGLE - RAMP_END_ANGLE);
  return Math.max(0, t) * RAMP_MAX_Y;
}

function createSpiralRampGeometry(): THREE.BufferGeometry {
  const steps = 160;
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
    const u = i / steps;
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

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createSpiralHandrailGeometry(): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const steps = 120;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const theta = RAMP_START_ANGLE + u * (RAMP_END_ANGLE - RAMP_START_ANGLE);
    const y = u * RAMP_MAX_Y + 1.12;
    const r = R_INNER + 0.1;
    pts.push(new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 140, 0.032, 8, false);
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
  totalStations = 9,
  modalOpen = false,
  onOpenProject,
  onHotspotFrame,
}: SpiralRotunda3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const stationIdxRef = useRef(stationIndex);
  const modalRef = useRef(modalOpen);
  const onOpenRef = useRef(onOpenProject);
  const onHotspotRef = useRef(onHotspotFrame);
  stationIdxRef.current = Math.max(0, Math.min(ROTUNDA_MOODS.length - 1, stationIndex));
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
    // 1. GOLDEN-HOUR CHIAROSCURO LIGHTING (Warm Low-Angle Sun + Deep Velvety Shadows!)
    // ------------------------------------------------------------------------
    const hemiLight = new THREE.HemisphereLight("#FFF7E8", "#8A7C6A", 0.62);
    scene.add(hemiLight);

    // Lower golden-hour sun angle creates long dramatic radial oculus shadows across the curved walls!
    const oculusSun = new THREE.DirectionalLight(m0.sunTint, 2.55);
    oculusSun.position.set(14, 27, 10);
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

    // Warm golden water bounce rising from the central mirror pool
    const poolBounce = new THREE.PointLight("#F5D8AE", 20, 28, 1.35);
    poolBounce.position.set(0, 3.0, 0);
    scene.add(poolBounce);

    // Travelling warm museum gallery accent light illuminating active Exhibit Alcove
    const gallerySpot = new THREE.PointLight("#FFECD0", 18, 14, 1.55);
    scene.add(gallerySpot);

    // ------------------------------------------------------------------------
    // 2. WARM WEATHERED TRAVERTINE, BRONZE, MOSS & BRASS MATERIALS
    // ------------------------------------------------------------------------
    const concreteTex = createAndoConcreteTexture();
    concreteTex.repeat.set(10, 4);
    const rampTex = createAndoConcreteTexture();
    rampTex.repeat.set(3, 1);
    disposables.push(concreteTex, rampTex);

    const rotundaWallMat = new THREE.MeshStandardMaterial({
      color: "#EDE2D2",
      map: concreteTex,
      roughness: 0.92,
      metalness: 0.02,
      side: THREE.BackSide,
    });
    const rampMat = new THREE.MeshStandardMaterial({
      color: "#F1E7D8",
      map: rampTex,
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    const ribMat = new THREE.MeshStandardMaterial({
      color: "#DFD3C0",
      roughness: 0.90,
      metalness: 0.02,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      color: "#E3D8C6",
      roughness: 0.86,
      metalness: 0.03,
    });
    const darkBronzeMat = new THREE.MeshStandardMaterial({
      color: "#26221D",
      roughness: 0.34,
      metalness: 0.62,
    });
    const mossMetalMat = new THREE.MeshStandardMaterial({
      color: "#2F4B39",
      roughness: 0.38,
      metalness: 0.38,
    });
    const warmBrassMat = new THREE.MeshStandardMaterial({
      color: "#B6945A",
      roughness: 0.28,
      metalness: 0.68,
    });
    const matBorderMat = new THREE.MeshStandardMaterial({
      color: "#FBF7F0",
      roughness: 0.88,
      metalness: 0.0,
    });
    disposables.push(
      rotundaWallMat,
      rampMat,
      ribMat,
      floorMat,
      darkBronzeMat,
      mossMetalMat,
      warmBrassMat,
      matBorderMat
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

    const ribGeo = new THREE.BoxGeometry(0.45, ROTUNDA_HEIGHT, 0.55);
    for (let r = 0; r < 12; r++) {
      const a = (r / 12) * Math.PI * 2;
      const rib = new THREE.Mesh(ribGeo, ribMat);
      rib.position.set(
        Math.cos(a) * (R_OUTER - 0.16),
        ROTUNDA_HEIGHT * 0.5,
        Math.sin(a) * (R_OUTER - 0.16)
      );
      rib.rotation.y = -a;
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
    // 5. 7 CURVED-WALL EXHIBITION ALCOVES ALONG THE COUNTER-CLOCKWISE SPIRAL
    // ------------------------------------------------------------------------
    const loader = new THREE.TextureLoader();
    const exhibits: ExhibitHandle[] = [];

    const frameW = 3.84;
    const frameH = 2.16;
    const screenGeo = new THREE.PlaneGeometry(frameW, frameH);
    const matBorderGeo = new THREE.BoxGeometry(frameW + 0.20, frameH + 0.20, 0.05);
    const backSlabGeo = new THREE.BoxGeometry(frameW + 0.32, frameH + 0.32, 0.11);
    const accentBarGeo = new THREE.BoxGeometry(frameW + 0.32, 0.045, 0.12);
    const alcoveFinGeo = new THREE.BoxGeometry(0.16, 3.35, 0.72);
    disposables.push(screenGeo, matBorderGeo, backSlabGeo, accentBarGeo, alcoveFinGeo);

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

      const backSlab = new THREE.Mesh(backSlabGeo, darkBronzeMat);
      backSlab.position.z = -0.08;
      backSlab.castShadow = true;
      backSlab.receiveShadow = true;
      pivot.add(backSlab);

      const matBorder = new THREE.Mesh(matBorderGeo, matBorderMat);
      matBorder.position.z = -0.02;
      pivot.add(matBorder);

      const tex = loader.load(`/projects/0${i + 1}.webp`);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      disposables.push(tex);

      const screenMat = new THREE.MeshBasicMaterial({ map: tex });
      const hitMesh = new THREE.Mesh(screenGeo, screenMat);
      hitMesh.position.z = 0.02;
      hitMesh.userData = { projectIndex: i };
      pivot.add(hitMesh);
      disposables.push(screenMat);

      const mood = ROTUNDA_MOODS[i + 1];
      const accentMat = new THREE.MeshStandardMaterial({
        color: mood.accent,
        roughness: 0.38,
        metalness: 0.25,
      });
      const accentBar = new THREE.Mesh(accentBarGeo, accentMat);
      accentBar.position.set(0, frameH * 0.5 + 0.18, -0.04);
      pivot.add(accentBar);
      disposables.push(accentMat);

      const finL = new THREE.Mesh(alcoveFinGeo, ribMat);
      finL.position.set(-(frameW * 0.5 + 0.52), -0.22, -0.24);
      finL.castShadow = true;
      finL.receiveShadow = true;
      const finR = new THREE.Mesh(alcoveFinGeo, ribMat);
      finR.position.set(frameW * 0.5 + 0.52, -0.22, -0.24);
      finR.castShadow = true;
      finR.receiveShadow = true;
      pivot.add(finL, finR);

      // Anchor point at lower-center-front of the 3D frame for the glowing Persepolis hotspot pin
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
    // 6. CALM CONSTANT-ORBIT HELIX CAMERA (Fixed r = 9.0m, Fixed FOV = 44°, Zero Zig-Zag!)
    //    Station 0 -> Atrium opening view looking gently up at Kinetic Rings
    //    Stations 1..7 -> One monotonic constant-speed circular climb framing each Exhibit cleanly
    // ------------------------------------------------------------------------
    const CAM_RADIUS = 9.0;
    const LOOK_AHEAD_RAD = 0.60;
    const CAM_THETA_START = exhibitThetaStart + LOOK_AHEAD_RAD - exhibitThetaStep; // +0.72 rad at Station 0

    const evalCalmCamera = (stationFloat: number, outPos: THREE.Vector3, outLook: THREE.Vector3) => {
      const camTheta = CAM_THETA_START + stationFloat * exhibitThetaStep;
      const camY = Math.max(2.05, rampYAtAngle(camTheta) + 2.15);
      outPos.set(Math.cos(camTheta) * CAM_RADIUS, camY, Math.sin(camTheta) * CAM_RADIUS);

      // Steady tangent-exhibit look along the exact same helix (zero whip-pan or radius bounce)
      const lookTheta = camTheta - LOOK_AHEAD_RAD;
      const lookY = Math.max(2.15, rampYAtAngle(lookTheta) + 2.08);
      const helixLookX = Math.cos(lookTheta) * 10.6;
      const helixLookZ = Math.sin(lookTheta) * 10.6;

      // Smoothly transition from Station 00's soaring atrium view (0, 5.4, 0) into the steady helix look,
      // and at Station 08 (Profile Finale) gently turn inward to look back across the sunlit Kinetic Rings!
      const tStart = Math.min(1, Math.max(0, stationFloat / 0.85));
      const startBlend = tStart * tStart * (3 - 2 * tStart);

      let lx = helixLookX * startBlend;
      let ly = 5.4 + (lookY - 5.4) * startBlend;
      let lz = helixLookZ * startBlend;

      if (stationFloat > 7.0) {
        const tEnd = Math.min(1, (stationFloat - 7.0) / 0.95);
        const endBlend = tEnd * tEnd * (3 - 2 * tEnd);
        // Calm panoramic overlook from top balcony gazing slightly down at the Kinetic Rings
        lx = lx + (0 - lx) * endBlend;
        ly = ly + (13.4 - ly) * endBlend;
        lz = lz + (0 - lz) * endBlend;
      }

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
    let smoothScroll = 0;

    evalCalmCamera(0, camera.position, tmpLookPos);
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

      const mood = ROTUNDA_MOODS[stationIdxRef.current] ?? ROTUNDA_MOODS[0];
      targetFog.set(mood.fog);
      targetSky.set(mood.sky);
      targetWater.set(mood.water);
      targetSun.set(mood.sunTint);

      const ck = 1 - Math.exp(-3.0 * dt);
      (scene.background as THREE.Color).lerp(targetSky, ck);
      (scene.fog as THREE.Fog).color.lerp(targetFog, ck);
      uFogUniform.value.lerp(targetFog, ck);
      uSkyColor.value.lerp(targetSky, ck);
      uWaterTint.value.lerp(targetWater, ck);
      oculusSun.color.lerp(targetSun, ck);

      // Single calm monotonic helical glide (zero radius bounce, zero FOV zoom, rock-steady when still!)
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const mk = 1 - Math.exp(-6.0 * dt);
      smoothScroll += (targetScroll - smoothScroll) * mk;
      pointerSmooth.lerp(pointerTarget, 1 - Math.exp(-4.0 * dt));

      const stationFloat = smoothScroll * (totalStations - 1);
      evalCalmCamera(stationFloat, tmpCamPos, tmpLookPos);

      // Whisper-subtle pointer parallax (0.16m max) — never tilts horizon or causes dizziness
      tmpForward.subVectors(tmpLookPos, tmpCamPos).normalize();
      tmpRight.crossVectors(tmpForward, worldUp).normalize();

      camera.position
        .copy(tmpCamPos)
        .addScaledVector(tmpRight, pointerSmooth.x * 0.16);
      camera.position.y += pointerSmooth.y * 0.08;

      tmpLookPos.addScaledVector(tmpRight, pointerSmooth.x * 0.10);
      tmpLookPos.y += pointerSmooth.y * 0.06;
      camera.lookAt(tmpLookPos);

      // Rotate golden-hour skylight sun smoothly along the climb
      const sunAngle = 0.58 + smoothScroll * 1.4;
      oculusSun.position.set(Math.cos(sunAngle) * 16, 27, Math.sin(sunAngle) * 16);
      oculusSun.target.position.set(0, smoothScroll * 13, 0);
      oculusSun.target.updateMatrixWorld();

      // Aim warm museum spotlight at active exhibit
      const activeExIdx = Math.max(0, Math.min(6, stationIdxRef.current - 1));
      const activeEx = exhibitPosList[activeExIdx];
      if (activeEx) {
        tmpSpot.copy(activeEx.pos).multiplyScalar(0.76);
        tmpSpot.y = activeEx.y + 1.5;
        gallerySpot.position.lerp(tmpSpot, ck);
      }

      // Calm, hypnotic Kinetic Bronze, Moss & Brass Rings Helix (no jarring scroll speed spikes)
      for (let i = 0; i < kineticRings.length; i++) {
        const kr = kineticRings[i];
        const t = elapsed * kr.speed * 0.65 + kr.phase + smoothScroll * 2.4;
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
        const stIdx = stationIdxRef.current;
        if (stIdx >= 1 && stIdx <= 7) {
          const ex = exhibits[stIdx - 1];
          ex.hotspotAnchor.getWorldPosition(tmpProj);
          const distToCam = tmpProj.distanceTo(camera.position);
          tmpProj.project(camera);
          const inFront = tmpProj.z > -1 && tmpProj.z < 1 && distToCam < 16;
          const x = (tmpProj.x * 0.5 + 0.5) * window.innerWidth;
          const y = (-tmpProj.y * 0.5 + 0.5) * window.innerHeight;
          const onScreen = inFront && x > 64 && x < window.innerWidth - 64 && y > 64 && y < window.innerHeight - 64;
          onHotspotRef.current({ visible: onScreen, x, y, projectIndex: stIdx - 1 });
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
            <div className="w-full max-w-[540px] border border-ink/15 bg-[#FCFBF8] p-2 shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/projects/0${stationIndex}.webp`}
                alt=""
                className="aspect-video w-full object-cover"
              />
            </div>
          ) : (
            <div
              className="h-full w-full"
              style={{
                background:
                  "radial-gradient(circle at 60% 28%, #FCF6E8 0%, #EFE7D9 52%, #C7CFC4 100%)",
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
