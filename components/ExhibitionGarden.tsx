"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import {
  LAB_ITEMS,
  SELECTED_WORKS,
  type LabItem,
  type ProjectItem,
} from "@/data/portfolio";
import {
  createHorizonSilhouetteTexture,
  createRng,
  createSpeciesTextures,
  GARDEN_COLORS,
} from "@/lib/gardenTextures";
import {
  createPetalSystem,
  createWindFoliageMaterial,
  type GardenShaderUniforms,
} from "@/lib/gardenShaders";
import {
  applySpecimenBloom,
  buildLabSpecimen,
  buildProjectFlower,
  type GenerativeSpecimenInstance,
} from "@/lib/generativeFlowers";
import { gardenAudio } from "@/lib/gardenAudio";

export type FocusedExhibit =
  | { kind: "project"; item: ProjectItem }
  | { kind: "lab"; item: LabItem };

export interface ExhibitionGardenProps {
  hoveredKey: string | null;
  onHoverKey: (key: string | null) => void;
  focusedExhibit: FocusedExhibit | null;
  onSelectExhibit: (target: FocusedExhibit) => void;
  onCloseFocus: () => void;
  overlayBlocked: boolean;
  specTagRef: RefObject<HTMLDivElement | null>;
}

function addArchSegments(
  verts: number[],
  cx: number,
  z: number,
  halfW: number,
  pillarH: number,
  archH: number
) {
  const colGap = 0.14;
  for (const side of [-1, 1]) {
    const x0 = cx + side * halfW;
    const x1 = cx + side * (halfW + colGap);
    verts.push(x0, 0, z, x0, pillarH, z);
    verts.push(x1, 0, z, x1, pillarH, z);
    for (let h = 0.75; h < pillarH; h += 0.85) {
      verts.push(x0, h, z, x1, h, z);
    }
  }

  const steps = 22;
  for (let i = 0; i < steps; i++) {
    const a0 = (i / steps) * Math.PI;
    const a1 = ((i + 1) / steps) * Math.PI;

    const ix0 = cx + Math.cos(a0) * halfW;
    const iy0 = pillarH + Math.sin(a0) * archH;
    const ix1 = cx + Math.cos(a1) * halfW;
    const iy1 = pillarH + Math.sin(a1) * archH;
    verts.push(ix0, iy0, z, ix1, iy1, z);

    const ox0 = cx + Math.cos(a0) * (halfW + colGap);
    const oy0 = pillarH + Math.sin(a0) * (archH + colGap);
    const ox1 = cx + Math.cos(a1) * (halfW + colGap);
    const oy1 = pillarH + Math.sin(a1) * (archH + colGap);
    verts.push(ox0, oy0, z, ox1, oy1, z);

    if (i % 4 === 0) {
      verts.push(ix0, iy0, z, ox0, oy0, z);
    }
  }
}

function addGroundEllipse(
  verts: number[],
  cx: number,
  cz: number,
  rx: number,
  rz: number,
  segments = 16
) {
  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = ((i + 1) / segments) * Math.PI * 2;
    verts.push(
      cx + Math.cos(a0) * rx,
      0.012,
      cz + Math.sin(a0) * rz,
      cx + Math.cos(a1) * rx,
      0.012,
      cz + Math.sin(a1) * rz
    );
  }
}

function buildArchitectureAndAnchors(getPathX: (z: number) => number): {
  lines: THREE.LineSegments;
  accents: THREE.Points;
  dispose: () => void;
} {
  const verts: number[] = [];
  const accentPts: number[] = [];

  // 1. Cổng vườn (Entrance botanical archway)
  const gateX = getPathX(3.6);
  addArchSegments(verts, gateX, 3.6, 2.45, 2.45, 1.5);
  accentPts.push(gateX, 2.45 + 1.5 + 0.14, 3.6);
  verts.push(gateX - 2.6, 0.012, 3.6, gateX + 2.6, 0.012, 3.6);

  // 3. Nhà kính (5 pitched botanical glasshouse ribs)
  const ribZs = [-28, -31.5, -35, -38.5, -42];
  const glassW = 3.75;
  const glassWallH = 2.65;
  const glassPeakH = 1.7;
  const ribCenters: number[] = [];

  for (const rz of ribZs) {
    const cx = getPathX(rz);
    ribCenters.push(cx);
    verts.push(cx - glassW, 0, rz, cx - glassW, glassWallH, rz);
    verts.push(cx + glassW, 0, rz, cx + glassW, glassWallH, rz);
    verts.push(cx - glassW, glassWallH, rz, cx, glassWallH + glassPeakH, rz);
    verts.push(cx + glassW, glassWallH, rz, cx, glassWallH + glassPeakH, rz);
    verts.push(
      cx - glassW * 0.56,
      glassWallH + glassPeakH * 0.44,
      rz,
      cx + glassW * 0.56,
      glassWallH + glassPeakH * 0.44,
      rz
    );
    accentPts.push(cx, glassWallH + glassPeakH, rz);
  }

  for (let i = 0; i < ribZs.length - 1; i++) {
    const z0 = ribZs[i];
    const z1 = ribZs[i + 1];
    const x0 = ribCenters[i];
    const x1 = ribCenters[i + 1];
    verts.push(x0, glassWallH + glassPeakH, z0, x1, glassWallH + glassPeakH, z1);
    verts.push(x0 - glassW, glassWallH, z0, x1 - glassW, glassWallH, z1);
    verts.push(x0 + glassW, glassWallH, z0, x1 + glassW, glassWallH, z1);
    verts.push(
      x0 - glassW * 0.5,
      glassWallH + glassPeakH * 0.5,
      z0,
      x1 - glassW * 0.5,
      glassWallH + glassPeakH * 0.5,
      z1
    );
    verts.push(
      x0 + glassW * 0.5,
      glassWallH + glassPeakH * 0.5,
      z0,
      x1 + glassW * 0.5,
      glassWallH + glassPeakH * 0.5,
      z1
    );
  }

  // 4. Khoảng trống (Engraved clearing compass terrace rings)
  const clearingX = getPathX(-47);
  addGroundEllipse(verts, clearingX, -47, 4.8, 4.8, 48);
  addGroundEllipse(verts, clearingX, -47, 3.2, 3.2, 36);
  verts.push(clearingX - 4.8, 0.014, -47, clearingX + 4.8, 0.014, -47);
  verts.push(clearingX, 0.014, -47 - 4.8, clearingX, 0.014, -47 + 4.8);
  accentPts.push(clearingX, 0.03, -47);

  // 5. Cổng ra (Minimal exit archway)
  const exitX = getPathX(-56.5);
  addArchSegments(verts, exitX, -56.5, 2.05, 2.25, 1.2);
  accentPts.push(exitX, 2.25 + 1.2 + 0.14, -56.5);
  verts.push(exitX - 2.2, 0.012, -56.5, exitX + 2.2, 0.012, -56.5);

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: new THREE.Color(GARDEN_COLORS.ink),
    transparent: true,
    opacity: 0.28,
  });

  const ptGeo = new THREE.BufferGeometry();
  ptGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(accentPts, 3)
  );
  const ptMat = new THREE.PointsMaterial({
    color: new THREE.Color(GARDEN_COLORS.accent),
    size: 0.12,
    sizeAttenuation: true,
  });

  return {
    lines: new THREE.LineSegments(lineGeo, lineMat),
    accents: new THREE.Points(ptGeo, ptMat),
    dispose: () => {
      lineGeo.dispose();
      lineMat.dispose();
      ptGeo.dispose();
      ptMat.dispose();
    },
  };
}

interface InteractiveSpecimenEntry {
  key: string;
  noteSeed: number;
  target: FocusedExhibit;
  side: "left" | "right";
  instance: GenerativeSpecimenInstance;
  baseRotY: number;
  restHeadRotX: number;
  restHeadRotY: number;
  restHeadRotZ: number;
  bloomAmount: number;
  focusDist: number;
  focusRightShift: number;
}

export default function ExhibitionGarden({
  hoveredKey,
  onHoverKey,
  focusedExhibit,
  onSelectExhibit,
  onCloseFocus,
  overlayBlocked,
  specTagRef,
}: ExhibitionGardenProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const hoveredKeyRef = useRef<string | null>(hoveredKey);
  const focusedRef = useRef<FocusedExhibit | null>(focusedExhibit);
  const overlayBlockedRef = useRef<boolean>(overlayBlocked);
  const onHoverKeyRef = useRef(onHoverKey);
  const onSelectExhibitRef = useRef(onSelectExhibit);
  const onCloseFocusRef = useRef(onCloseFocus);

  hoveredKeyRef.current = hoveredKey;
  focusedRef.current = focusedExhibit;
  overlayBlockedRef.current = overlayBlocked;
  onHoverKeyRef.current = onHoverKey;
  onSelectExhibitRef.current = onSelectExhibit;
  onCloseFocusRef.current = onCloseFocus;

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const shouldSkip = window.matchMedia(
      "(prefers-reduced-motion: reduce), (pointer: coarse), (max-width: 767px)"
    ).matches;
    if (shouldSkip) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(GARDEN_COLORS.paper, 9, 36);

    const camera = new THREE.PerspectiveCamera(47, 1, 0.1, 95);

    const pathCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 1.72, 10.0),    // Cổng vườn
      new THREE.Vector3(0.0, 1.7, 2.2),      // Entrance archway
      new THREE.Vector3(-0.75, 1.68, -8.5),  // Lối trưng bày curve left
      new THREE.Vector3(0.85, 1.68, -20.0),  // Lối trưng bày curve right
      new THREE.Vector3(0.0, 1.72, -33.5),   // Nhà kính center aisle
      new THREE.Vector3(-0.3, 1.76, -46.0),  // Khoảng trống open clearing
      new THREE.Vector3(0.0, 1.7, -53.2),    // Cổng ra
    ]);

    const getPathPointAtZ = (z: number) => {
      const t = Math.min(1, Math.max(0, (10 - z) / 63.2));
      return pathCurve.getPointAt(t);
    };
    const getPathX = (z: number) => getPathPointAtZ(z).x;

    const disposables: Array<{ dispose(): void }> = [renderer];
    const sharedUniforms: GardenShaderUniforms = {
      uTime: { value: 0 },
      uPointerWorld: { value: new THREE.Vector3(0, 1.5, 6) },
      uPointerVel: { value: new THREE.Vector2(0, 0) },
      uGust: { value: 0 },
    };

    const rand = createRng(17);

    // 0. Distant Multi-Plane Paper Hills
    const hillFarTex = createHorizonSilhouetteTexture(23, GARDEN_COLORS.hillFar);
    const hillNearTex = createHorizonSilhouetteTexture(71, GARDEN_COLORS.hillNear);
    const hillGeo = new THREE.PlaneGeometry(44, 12);
    const hillFarMat = new THREE.MeshBasicMaterial({
      map: hillFarTex,
      transparent: true,
      depthWrite: false,
      fog: true,
    });
    const hillNearMat = new THREE.MeshBasicMaterial({
      map: hillNearTex,
      transparent: true,
      depthWrite: false,
      fog: true,
    });
    disposables.push(hillFarTex, hillNearTex, hillGeo, hillFarMat, hillNearMat);

    [-16, -38, -64].forEach((hz, idx) => {
      const mesh = new THREE.Mesh(
        hillGeo,
        idx % 2 === 0 ? hillNearMat : hillFarMat
      );
      mesh.position.set(idx % 2 === 0 ? -3 : 3, 4.2, hz);
      scene.add(mesh);
    });

    // 1. Botanical 4-species wind + pointer-breeze InstancedMeshes
    const plantGeo = new THREE.PlaneGeometry(1, 1.5).translate(0, 0.75, 0);
    disposables.push(plantGeo);

    const speciesTextures = createSpeciesTextures(
      renderer.capabilities.getMaxAnisotropy()
    );
    const slots: THREE.Matrix4[][] = speciesTextures.map(() => []);
    const dummy = new THREE.Object3D();

    const plantAt = (type: number, x: number, z: number, size: number) => {
      dummy.position.set(x, -0.05, z);
      dummy.rotation.set(0, (rand() - 0.5) * 0.22, 0);
      dummy.scale.set(rand() > 0.5 ? size : -size, size, 1);
      dummy.updateMatrix();
      slots[type].push(dummy.matrix.clone());
    };

    for (let i = 0; i < 44; i++) {
      const z = 7.5 - i * 1.56;
      const cx = getPathX(z);
      const isClearing = z < -42.5 && z > -51.5;
      const isGlasshouse = z <= -27.5 && z >= -42.5;
      const isExit = z <= -51.5;

      for (const side of [-1, 1]) {
        if (isClearing) {
          plantAt(3, cx + side * (5.9 + rand() * 2.5), z + rand(), 0.75 + rand() * 0.5);
          plantAt(0, cx + side * (7.5 + rand() * 3.0), z - rand(), 2.5 + rand() * 1.2);
        } else if (isGlasshouse) {
          plantAt(1, cx + side * (4.3 + rand() * 1.5), z + rand(), 1.9 + rand() * 1.1);
          plantAt(0, cx + side * (6.4 + rand() * 3.2), z - rand(), 3.0 + rand() * 1.5);
        } else if (isExit) {
          plantAt(3, cx + side * (2.5 + rand() * 1.7), z + rand(), 0.95 + rand() * 0.65);
          plantAt(2, cx + side * (4.3 + rand() * 2.2), z - rand(), 1.5 + rand() * 0.9);
        } else {
          // Leave clear pockets around the 4 generative project flowers at x ≈ ±2.15
          plantAt(Math.floor(rand() * 3), cx + side * (3.95 + rand() * 1.5), z + rand(), 1.75 + rand() * 1.2);
          plantAt(Math.floor(rand() * 2), cx + side * (6.2 + rand() * 4.6), z - rand(), 3.1 + rand() * 1.8);
          plantAt(3, cx + side * (1.5 + rand() * 0.45), z + rand(), 0.36 + rand() * 0.32);
          plantAt(rand() > 0.5 ? 2 : 3, cx + side * (3.0 + rand() * 0.8), z - rand(), 0.78 + rand() * 0.52);
        }
      }
    }

    speciesTextures.forEach((tex, type) => {
      const mat = createWindFoliageMaterial(tex, sharedUniforms);
      const mesh = new THREE.InstancedMesh(plantGeo, mat, slots[type].length);
      slots[type].forEach((m, idx) => mesh.setMatrixAt(idx, m));
      mesh.frustumCulled = false;
      scene.add(mesh);
      disposables.push(tex, mat, mesh);
    });

    // 2. Stepping stones + etched 1px ink anchor rings
    const stoneGeo = new THREE.CircleGeometry(0.46, 20);
    const stoneMat = new THREE.MeshBasicMaterial({ color: GARDEN_COLORS.stone });
    const stoneMatrices: THREE.Matrix4[] = [];
    const anchorRingVerts: number[] = [];

    for (let i = 0; i < 84; i++) {
      const z = 8.8 - i * 0.82;
      const cx = getPathX(z);
      if (z < -43.5 && z > -50.5) continue;
      const stride = (i % 2 === 0 ? 1 : -1) * 0.24;
      const sx = cx + stride + (rand() - 0.5) * 0.14;
      const rx = 1.0 + rand() * 0.36;
      const rz = 0.58 + rand() * 0.26;
      dummy.position.set(sx, 0, z);
      dummy.rotation.set(-Math.PI / 2, 0, rand() * Math.PI);
      dummy.scale.set(rx, rz, 1);
      dummy.updateMatrix();
      stoneMatrices.push(dummy.matrix.clone());

      if (i % 2 === 0) {
        addGroundEllipse(anchorRingVerts, sx, z, 0.48 * rx, 0.48 * rz, 14);
      }
    }

    const clearingCenter = getPathPointAtZ(-47);
    dummy.position.set(clearingCenter.x, -0.005, -47);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.set(4.8, 4.8, 1);
    dummy.updateMatrix();
    stoneMatrices.push(dummy.matrix.clone());

    const stones = new THREE.InstancedMesh(
      stoneGeo,
      stoneMat,
      stoneMatrices.length
    );
    stoneMatrices.forEach((m, idx) => stones.setMatrixAt(idx, m));
    stones.frustumCulled = false;
    scene.add(stones);
    disposables.push(stoneGeo, stoneMat, stones);

    // 3. Stage architectural landmarks
    const arch = buildArchitectureAndAnchors(getPathX);
    scene.add(arch.lines, arch.accents);
    disposables.push(arch);

    // 4. Generative 3D Paper-Origami Project Flowers (Stage 2) & Lab Buds (Stage 3)
    const specimens: InteractiveSpecimenEntry[] = [];
    const hitMeshes: THREE.Mesh[] = [];

    SELECTED_WORKS.forEach((project, idx) => {
      const cx = getPathX(project.exhibitZ);
      const sideSign = project.side === "left" ? -1 : 1;
      const fx = cx + sideSign * 2.15;
      const baseRotY = sideSign * -0.34;

      const flower = buildProjectFlower(
        project.morphology,
        project.index,
        project.side
      );
      flower.root.position.set(fx, 0, project.exhibitZ);
      flower.root.rotation.y = baseRotY;

      // Double botanical etched rings around flower root
      addGroundEllipse(anchorRingVerts, fx, project.exhibitZ, 0.72, 0.72, 24);
      addGroundEllipse(anchorRingVerts, fx, project.exhibitZ, 0.42, 0.42, 18);

      const key = `project:${project.slug}`;
      flower.hitMesh.userData = { key };
      scene.add(flower.root);

      specimens.push({
        key,
        noteSeed: idx,
        target: { kind: "project", item: project },
        side: project.side,
        instance: flower,
        baseRotY,
        restHeadRotX: flower.headGroup.rotation.x,
        restHeadRotY: flower.headGroup.rotation.y,
        restHeadRotZ: flower.headGroup.rotation.z,
        bloomAmount: 0,
        focusDist: 2.35,
        focusRightShift: 0.62,
      });
      hitMeshes.push(flower.hitMesh);
      disposables.push(flower);
    });

    LAB_ITEMS.forEach((lab, idx) => {
      const cx = getPathX(lab.exhibitZ);
      const sideSign = lab.side === "left" ? -1 : 1;
      const lx = cx + sideSign * 2.18;
      const baseRotY = sideSign * -0.3;

      const specimen = buildLabSpecimen(lab.morphology, lab.index, lab.side);
      specimen.root.position.set(lx, 0, lab.exhibitZ);
      specimen.root.rotation.y = baseRotY;

      addGroundEllipse(anchorRingVerts, lx, lab.exhibitZ, 0.96, 0.45, 20);

      const key = `lab:${lab.index}`;
      specimen.hitMesh.userData = { key };
      scene.add(specimen.root);

      specimens.push({
        key,
        noteSeed: idx + 4,
        target: { kind: "lab", item: lab },
        side: lab.side,
        instance: specimen,
        baseRotY,
        restHeadRotX: specimen.headGroup.rotation.x,
        restHeadRotY: specimen.headGroup.rotation.y,
        restHeadRotZ: specimen.headGroup.rotation.z,
        bloomAmount: 0,
        focusDist: 2.05,
        focusRightShift: 0.52,
      });
      hitMeshes.push(specimen.hitMesh);
      disposables.push(specimen);
    });

    // Etched ground anchor lines in a single draw call
    const anchorGeo = new THREE.BufferGeometry();
    anchorGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(anchorRingVerts, 3)
    );
    const anchorMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(GARDEN_COLORS.ink),
      transparent: true,
      opacity: 0.17,
    });
    scene.add(new THREE.LineSegments(anchorGeo, anchorMat));
    disposables.push(anchorGeo, anchorMat);

    // 5. Drifting botanical petals & pollen reacting to pointer gust
    const petals = createPetalSystem(sharedUniforms, dpr);
    scene.add(petals.points);
    disposables.push(petals);

    // Camera, Raycasting, 360° Focus Drag, Spec-Tag Projection & Performance Loop
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    const inkColor = new THREE.Color(GARDEN_COLORS.ink2);
    const accentColor = new THREE.Color(GARDEN_COLORS.accent);

    const camPos = new THREE.Vector3(0, 1.85, 12.6);
    const camLook = new THREE.Vector3(0, 1.66, 3.0);
    const targetCamPos = new THREE.Vector3();
    const targetCamLook = new THREE.Vector3();
    const specimenNormal = new THREE.Vector3();
    const specimenRight = new THREE.Vector3();
    const headWorldPos = new THREE.Vector3();
    const tagProjPos = new THREE.Vector3();

    let mouseX = 0;
    let mouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let prevClientX = 0;
    let prevClientY = 0;
    let rawVelX = 0;
    let rawVelY = 0;
    let gustEnergy = 0;

    // 360° inspection drag state during Camera Focus
    let isDraggingFlower = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let lastDragX = 0;
    let lastDragY = 0;
    let dragTotalDist = 0;
    let inspectRotY = 0;
    let inspectRotX = 0;
    let inspectVelY = 0;
    let inspectVelX = 0;
    let lastFocusedKey: string | null = null;

    let progress = 0;
    let prevProgress = 0;
    let walkSpeed = 0;
    let introElapsed = 0;
    let rayHoveredKey: string | null = null;
    let pointerOverUi = false;

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w === 0 || h === 0) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const isInteractiveHtml = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest("a, button, input, [role='dialog'], [data-html-panel]")
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!focusedRef.current || overlayBlockedRef.current) return;
      if (isInteractiveHtml(e.target)) return;
      isDraggingFlower = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      dragTotalDist = 0;
      document.body.style.cursor = "grabbing";
    };

    const onPointerMove = (e: PointerEvent) => {
      const dx = prevClientX ? e.clientX - prevClientX : 0;
      const dy = prevClientY ? e.clientY - prevClientY : 0;
      prevClientX = e.clientX;
      prevClientY = e.clientY;

      if (isDraggingFlower && focusedRef.current) {
        const stepX = e.clientX - lastDragX;
        const stepY = e.clientY - lastDragY;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        dragTotalDist += Math.hypot(stepX, stepY);

        inspectVelY = stepX * 0.012;
        inspectVelX = stepY * 0.008;
        inspectRotY += inspectVelY;
        inspectRotX = Math.max(-0.58, Math.min(0.58, inspectRotX + inspectVelX));
        return;
      }

      rawVelX = Math.max(-2.5, Math.min(2.5, dx * 0.045));
      rawVelY = Math.max(-2.5, Math.min(2.5, dy * 0.045));
      gustEnergy = Math.min(1.4, gustEnergy + Math.hypot(dx, dy) * 0.012);

      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.72;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.24;

      if (focusedRef.current && !isInteractiveHtml(e.target)) {
        document.body.style.cursor = "grab";
        return;
      }

      pointerOverUi =
        overlayBlockedRef.current ||
        Boolean(focusedRef.current) ||
        isInteractiveHtml(e.target);

      if (pointerOverUi) {
        pointerNdc.set(99, 99);
        if (rayHoveredKey) {
          rayHoveredKey = null;
          document.body.style.cursor = "";
          onHoverKeyRef.current(null);
        }
        return;
      }

      pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (isDraggingFlower) {
        isDraggingFlower = false;
        document.body.style.cursor = focusedRef.current ? "grab" : "";
        // If user simply clicked on the open garden backdrop without dragging, return to path
        if (
          dragTotalDist < 6 &&
          Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) < 6 &&
          !isInteractiveHtml(e.target)
        ) {
          document.body.style.cursor = "";
          onCloseFocusRef.current();
        }
      }
    };

    const onPointerLeave = () => {
      isDraggingFlower = false;
      mouseX = 0;
      mouseY = 0;
      pointerNdc.set(99, 99);
      if (rayHoveredKey) {
        rayHoveredKey = null;
        document.body.style.cursor = "";
        onHoverKeyRef.current(null);
      }
    };

    const onClick = (e: MouseEvent) => {
      if (
        overlayBlockedRef.current ||
        focusedRef.current ||
        isInteractiveHtml(e.target)
      ) {
        return;
      }
      if (!rayHoveredKey) return;
      const match = specimens.find((s) => s.key === rayHoveredKey);
      if (match) {
        document.body.style.cursor = "grab";
        gardenAudio.playBloom(match.noteSeed);
        onSelectExhibitRef.current(match.target);
      }
    };

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("click", onClick);

    let rafId = 0;
    let lastTime = performance.now();
    let fpsTimer = 0;
    let frameCount = 0;
    let tabVisible = !document.hidden;

    const getFocusedKey = (f: FocusedExhibit | null): string | null => {
      if (!f) return null;
      return f.kind === "project" ? `project:${f.item.slug}` : `lab:${f.item.index}`;
    };

    const tick = (now: number) => {
      if (!tabVisible) {
        rafId = 0;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      sharedUniforms.uTime.value += dt;
      introElapsed = Math.min(1.4, introElapsed + dt);

      // Automatic DPR fallback below 45fps
      fpsTimer += dt;
      frameCount += 1;
      if (fpsTimer >= 1.5 && dpr > 1) {
        if (frameCount / fpsTimer < 45) {
          dpr = 1;
          renderer.setPixelRatio(dpr);
          petals.uniforms.uPixelRatio.value = dpr;
          resize();
        }
        fpsTimer = 0;
        frameCount = 0;
      }

      const k = 1 - Math.exp(-5.8 * dt);
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const targetProgress = Math.min(
        1,
        Math.max(0, window.scrollY / maxScroll)
      );
      progress += (targetProgress - progress) * k;

      const deltaProgress = Math.abs(progress - prevProgress) / Math.max(dt, 0.001);
      prevProgress = progress;
      walkSpeed +=
        (Math.min(1, deltaProgress * 6) - walkSpeed) * (1 - Math.exp(-8 * dt));
      const headBob = Math.sin(progress * 52) * 0.025 * walkSpeed;

      // Pointer breeze decay & Web Audio wind modulation
      const velDecay = 1 - Math.exp(-5 * dt);
      sharedUniforms.uPointerVel.value.x +=
        (rawVelX - sharedUniforms.uPointerVel.value.x) * velDecay;
      sharedUniforms.uPointerVel.value.y +=
        (rawVelY - sharedUniforms.uPointerVel.value.y) * velDecay;
      rawVelX *= Math.exp(-8 * dt);
      rawVelY *= Math.exp(-8 * dt);
      gustEnergy *= Math.exp(-2.8 * dt);
      sharedUniforms.uGust.value = Math.min(1, gustEnergy);
      gardenAudio.modulateWind(sharedUniforms.uGust.value, walkSpeed);

      smoothMouseX += (mouseX - smoothMouseX) * k;
      smoothMouseY += (mouseY - smoothMouseY) * k;

      const focusedKey = getFocusedKey(focusedRef.current);
      if (focusedKey !== lastFocusedKey) {
        lastFocusedKey = focusedKey;
        inspectRotY = 0;
        inspectRotX = 0;
        inspectVelY = 0;
        inspectVelX = 0;
      }

      const focusedEntry = focusedKey
        ? specimens.find((s) => s.key === focusedKey) ?? null
        : null;

      if (focusedEntry) {
        // Inertia on 360° flower inspection when released
        if (!isDraggingFlower) {
          inspectRotY += inspectVelY;
          inspectRotX = Math.max(
            -0.58,
            Math.min(0.58, inspectRotX + inspectVelX)
          );
          const friction = Math.exp(-5.5 * dt);
          inspectVelY *= friction;
          inspectVelX *= friction;
          // Gentle continuous botanical showcase drift when idle
          inspectRotY += 0.14 * dt;
        }

        focusedEntry.instance.headGroup.getWorldPosition(headWorldPos);
        specimenNormal
          .set(0, 0, 1)
          .applyAxisAngle(new THREE.Vector3(0, 1, 0), focusedEntry.baseRotY)
          .normalize();
        specimenRight
          .set(1, 0, 0)
          .applyAxisAngle(new THREE.Vector3(0, 1, 0), focusedEntry.baseRotY)
          .normalize();

        targetCamPos
          .copy(headWorldPos)
          .addScaledVector(specimenNormal, focusedEntry.focusDist)
          .addScaledVector(specimenRight, focusedEntry.focusRightShift);
        targetCamPos.y = headWorldPos.y + 0.18;

        targetCamLook
          .copy(headWorldPos)
          .addScaledVector(specimenRight, focusedEntry.focusRightShift * 0.72);
        targetCamLook.y = headWorldPos.y + 0.1;
      } else {
        const introOffset =
          Math.pow(Math.max(0, 1 - introElapsed / 1.15), 3) * 2.4;
        const camPt = pathCurve.getPointAt(progress);
        const aheadT = Math.min(1, progress + 0.065);
        const aheadPt = pathCurve.getPointAt(aheadT);

        targetCamPos.set(
          camPt.x + smoothMouseX,
          camPt.y - smoothMouseY + headBob + introOffset * 0.06,
          camPt.z + introOffset
        );
        targetCamLook.set(
          aheadPt.x + smoothMouseX * 0.25,
          aheadPt.y - 0.06,
          aheadPt.z - 2.3
        );
      }

      const camLerp = 1 - Math.exp(-(focusedEntry ? 5.2 : 7.0) * dt);
      camPos.lerp(targetCamPos, camLerp);
      camLook.lerp(targetCamLook, camLerp);
      camera.position.copy(camPos);
      camera.lookAt(camLook);

      sharedUniforms.uPointerWorld.value.set(
        camera.position.x + smoothMouseX * 7.5,
        1.4,
        camera.position.z - 5.2
      );

      // Raycast against generative 3D flower & bud colliders
      if (
        !pointerOverUi &&
        !focusedEntry &&
        !overlayBlockedRef.current &&
        pointerNdc.x <= 1
      ) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        const nextKey =
          hits.length > 0 && hits[0].distance < 20
            ? (hits[0].object.userData.key as string)
            : null;
        if (nextKey !== rayHoveredKey) {
          rayHoveredKey = nextKey;
          document.body.style.cursor = nextKey ? "pointer" : "";
          if (nextKey) {
            const hitEntry = specimens.find((s) => s.key === nextKey);
            if (hitEntry) gardenAudio.playHover(hitEntry.noteSeed);
          }
          onHoverKeyRef.current(nextKey);
        }
      }

      // Animate 3D petal blooming, stem breeze sway, and 360° focus rotation
      const activeKey = focusedKey ?? rayHoveredKey ?? hoveredKeyRef.current;
      const bloomEase = 1 - Math.exp(-6.5 * dt);
      const t = sharedUniforms.uTime.value;

      for (const s of specimens) {
        const isFocused = s.key === focusedKey;
        const isActive = s.key === activeKey;
        const targetBloom = isFocused ? 1.0 : isActive ? 0.85 : 0.0;
        s.bloomAmount += (targetBloom - s.bloomAmount) * bloomEase;

        applySpecimenBloom(s.instance, s.bloomAmount);

        s.instance.outlineMat.color
          .copy(inkColor)
          .lerp(accentColor, s.bloomAmount);
        s.instance.outlineMat.opacity = 0.68 + s.bloomAmount * 0.32;

        // Subtle organic stem sway when not focused
        const idleSway = isFocused
          ? 0
          : Math.sin(t * 1.1 + s.noteSeed * 1.7) * 0.035;
        s.instance.root.rotation.z = idleSway;

        if (isFocused) {
          s.instance.headGroup.rotation.y = s.restHeadRotY + inspectRotY;
          s.instance.headGroup.rotation.x = s.restHeadRotX + inspectRotX;
        } else {
          s.instance.headGroup.rotation.y +=
            (s.restHeadRotY - s.instance.headGroup.rotation.y) * bloomEase;
          s.instance.headGroup.rotation.x +=
            (s.restHeadRotX - s.instance.headGroup.rotation.x) * bloomEase;
        }
      }

      // Project 3D flower head anchor -> 2D screen coordinates for Botanical Spec-Tag
      const tagEl = specTagRef.current;
      if (tagEl) {
        const hoveredSpecimen =
          !focusedEntry && activeKey
            ? specimens.find((s) => s.key === activeKey) ?? null
            : null;
        if (hoveredSpecimen) {
          hoveredSpecimen.instance.headGroup.getWorldPosition(tagProjPos);
          tagProjPos.y += 0.52;
          tagProjPos.project(camera);
          if (tagProjPos.z < 1) {
            const sx = (tagProjPos.x * 0.5 + 0.5) * el.clientWidth;
            const sy = (-tagProjPos.y * 0.5 + 0.5) * el.clientHeight;
            const clampedX = Math.max(160, Math.min(el.clientWidth - 180, sx));
            const clampedY = Math.max(96, Math.min(el.clientHeight - 120, sy));
            tagEl.style.opacity = "1";
            tagEl.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0) translate(-50%, -100%)`;
          } else {
            tagEl.style.opacity = "0";
          }
        } else {
          tagEl.style.opacity = "0";
        }
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      gardenAudio.handleVisibilityChange();
      tabVisible = !document.hidden;
      if (tabVisible && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      } else if (!tabVisible && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.body.style.cursor = "";
      ro.disconnect();
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibility);
      disposables.forEach((d) => d.dispose());
      renderer.domElement.remove();
    };
  }, [specTagRef]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}
