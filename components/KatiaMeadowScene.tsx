"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  OPENING_SANCTUARY_BIOME,
  SELECTED_WORKS,
  type FloralBiomeSpec,
} from "@/data/portfolio";
import {
  createFloatingPetalsMaterial,
  createGrassMaterial,
  createGroundPathMaterial,
  createMountainMaterial,
  createSkyMaterial,
  type MeadowSharedUniforms,
} from "@/lib/meadowShaders";
import {
  buildFeatheryPlumes,
  buildFlankingForestGrove,
  buildInstancedGrassField,
  createMountainRibbonGeometry,
  createRng,
  drawHorizonTitleCanvas,
} from "@/lib/meadowWorld";
import { buildRealisticMeadowFlowers3D } from "@/lib/meadowFlowers3D";
import { gardenAudio } from "@/lib/gardenAudio";

const ALL_STATION_BIOMES: FloralBiomeSpec[] = [
  OPENING_SANCTUARY_BIOME,
  ...SELECTED_WORKS.map((w) => w.biome),
];

export interface KatiaMeadowSceneProps {
  modalOpen: boolean;
  onOpenProjectByIndex: (projectIdx: number) => void;
}

export default function KatiaMeadowScene({
  modalOpen,
  onOpenProjectByIndex,
}: KatiaMeadowSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const modalOpenRef = useRef(modalOpen);
  const onOpenProjectRef = useRef(onOpenProjectByIndex);

  modalOpenRef.current = modalOpen;
  onOpenProjectRef.current = onOpenProjectByIndex;

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const isCompactViewport = window.innerWidth < 900;
    let dpr = Math.min(
      window.devicePixelRatio || 1,
      isCompactViewport ? 1.25 : 1.5
    );
    renderer.setPixelRatio(dpr);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 110);
    camera.position.set(0, 1.55, 5.4);

    const b0 = ALL_STATION_BIOMES[0];

    const shared: MeadowSharedUniforms = {
      uTime: { value: 0 },
      uWalkTravel: { value: 0 },
      uTransitionGust: { value: 0 },
      uWindDir: { value: 1 },
      uPointerGround: { value: new THREE.Vector2(0, -4) },
      uPointerActive: { value: 0 },
      uSkyTop: { value: new THREE.Color(b0.skyTop) },
      uSkyHorizon: { value: new THREE.Color(b0.skyHorizon) },
      uLakeMist: { value: new THREE.Color(b0.lakeMist) },
      uMountainFar: { value: new THREE.Color(b0.mountainFar) },
      uMountainMid: { value: new THREE.Color(b0.mountainMid) },
      uTreeCanopy: { value: new THREE.Color(b0.treeCanopy) },
      uTreeBlossom: { value: new THREE.Color(b0.treeBlossom) },
      uTreeScale: { value: b0.treeScale },
      uGrassBase: { value: new THREE.Color(b0.grassBase) },
      uGrassTip: { value: new THREE.Color(b0.grassTip) },
      uPathColor: { value: new THREE.Color(b0.pathColor) },
      uPetalPrimary: { value: new THREE.Color(b0.petalPrimary) },
      uPetalSecondary: { value: new THREE.Color(b0.petalSecondary) },
      uFlowerCore: { value: new THREE.Color(b0.flowerCore) },
      uMountainSeed: { value: b0.mountainSeed },
      uShapeFrom: { value: b0.petalShapeIndex },
      uShapeTo: { value: b0.petalShapeIndex },
      uShapeMix: { value: 0 },
      uPixelRatio: { value: dpr },
    };

    const disposables: Array<{ dispose(): void }> = [renderer];

    // 1. Atmospheric Sky & Misty Lake Horizon Plane
    const skyGeo = new THREE.PlaneGeometry(175, 78);
    const skyMat = createSkyMaterial(shared);
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.position.set(0, 14, -58);
    skyMesh.renderOrder = -10;
    scene.add(skyMesh);
    disposables.push(skyGeo, skyMat);

    // 2. Parallax Morphing Mountain Ridges
    const mtnGeo = createMountainRibbonGeometry(180);
    const mtnFarMat = createMountainMaterial(shared, "far");
    const mtnMidMat = createMountainMaterial(shared, "mid");
    const mtnFar = new THREE.Mesh(mtnGeo, mtnFarMat);
    mtnFar.position.set(0, 0.2, -46);
    const mtnMid = new THREE.Mesh(mtnGeo, mtnMidMat);
    mtnMid.position.set(0, -0.1, -33);
    scene.add(mtnFar, mtnMid);
    disposables.push(mtnGeo, mtnFarMat, mtnMidMat);

    // 3. Meadow Ground & Winding Center Garden Path
    const groundGeo = new THREE.PlaneGeometry(44, 34, 88, 68);
    groundGeo.rotateX(-Math.PI / 2);
    groundGeo.translate(0, 0, -10.5);
    const groundMat = createGroundPathMaterial(shared);
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    scene.add(groundMesh);
    disposables.push(groundGeo, groundMat);

    // 4. Flanking Flowering Forest Grove
    const forest = buildFlankingForestGrove(shared);
    scene.add(forest.mesh);
    disposables.push(forest);

    // 5. Physical 3D Approaching Horizon Landmarks for all 7 Projects!
    // As you walk down the long path (stationFloat: 0 -> 7), each project's horizon title
    // emerges from the far mist (z = -20) -> arrives crisp at z = -8.4 at its station -> glides past!
    const titleGeo = new THREE.PlaneGeometry(11.4, 2.85);
    disposables.push(titleGeo);

    const projectLandmarks = SELECTED_WORKS.map((work, idx) => {
      const canvas = document.createElement("canvas");
      canvas.width = 2048;
      canvas.height = 512;
      drawHorizonTitleCanvas(
        canvas,
        work.index,
        work.horizonTitle,
        work.title,
        work.biome.uiAccent
      );
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);

      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        opacity: 0,
      });
      const mesh = new THREE.Mesh(titleGeo, mat);
      mesh.visible = false;
      mesh.userData = { projectIdx: idx };
      scene.add(mesh);
      disposables.push(tex, mat);

      return { work, canvas, tex, mat, mesh, stationNum: idx + 1 };
    });

    let unmounted = false;
    if (typeof document !== "undefined" && "fonts" in document) {
      void document.fonts.ready.then(() => {
        if (unmounted) return;
        projectLandmarks.forEach((lm) => {
          drawHorizonTitleCanvas(
            lm.canvas,
            lm.work.index,
            lm.work.horizonTitle,
            lm.work.title,
            lm.work.biome.uiAccent
          );
          lm.tex.needsUpdate = true;
        });
      });
    }

    // 6. Lush Wind-Swept Grass Field
    const bladeCount = isCompactViewport ? 5000 : 14500;
    const grassMat = createGrassMaterial(shared);
    const grass = buildInstancedGrassField(bladeCount, grassMat);
    scene.add(grass.mesh);
    disposables.push(grassMat, grass.geometry, grass.mesh);

    // 7. True 3D Sculpted Multi-Petal Meadow Flowers (stems, leaves, calyx, 2-tier cupped petals & clumps)
    const flowerCount = isCompactViewport ? 720 : 1850;
    const flowers3D = buildRealisticMeadowFlowers3D(flowerCount, shared);
    scene.add(flowers3D.mesh);
    disposables.push(flowers3D);

    // 8. Tall Feathery White Plumes swaying in front of the horizon titles
    const plumes = buildFeatheryPlumes(isCompactViewport ? 70 : 175, shared);
    scene.add(plumes.mesh);
    disposables.push(plumes);

    // 9. Foreground Bokeh Lens Petals & Mid-Air Drifting Petals
    const petalCount = isCompactViewport ? 85 : 160;
    const petalPos = new Float32Array(petalCount * 3);
    const petalSeed = new Float32Array(petalCount * 3);
    const rand = createRng(947);

    for (let i = 0; i < petalCount; i++) {
      const isCloseBokeh = i < Math.floor(petalCount * 0.28);
      if (isCloseBokeh) {
        const edgeX = (rand() > 0.5 ? 1 : -1) * (1.2 + rand() * 3.8);
        petalPos[i * 3] = edgeX;
        petalPos[i * 3 + 1] = 0.4 + rand() * 3.2;
        petalPos[i * 3 + 2] = 2.6 + rand() * 2.3;
        petalSeed[i * 3] = rand();
        petalSeed[i * 3 + 1] = 8.5 + rand() * 6.5;
        petalSeed[i * 3 + 2] = 1.0;
      } else {
        petalPos[i * 3] = (rand() - 0.5) * 22;
        petalPos[i * 3 + 1] = 0.5 + rand() * 5.2;
        petalPos[i * 3 + 2] = -16 + rand() * 18;
        petalSeed[i * 3] = rand();
        petalSeed[i * 3 + 1] = 3.2 + rand() * 4.0;
        petalSeed[i * 3 + 2] = 0.0;
      }
    }

    const petalGeo = new THREE.BufferGeometry();
    petalGeo.setAttribute("position", new THREE.BufferAttribute(petalPos, 3));
    petalGeo.setAttribute("aSeed", new THREE.BufferAttribute(petalSeed, 3));
    const petalMat = createFloatingPetalsMaterial(shared);
    const petalPoints = new THREE.Points(petalGeo, petalMat);
    petalPoints.frustumCulled = false;
    petalPoints.renderOrder = 10;
    scene.add(petalPoints);
    disposables.push(petalGeo, petalMat);

    // Pre-parsed Color cache for zero-allocation continuous biome interpolation
    const biomeColors = ALL_STATION_BIOMES.map((b) => ({
      skyTop: new THREE.Color(b.skyTop),
      skyHorizon: new THREE.Color(b.skyHorizon),
      lakeMist: new THREE.Color(b.lakeMist),
      mountainFar: new THREE.Color(b.mountainFar),
      mountainMid: new THREE.Color(b.mountainMid),
      treeCanopy: new THREE.Color(b.treeCanopy),
      treeBlossom: new THREE.Color(b.treeBlossom),
      grassBase: new THREE.Color(b.grassBase),
      grassTip: new THREE.Color(b.grassTip),
      pathColor: new THREE.Color(b.pathColor),
      petalPrimary: new THREE.Color(b.petalPrimary),
      petalSecondary: new THREE.Color(b.petalSecondary),
      flowerCore: new THREE.Color(b.flowerCore),
    }));

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.35);
    const groundHit = new THREE.Vector3();

    let smoothStation = 0;
    let mouseX = 0;
    let mouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let pointerActiveTarget = 0;
    let hoveredProjectIdx: number | null = null;
    let titleResponsiveScale = 1;

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w === 0 || h === 0) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      titleResponsiveScale = Math.min(
        1,
        Math.max(0.54, (w / Math.max(h, 1)) * 0.68)
      );
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const isUiTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest("a, button, input, [role='dialog'], [data-ui-control]")
      );
    };

    const onPointerMove = (e: PointerEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.68;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.24;

      if (modalOpenRef.current || isUiTarget(e.target)) {
        pointerActiveTarget = 0;
        if (hoveredProjectIdx !== null) {
          hoveredProjectIdx = null;
          document.body.style.cursor = "";
        }
        return;
      }

      pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      pointerActiveTarget = 1;
    };

    const onPointerLeave = () => {
      pointerActiveTarget = 0;
      mouseX = 0;
      mouseY = 0;
      if (hoveredProjectIdx !== null) {
        hoveredProjectIdx = null;
        document.body.style.cursor = "";
      }
    };

    const onClick = (e: MouseEvent) => {
      if (modalOpenRef.current || isUiTarget(e.target)) return;
      if (hoveredProjectIdx !== null) {
        gardenAudio.playBloom(hoveredProjectIdx);
        onOpenProjectRef.current(hoveredProjectIdx);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("click", onClick);

    let rafId = 0;
    let lastTime = performance.now();
    let fpsTimer = 0;
    let frameCount = 0;
    let tabVisible = !document.hidden;

    const totalStationsMax = SELECTED_WORKS.length; // 0 = Intro Profile, 1..7 = 7 Projects

    const tick = (now: number) => {
      if (!tabVisible) {
        rafId = 0;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      shared.uTime.value += dt;

      // Automatic DPR fallback below 45fps
      fpsTimer += dt;
      frameCount += 1;
      if (fpsTimer >= 1.5 && dpr > 1) {
        if (frameCount / fpsTimer < 45) {
          dpr = 1;
          renderer.setPixelRatio(dpr);
          shared.uPixelRatio.value = dpr;
          resize();
        }
        fpsTimer = 0;
        frameCount = 0;
      }

      // Continuous unhurried walk driven by native window.scrollY across 8 spacious stations!
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const targetStation =
        Math.min(1, Math.max(0, window.scrollY / maxScroll)) * totalStationsMax;

      // Gentle damped stride (1 - exp(-2.8 * dt)) so even fast wheel scrolling feels silky & unhurried
      const prevStation = smoothStation;
      smoothStation += (targetStation - smoothStation) * (1 - Math.exp(-2.8 * dt));

      const stationDelta = smoothStation - prevStation;
      const walkSpeed = Math.min(1.2, Math.abs(stationDelta) / Math.max(dt * 1.4, 0.001));
      if (Math.abs(stationDelta) > 0.0005) {
        shared.uWindDir.value = stationDelta >= 0 ? 1 : -1;
      }

      // 24 meters of winding flower-lined forest path per station (168m full journey!)
      shared.uWalkTravel.value = smoothStation * 24.0;
      shared.uTransitionGust.value +=
        (walkSpeed * 0.85 - shared.uTransitionGust.value) * (1 - Math.exp(-4.0 * dt));
      gardenAudio.modulateWind(shared.uTransitionGust.value * 0.7, walkSpeed);

      // Continuous cross-biome interpolation between station A and station B
      const clampedS = Math.min(totalStationsMax, Math.max(0, smoothStation));
      const idxA = Math.min(totalStationsMax, Math.floor(clampedS));
      const idxB = Math.min(totalStationsMax, idxA + 1);
      const rawT = clampedS - idxA;
      const smoothT = rawT * rawT * (3 - 2 * rawT);

      const colA = biomeColors[idxA];
      const colB = biomeColors[idxB];
      const specA = ALL_STATION_BIOMES[idxA];
      const specB = ALL_STATION_BIOMES[idxB];

      shared.uSkyTop.value.copy(colA.skyTop).lerp(colB.skyTop, smoothT);
      shared.uSkyHorizon.value.copy(colA.skyHorizon).lerp(colB.skyHorizon, smoothT);
      shared.uLakeMist.value.copy(colA.lakeMist).lerp(colB.lakeMist, smoothT);
      shared.uMountainFar.value.copy(colA.mountainFar).lerp(colB.mountainFar, smoothT);
      shared.uMountainMid.value.copy(colA.mountainMid).lerp(colB.mountainMid, smoothT);
      shared.uTreeCanopy.value.copy(colA.treeCanopy).lerp(colB.treeCanopy, smoothT);
      shared.uTreeBlossom.value.copy(colA.treeBlossom).lerp(colB.treeBlossom, smoothT);
      shared.uGrassBase.value.copy(colA.grassBase).lerp(colB.grassBase, smoothT);
      shared.uGrassTip.value.copy(colA.grassTip).lerp(colB.grassTip, smoothT);
      shared.uPathColor.value.copy(colA.pathColor).lerp(colB.pathColor, smoothT);
      shared.uPetalPrimary.value.copy(colA.petalPrimary).lerp(colB.petalPrimary, smoothT);
      shared.uPetalSecondary.value.copy(colA.petalSecondary).lerp(colB.petalSecondary, smoothT);
      shared.uFlowerCore.value.copy(colA.flowerCore).lerp(colB.flowerCore, smoothT);

      shared.uMountainSeed.value =
        specA.mountainSeed + (specB.mountainSeed - specA.mountainSeed) * smoothT;
      shared.uTreeScale.value =
        specA.treeScale + (specB.treeScale - specA.treeScale) * smoothT;
      shared.uShapeFrom.value = specA.petalShapeIndex;
      shared.uShapeTo.value = specB.petalShapeIndex;
      shared.uShapeMix.value = smoothT;

      // Update 3D perspective approach of each Project's Horizon Title along the center path!
      const visibleLandmarkMeshes: THREE.Mesh[] = [];
      const ptrEase = 1 - Math.exp(-5.5 * dt);
      smoothMouseX += (mouseX - smoothMouseX) * ptrEase;
      smoothMouseY += (mouseY - smoothMouseY) * ptrEase;

      for (const lm of projectLandmarks) {
        // rel > 0 means project is ahead in the distance; rel == 0 means arrived at station; rel < 0 means walking past it
        const rel = lm.stationNum - smoothStation;
        if (Math.abs(rel) > 0.85) {
          lm.mesh.visible = false;
          lm.mat.opacity = 0;
          continue;
        }

        lm.mesh.visible = true;
        // Approaches smoothly from z = -19.5 (far horizon mist) -> z = -8.5 (at station) -> z = -1.5 (gliding past)
        const worldZ = -8.5 - rel * 13.0;
        const fadeInFromHorizon = 1 - Math.min(1, Math.max(0, (rel - 0.12) / 0.68));
        const fadeOutNearCamera = 1 - Math.min(1, Math.max(0, (-rel - 0.12) / 0.52));
        const alpha = Math.max(0, Math.min(1, fadeInFromHorizon * fadeOutNearCamera));

        lm.mat.opacity = alpha * alpha;
        lm.mesh.position.set(
          Math.sin(worldZ * 0.17) * 0.45 + smoothMouseX * 0.14,
          1.62 + Math.sin(shared.uTime.value * 0.9 + lm.stationNum) * 0.015 - (1 - alpha) * 0.16,
          worldZ
        );
        lm.mesh.scale.setScalar(titleResponsiveScale);

        if (alpha > 0.35) {
          visibleLandmarkMeshes.push(lm.mesh);
        }
      }

      // Camera gentle walking cadence along center garden path
      shared.uPointerActive.value +=
        (pointerActiveTarget - shared.uPointerActive.value) * ptrEase;

      const pathCamX = Math.sin(5.4 * 0.17) * 0.22;
      const walkBob =
        Math.sin(shared.uWalkTravel.value * 1.45) * 0.022 * Math.min(1, walkSpeed);
      camera.position.set(
        pathCamX + smoothMouseX * 0.82,
        1.56 - smoothMouseY * 0.34 + walkBob,
        5.4
      );
      camera.lookAt(smoothMouseX * 0.3, 1.18 - smoothMouseY * 0.18, -12.0);

      // Raycast meadow ground parting & clickable horizon title landmarks
      if (pointerActiveTarget > 0.5 && !modalOpenRef.current) {
        raycaster.setFromCamera(pointerNdc, camera);
        if (raycaster.ray.intersectPlane(groundPlane, groundHit)) {
          if (groundHit.z < 5.0 && groundHit.z > -22.0) {
            shared.uPointerGround.value.lerp(
              new THREE.Vector2(groundHit.x, groundHit.z),
              0.35
            );
          }
        }
        const hits =
          visibleLandmarkMeshes.length > 0
            ? raycaster.intersectObjects(visibleLandmarkMeshes, false)
            : [];
        const hitIdx =
          hits.length > 0
            ? (hits[0].object.userData.projectIdx as number)
            : null;
        if (hitIdx !== hoveredProjectIdx) {
          hoveredProjectIdx = hitIdx;
          document.body.style.cursor = hitIdx !== null ? "pointer" : "";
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
      unmounted = true;
      if (rafId) cancelAnimationFrame(rafId);
      document.body.style.cursor = "";
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibility);
      disposables.forEach((d) => d.dispose());
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}
