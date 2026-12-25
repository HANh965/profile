import * as THREE from "three";
import type { FlowerMorphology, SpecimenMorphology } from "@/data/portfolio";
import { GARDEN_COLORS } from "@/lib/gardenTextures";

export interface PetalHinge {
  pivot: THREE.Group;
  restTilt: number;
  openTilt: number;
}

export interface GenerativeSpecimenInstance {
  root: THREE.Group;
  headGroup: THREE.Group;
  hitMesh: THREE.Mesh;
  petals: PetalHinge[];
  outlineMat: THREE.LineBasicMaterial;
  headLocalY: number;
  dispose: () => void;
}

interface CurvedPetalAsset {
  meshGeo: THREE.BufferGeometry;
  lineGeo: THREE.BufferGeometry;
  dispose: () => void;
}

/**
 * Builds a procedural 3D curved paper-origami petal (mesh + crisp rim & midrib lines).
 * Base sits at (0, 0, 0) and extends along +Y up to `length`, curving slightly along +Z.
 */
function createCurvedPetalAsset(
  length: number,
  width: number,
  curl: number,
  cup: number,
  sharpness = 1.0
): CurvedPetalAsset {
  const rows = 7;
  const cols = 4; // -1, -0.33, +0.33, +1 across width
  const positions: number[] = [];
  const indices: number[] = [];

  const gridPt = (r: number, c: number): [number, number, number] => {
    const v = r / rows; // 0..1 from base to tip
    const u = (c / cols) * 2 - 1; // -1..1 left to right
    const profile = Math.sin(Math.pow(v, sharpness * 0.85) * Math.PI);
    const halfW = width * 0.5 * profile;
    const x = u * halfW;
    const y = v * length;
    const z = curl * v * v * length - cup * (u * u) * profile * width * 0.38;
    return [x, y, z];
  };

  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      const [x, y, z] = gridPt(r, c);
      positions.push(x, y, z);
    }
  }

  const stride = cols + 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * stride + c;
      const b = a + 1;
      const d = (r + 1) * stride + c;
      const e = d + 1;
      indices.push(a, b, e, a, e, d);
    }
  }

  const meshGeo = new THREE.BufferGeometry();
  meshGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  meshGeo.setIndex(indices);
  meshGeo.computeVertexNormals();

  // Crisp perimeter outline + central midrib crease
  const lineVerts: number[] = [];
  for (let r = 0; r < rows; r++) {
    const pL0 = gridPt(r, 0);
    const pL1 = gridPt(r + 1, 0);
    lineVerts.push(...pL0, ...pL1);

    const pR0 = gridPt(r, cols);
    const pR1 = gridPt(r + 1, cols);
    lineVerts.push(...pR0, ...pR1);

    // Midrib along center column (cols / 2 = 2)
    if (r < rows - 1) {
      const pM0 = gridPt(r, 2);
      const pM1 = gridPt(r + 1, 2);
      lineVerts.push(...pM0, ...pM1);
    }
  }

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(lineVerts, 3)
  );

  return {
    meshGeo,
    lineGeo,
    dispose: () => {
      meshGeo.dispose();
      lineGeo.dispose();
    },
  };
}

function createStakePlaque(
  indexCode: string,
  outlineMat: THREE.LineBasicMaterial
): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();

  const canvas = document.createElement("canvas");
  canvas.width = 160;
  canvas.height = 96;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = GARDEN_COLORS.surface;
  ctx.fillRect(0, 0, 160, 96);
  ctx.strokeStyle = GARDEN_COLORS.line;
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 6, 148, 84);
  ctx.fillStyle = GARDEN_COLORS.ink;
  ctx.font = '600 34px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(indexCode, 80, 50);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const plaqueGeo = new THREE.PlaneGeometry(0.42, 0.25);
  const plaqueMat = new THREE.MeshBasicMaterial({
    map: tex,
    side: THREE.DoubleSide,
  });
  const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
  plaque.position.set(0, 0.44, 0);
  plaque.rotation.x = -0.22;

  const pinVerts = new Float32Array([
    0, 0, 0, 0, 0.32, 0,
    -0.21, 0.315, 0.025, 0.21, 0.315, 0.025,
  ]);
  const pinGeo = new THREE.BufferGeometry();
  pinGeo.setAttribute("position", new THREE.BufferAttribute(pinVerts, 3));
  const pin = new THREE.LineSegments(pinGeo, outlineMat);

  group.add(plaque, pin);

  return {
    group,
    dispose: () => {
      tex.dispose();
      plaqueGeo.dispose();
      plaqueMat.dispose();
      pinGeo.dispose();
    },
  };
}

function buildCurvedStem(
  height: number,
  leanX: number,
  leanZ: number,
  outlineMat: THREE.LineBasicMaterial,
  sepalAsset: CurvedPetalAsset,
  sepalMat: THREE.MeshBasicMaterial
): {
  group: THREE.Group;
  topPoint: THREE.Vector3;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(leanX * 0.35, height * 0.38, leanZ * 0.35),
    new THREE.Vector3(leanX * 0.85, height * 0.74, leanZ * 0.75),
    new THREE.Vector3(leanX, height, leanZ),
  ]);

  // Slender faceted paper stem tube (4 radial segments = crisp paper origami stalk)
  const tubeGeo = new THREE.TubeGeometry(curve, 14, 0.022, 4, false);
  const tubeMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(GARDEN_COLORS.accent),
  });
  const stemMesh = new THREE.Mesh(tubeGeo, tubeMat);
  group.add(stemMesh);

  // Pair of stem leaves along the stalk
  for (let i = 0; i < 2; i++) {
    const t = 0.32 + i * 0.26;
    const pt = curve.getPointAt(t);
    const leafPivot = new THREE.Group();
    leafPivot.position.copy(pt);
    leafPivot.rotation.y = i === 0 ? 0.65 : -2.35;
    leafPivot.rotation.x = 0.78;
    const leafMesh = new THREE.Mesh(sepalAsset.meshGeo, sepalMat);
    const leafLine = new THREE.LineSegments(sepalAsset.lineGeo, outlineMat);
    leafPivot.scale.setScalar(0.82 - i * 0.14);
    leafPivot.add(leafMesh, leafLine);
    group.add(leafPivot);
  }

  return {
    group,
    topPoint: curve.getPointAt(1),
    dispose: () => {
      tubeGeo.dispose();
      tubeMat.dispose();
    },
  };
}

function addPetalRing(
  parent: THREE.Group,
  petals: PetalHinge[],
  asset: CurvedPetalAsset,
  fillMat: THREE.MeshBasicMaterial,
  outlineMat: THREE.LineBasicMaterial,
  count: number,
  angleOffset: number,
  restTilt: number,
  openTilt: number,
  yOffset = 0,
  scale = 1
) {
  for (let i = 0; i < count; i++) {
    const yaw = angleOffset + (i / count) * Math.PI * 2;
    const yawHolder = new THREE.Group();
    yawHolder.position.y = yOffset;
    yawHolder.rotation.y = yaw;

    const hinge = new THREE.Group();
    hinge.rotation.x = restTilt;
    hinge.scale.setScalar(scale);

    const mesh = new THREE.Mesh(asset.meshGeo, fillMat);
    const lines = new THREE.LineSegments(asset.lineGeo, outlineMat);
    hinge.add(mesh, lines);
    yawHolder.add(hinge);
    parent.add(yawHolder);

    petals.push({ pivot: hinge, restTilt, openTilt });
  }
}

function addStamenCluster(
  parent: THREE.Group,
  outlineMat: THREE.LineBasicMaterial,
  count: number,
  height: number,
  spread: number
): { dispose: () => void } {
  const lineVerts: number[] = [];
  const tipVerts: number[] = [];

  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const r = spread * (0.45 + (i % 2) * 0.55);
    const tx = Math.cos(a) * r;
    const tz = Math.sin(a) * r;
    const ty = height * (0.82 + (i % 3) * 0.12);
    lineVerts.push(0, 0, 0, tx, ty, tz);
    tipVerts.push(tx, ty, tz);
  }

  const lGeo = new THREE.BufferGeometry();
  lGeo.setAttribute("position", new THREE.Float32BufferAttribute(lineVerts, 3));
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.Float32BufferAttribute(tipVerts, 3));
  const pMat = new THREE.PointsMaterial({
    color: new THREE.Color(GARDEN_COLORS.accent),
    size: 0.065,
    sizeAttenuation: true,
  });

  parent.add(new THREE.LineSegments(lGeo, outlineMat), new THREE.Points(pGeo, pMat));

  return {
    dispose: () => {
      lGeo.dispose();
      pGeo.dispose();
      pMat.dispose();
    },
  };
}

/**
 * Builds one of the 4 unique Project 3D Paper-Origami Flowers.
 */
export function buildProjectFlower(
  morphology: FlowerMorphology,
  indexCode: string,
  side: "left" | "right"
): GenerativeSpecimenInstance {
  const root = new THREE.Group();
  const headGroup = new THREE.Group();
  const petals: PetalHinge[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const paperMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(GARDEN_COLORS.surface),
    side: THREE.DoubleSide,
  });
  const sageMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(GARDEN_COLORS.leaves[2]),
    side: THREE.DoubleSide,
  });
  const mossLeafMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(GARDEN_COLORS.leaves[0]),
    side: THREE.DoubleSide,
  });
  const outlineMat = new THREE.LineBasicMaterial({
    color: new THREE.Color(GARDEN_COLORS.ink2),
    transparent: true,
    opacity: 0.72,
  });
  disposables.push(paperMat, sageMat, mossLeafMat, outlineMat);

  const sepalAsset = createCurvedPetalAsset(0.62, 0.24, 0.22, 0.25, 1.0);
  disposables.push(sepalAsset);

  const sideSign = side === "left" ? 1 : -1;
  const stemHeight = 1.62;
  const stem = buildCurvedStem(
    stemHeight,
    sideSign * 0.14,
    0.06,
    outlineMat,
    sepalAsset,
    mossLeafMat
  );
  root.add(stem.group);
  disposables.push(stem);

  headGroup.position.copy(stem.topPoint);
  // Tilt bloom head gently toward the garden path visitor
  headGroup.rotation.z = -sideSign * 0.22;
  headGroup.rotation.x = 0.24;
  root.add(headGroup);

  if (morphology === "lotus") {
    // 01: Flora Architectura — Symmetric 2-tier geometric lotus bloom
    const outerPetal = createCurvedPetalAsset(0.76, 0.36, 0.24, 0.35, 1.0);
    const innerPetal = createCurvedPetalAsset(0.62, 0.28, 0.18, 0.42, 0.95);
    disposables.push(outerPetal, innerPetal);

    addPetalRing(headGroup, petals, sepalAsset, mossLeafMat, outlineMat, 6, 0, 1.18, 1.38, -0.03, 0.85);
    addPetalRing(headGroup, petals, outerPetal, sageMat, outlineMat, 8, 0, 0.68, 1.08, 0, 1.0);
    addPetalRing(headGroup, petals, innerPetal, paperMat, outlineMat, 8, Math.PI / 8, 0.34, 0.72, 0.04, 1.0);
    disposables.push(addStamenCluster(headGroup, outlineMat, 10, 0.34, 0.14));
  } else if (morphology === "thistle") {
    // 02: Carduus Custos — Angular protective bract shield around crystalline core
    const bractAsset = createCurvedPetalAsset(0.82, 0.24, -0.12, 0.55, 1.45);
    const innerShield = createCurvedPetalAsset(0.58, 0.22, 0.14, 0.48, 1.35);
    const coreGeo = new THREE.OctahedronGeometry(0.18, 0);
    const coreEdges = new THREE.EdgesGeometry(coreGeo);
    const coreMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(GARDEN_COLORS.accent),
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.position.y = 0.22;
    const coreWire = new THREE.LineSegments(coreEdges, outlineMat);
    coreWire.position.y = 0.22;
    headGroup.add(coreMesh, coreWire);
    disposables.push(bractAsset, innerShield, coreGeo, coreEdges, coreMat);

    addPetalRing(headGroup, petals, bractAsset, mossLeafMat, outlineMat, 9, 0, 0.52, 1.04, -0.02, 1.0);
    addPetalRing(headGroup, petals, innerShield, paperMat, outlineMat, 9, Math.PI / 9, 0.22, 0.68, 0.03, 1.0);
  } else if (morphology === "fibonacci") {
    // 03: Phyllotaxis Spiralis — Golden-angle 137.5° spiral bloom
    const spiralPetal = createCurvedPetalAsset(0.68, 0.26, 0.28, 0.32, 1.0);
    disposables.push(spiralPetal);
    const goldenAngle = 2.39996323; // 137.5077° in radians
    const total = 18;

    for (let i = 0; i < total; i++) {
      const t = i / (total - 1);
      const yawHolder = new THREE.Group();
      yawHolder.rotation.y = i * goldenAngle;
      yawHolder.position.y = (1 - t) * 0.12;

      const restTilt = 0.22 + t * 0.78;
      const openTilt = 0.36 + t * 0.98;
      const hinge = new THREE.Group();
      hinge.rotation.x = restTilt;
      hinge.scale.setScalar(0.58 + t * 0.52);

      const mat = i < 7 ? paperMat : i < 13 ? sageMat : mossLeafMat;
      hinge.add(
        new THREE.Mesh(spiralPetal.meshGeo, mat),
        new THREE.LineSegments(spiralPetal.lineGeo, outlineMat)
      );
      yawHolder.add(hinge);
      headGroup.add(yawHolder);
      petals.push({ pivot: hinge, restTilt, openTilt });
    }
    disposables.push(addStamenCluster(headGroup, outlineMat, 8, 0.28, 0.1));
  } else {
    // 04: Herbarium Folia — Tiered botanical cluster of 3 delicate bell blossoms
    const bellPetal = createCurvedPetalAsset(0.52, 0.25, 0.32, 0.36, 0.9);
    disposables.push(bellPetal);

    const offsets: Array<[number, number, number, number]> = [
      [0, 0.08, 0, 1.0],
      [-0.32, -0.14, 0.16, 0.82],
      [0.3, -0.22, -0.14, 0.78],
    ];
    const twigVerts: number[] = [];

    offsets.forEach(([ox, oy, oz, sc], idx) => {
      twigVerts.push(0, -0.28, 0, ox, oy, oz);
      const subFlower = new THREE.Group();
      subFlower.position.set(ox, oy, oz);
      subFlower.rotation.z = ox * -0.6;
      addPetalRing(
        subFlower,
        petals,
        bellPetal,
        idx === 0 ? paperMat : sageMat,
        outlineMat,
        5,
        idx * 0.4,
        0.46,
        0.94,
        0,
        sc
      );
      headGroup.add(subFlower);
    });

    const twigGeo = new THREE.BufferGeometry();
    twigGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(twigVerts, 3)
    );
    headGroup.add(new THREE.LineSegments(twigGeo, outlineMat));
    disposables.push(twigGeo);
    disposables.push(addStamenCluster(headGroup, outlineMat, 6, 0.26, 0.09));
  }

  // Botanical index stake beside the stem base
  const stake = createStakePlaque(indexCode, outlineMat);
  stake.group.position.set(-sideSign * 0.46, 0, 0.28);
  stake.group.rotation.y = -sideSign * 0.38;
  root.add(stake.group);
  disposables.push(stake);

  // Invisible generous sphere collider around the flower head for effortless raycasting
  const hitGeo = new THREE.SphereGeometry(0.95, 10, 10);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  hitMesh.position.y = 0.22;
  headGroup.add(hitMesh);
  disposables.push(hitGeo, hitMat);

  return {
    root,
    headGroup,
    hitMesh,
    petals,
    outlineMat,
    headLocalY: stemHeight,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

/**
 * Builds one of the 3 Glasshouse Lab Botanical Buds / Seed Pods mounted on a specimen stand.
 */
export function buildLabSpecimen(
  morphology: SpecimenMorphology,
  indexCode: string,
  side: "left" | "right"
): GenerativeSpecimenInstance {
  const root = new THREE.Group();
  const headGroup = new THREE.Group();
  const petals: PetalHinge[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const paperMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(GARDEN_COLORS.surface),
    side: THREE.DoubleSide,
  });
  const sageMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(GARDEN_COLORS.leaves[2]),
    side: THREE.DoubleSide,
  });
  const outlineMat = new THREE.LineBasicMaterial({
    color: new THREE.Color(GARDEN_COLORS.ink2),
    transparent: true,
    opacity: 0.72,
  });
  disposables.push(paperMat, sageMat, outlineMat);

  // Fine-line botanical table stand (floor y=0 up to table top y=0.92, specimen mount y=1.35)
  const tableVerts = new Float32Array([
    -0.82, 0.92, -0.34, 0.82, 0.92, -0.34,
    0.82, 0.92, -0.34, 0.82, 0.92, 0.34,
    0.82, 0.92, 0.34, -0.82, 0.92, 0.34,
    -0.82, 0.92, 0.34, -0.82, 0.92, -0.34,
    // 4 slender legs
    -0.76, 0, -0.28, -0.76, 0.92, -0.28,
    0.76, 0, -0.28, 0.76, 0.92, -0.28,
    -0.76, 0, 0.28, -0.76, 0.92, 0.28,
    0.76, 0, 0.28, 0.76, 0.92, 0.28,
    // Brass/ink specimen vertical pin
    0, 0.92, 0, 0, 1.38, 0,
  ]);
  const tableGeo = new THREE.BufferGeometry();
  tableGeo.setAttribute("position", new THREE.BufferAttribute(tableVerts, 3));
  root.add(new THREE.LineSegments(tableGeo, outlineMat));
  disposables.push(tableGeo);

  headGroup.position.set(0, 1.42, 0);
  root.add(headGroup);

  if (morphology === "prism") {
    // L01: Capsula Prisma — Unfolding 6-valved crystalline seed capsule
    const valve = createCurvedPetalAsset(0.56, 0.24, -0.08, 0.42, 1.3);
    const seedGeo = new THREE.IcosahedronGeometry(0.14, 0);
    const seedMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(GARDEN_COLORS.accent),
    });
    const seed = new THREE.Mesh(seedGeo, seedMat);
    seed.position.y = 0.24;
    headGroup.add(seed);
    disposables.push(valve, seedGeo, seedMat);
    addPetalRing(headGroup, petals, valve, paperMat, outlineMat, 6, 0, 0.24, 0.84, 0, 1.0);
  } else if (morphology === "rosebud") {
    // L02: Gemma Concentrica — Concentric layered paper bud
    const petal = createCurvedPetalAsset(0.54, 0.32, 0.26, 0.46, 0.9);
    disposables.push(petal);
    addPetalRing(headGroup, petals, petal, sageMat, outlineMat, 5, 0, 0.56, 1.02, 0, 1.0);
    addPetalRing(headGroup, petals, petal, paperMat, outlineMat, 5, 0.62, 0.28, 0.68, 0.04, 0.82);
    disposables.push(addStamenCluster(headGroup, outlineMat, 5, 0.26, 0.08));
  } else {
    // L03: Cotyledon Duplex — Twin symmetrical origami cotyledon leaves + central shoot
    const wing = createCurvedPetalAsset(0.68, 0.34, 0.32, 0.28, 0.95);
    const shoot = createCurvedPetalAsset(0.46, 0.16, 0.1, 0.35, 1.2);
    disposables.push(wing, shoot);
    addPetalRing(headGroup, petals, wing, sageMat, outlineMat, 2, 0, 0.48, 1.05, 0, 1.0);
    addPetalRing(headGroup, petals, shoot, paperMat, outlineMat, 3, Math.PI / 2, 0.18, 0.52, 0.05, 0.9);
  }

  const sideSign = side === "left" ? 1 : -1;
  const stake = createStakePlaque(indexCode, outlineMat);
  stake.group.position.set(-sideSign * 0.48, 0.92, 0.16);
  stake.group.scale.setScalar(0.82);
  root.add(stake.group);
  disposables.push(stake);

  const hitGeo = new THREE.SphereGeometry(0.78, 10, 10);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  hitMesh.position.y = 0.2;
  headGroup.add(hitMesh);
  disposables.push(hitGeo, hitMat);

  return {
    root,
    headGroup,
    hitMesh,
    petals,
    outlineMat,
    headLocalY: 1.42,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

/**
 * Updates 3D petal hinge angles smoothly according to `bloom` ∈ [0..1].
 */
export function applySpecimenBloom(
  specimen: GenerativeSpecimenInstance,
  bloom: number
) {
  for (const p of specimen.petals) {
    p.pivot.rotation.x = p.restTilt + (p.openTilt - p.restTilt) * bloom;
  }
}
