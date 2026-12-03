import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { VOXEL_SCALE } from './voxelTypes';

export function islandWarp(angle: number): number {
  return (
    1 +
    0.15 * Math.sin(angle * 2 + 0.55) +
    0.09 * Math.cos(angle * 3 - 0.85) +
    0.05 * Math.sin(angle * 5 + 1.35)
  );
}

export function getOrganicNormRadius(x: number, z: number, radius: number): number {
  const angle = Math.atan2(z, x);
  const w = islandWarp(angle);
  return Math.hypot(x, z) / (Math.max(4, radius) * w);
}

/**
 * Elevação suave cartoon:
 * - Platô gramado (rn <= 0.72): -0.45 a -0.41
 * - Praia seca construível (0.72..0.96): desce levemente de -0.45 a -0.52 para os blocos assentarem bem
 * - Orla submersa (0.96..1.28): mergulha abaixo do nível da água (-0.78) até o fundo -1.62
 */
export function getIslandHeightAt(x: number, z: number, radius: number): number {
  const rn = getOrganicNormRadius(x, z, radius);
  if (rn <= 0.72) {
    const t = rn / 0.72;
    return -0.45 + (1 - t * t) * 0.04;
  }
  if (rn <= 0.96) {
    const u = (rn - 0.72) / (0.96 - 0.72);
    return -0.45 - u * 0.08;
  }
  if (rn <= 1.28) {
    const u = (rn - 0.96) / (1.28 - 0.96);
    const smooth = u * u * (3 - 2 * u);
    return -0.53 - smooth * 1.1;
  }
  return -1.63;
}

function seededNoise(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

interface TuftSpot {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  scale: number;
}

export interface IslandVisualHandle {
  group: THREE.Group;
  terrainMesh: THREE.Mesh;
  surfaceCanvas: HTMLCanvasElement;
  surfaceTexture: THREE.CanvasTexture;
  palmCrowns: THREE.Group[];
  grassTufts: THREE.InstancedMesh | null;
  tuftSpots: TuftSpot[];
  palmBases: { x: number; z: number }[];
  radius: number;
  span: number;
}

/** Cria geometria de tufinho cartoon com 3 lâminas pontudas e gradiente vertex color */
function createPointedGrassClusterGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];

  const baseCol = new THREE.Color('#3b9c1f');
  const midCol = new THREE.Color('#65d42e');
  const tipCol = new THREE.Color('#aaf748');

  const blades = [
    { yaw: 0, tilt: 0.32, h: 0.52, w: 0.14 },
    { yaw: 2.1, tilt: 0.44, h: 0.44, w: 0.12 },
    { yaw: 4.2, tilt: 0.25, h: 0.58, w: 0.13 },
  ];

  const pushTri = (
    a: THREE.Vector3,
    b: THREE.Vector3,
    c: THREE.Vector3,
    ca: THREE.Color,
    cb: THREE.Color,
    cc: THREE.Color
  ) => {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    colors.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b);
  };

  for (const bl of blades) {
    const cosY = Math.cos(bl.yaw);
    const sinY = Math.sin(bl.yaw);
    const rot = (vx: number, vy: number, vz: number) =>
      new THREE.Vector3(vx * cosY - vz * sinY, vy, vx * sinY + vz * cosY);

    const hw = bl.w * 0.5;
    const midY = bl.h * 0.55;
    const midZ = bl.tilt * 0.35;
    const tipZ = bl.tilt;

    const pL0 = rot(-hw, 0, 0);
    const pR0 = rot(hw, 0, 0);
    const pL1 = rot(-hw * 0.55, midY, midZ);
    const pR1 = rot(hw * 0.55, midY, midZ);
    const pTip = rot(0, bl.h, tipZ);

    pushTri(pL0, pR0, pR1, baseCol, baseCol, midCol);
    pushTri(pL0, pR1, pL1, baseCol, midCol, midCol);
    pushTri(pL1, pR1, pTip, midCol, midCol, tipCol);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function paintIslandCanvas(
  canvas: HTMLCanvasElement,
  radius: number,
  span: number,
  dirtStamps: { x: number; z: number }[],
  palmBases: { x: number; z: number }[]
) {
  const size = canvas.width;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let py = 0; py < size; py++) {
    const wz = (py / (size - 1) - 0.5) * span;
    for (let px = 0; px < size; px++) {
      const wx = (px / (size - 1) - 0.5) * span;
      const angle = Math.atan2(wz, wx);
      const rn = Math.hypot(wx, wz) / (radius * islandWarp(angle));
      const n1 = seededNoise(Math.floor(px * 0.5), Math.floor(py * 0.5));

      // Borda dentada estilo desenho animado ("pontinhas" verdes sobre a areia)
      const toothWave = Math.abs(((angle * 28) / Math.PI) % 2 - 1);
      const grassEdge = 0.70 + toothWave * 0.055 + Math.sin(angle * 13) * 0.02;

      let r = 255;
      let g = 210;
      let b = 74;

      if (rn < grassEdge) {
        // Grama cartoon limpa com destaque solar central + aro sombreado suave
        const dome = Math.max(0, 1 - rn / 0.72);
        const aoRim = rn > grassEdge - 0.06 ? 0.86 : 1.0;
        r = Math.round((86 + dome * 38 + (n1 - 0.5) * 6) * aoRim);
        g = Math.round((198 + dome * 28 + (n1 - 0.5) * 8) * aoRim);
        b = Math.round((44 + dome * 12) * aoRim);
      } else if (rn < 0.94) {
        // Areia dourada cartoon vibrante com sombra leve na transição da grama (AO)
        const nearGrassAO = rn < grassEdge + 0.035 ? 0.9 : 1.0;
        const shoreT = (rn - grassEdge) / Math.max(0.05, 0.94 - grassEdge);
        r = Math.round((255 - shoreT * 16 + (n1 - 0.5) * 6) * nearGrassAO);
        g = Math.round((212 - shoreT * 30 + (n1 - 0.5) * 6) * nearGrassAO);
        b = Math.round((76 - shoreT * 14) * nearGrassAO);
      } else if (rn < 1.12) {
        // Faixa de areia molhada dourado-âmbar junto às ondinhas
        const wetT = (rn - 0.94) / 0.18;
        r = Math.round(234 - wetT * 36);
        g = Math.round(168 - wetT * 34);
        b = Math.round(62 - wetT * 12);
      } else {
        // Fundo arenoso raso azulado sob a água turquesa
        r = 165;
        g = 152;
        b = 98;
      }

      const idx = (py * size + px) * 4;
      d[idx] = Math.max(0, Math.min(255, r));
      d[idx + 1] = Math.max(0, Math.min(255, g));
      d[idx + 2] = Math.max(0, Math.min(255, b));
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Sombra suave de oclusão ambiente embaixo dos coqueiros
  for (const pb of palmBases) {
    const cx = (pb.x / span + 0.5) * size;
    const cy = (pb.z / span + 0.5) * size;
    const radPx = Math.max(10, (1.1 / span) * size);
    const grad = ctx.createRadialGradient(cx, cy, radPx * 0.1, cx, cy, radPx);
    grad.addColorStop(0, 'rgba(20, 40, 12, 0.45)');
    grad.addColorStop(1, 'rgba(20, 40, 12, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radPx, 0, Math.PI * 2);
    ctx.fill();
  }

  // Manchas de terra afundada + oclusão de contato onde blocos pisam na grama
  for (const stamp of dirtStamps) {
    const wx = stamp.x * VOXEL_SCALE;
    const wz = stamp.z * VOXEL_SCALE;
    const cx = (wx / span + 0.5) * size;
    const cy = (wz / span + 0.5) * size;
    const radPx = Math.max(6, ((VOXEL_SCALE * 1.42) / span) * size);

    const grad = ctx.createRadialGradient(cx, cy, radPx * 0.12, cx, cy, radPx);
    grad.addColorStop(0, 'rgba(66, 38, 18, 0.96)');
    grad.addColorStop(0.55, 'rgba(116, 69, 36, 0.92)');
    grad.addColorStop(0.84, 'rgba(54, 42, 18, 0.42)');
    grad.addColorStop(1, 'rgba(54, 42, 18, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radPx, 0, Math.PI * 2);
    ctx.fill();
  }
}

function createPalmTree(height: number, leanX: number, leanZ: number): {
  treeGroup: THREE.Group;
  crownGroup: THREE.Group;
} {
  const treeGroup = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({
    color: '#784824',
    roughness: 0.84,
    metalness: 0.02,
  });

  const segments = 7;
  let curX = 0;
  let curY = 0;
  let curZ = 0;
  const segH = height / segments;

  for (let i = 0; i < segments; i++) {
    const t = i / segments;
    const rBottom = 0.27 * (1 - t * 0.55);
    const rTop = 0.27 * (1 - (t + 1 / segments) * 0.55);
    const segGeo = new THREE.CylinderGeometry(rTop, rBottom, segH * 1.12, 8);
    const seg = new THREE.Mesh(segGeo, trunkMat);
    const bend = Math.sin(t * Math.PI * 0.85);
    const stepX = (leanX * (0.4 + bend)) / segments;
    const stepZ = (leanZ * (0.4 + bend)) / segments;

    seg.position.set(curX + stepX * 0.5, curY + segH * 0.5, curZ + stepZ * 0.5);
    seg.rotation.z = -stepX * 0.45;
    seg.rotation.x = stepZ * 0.45;
    seg.castShadow = true;
    seg.receiveShadow = true;
    treeGroup.add(seg);

    curX += stepX;
    curY += segH;
    curZ += stepZ;
  }

  const crownGroup = new THREE.Group();
  crownGroup.position.set(curX, curY, curZ);

  const coconutMat = new THREE.MeshStandardMaterial({ color: '#4d2e16', roughness: 0.78 });
  const cocoGeo = new THREE.SphereGeometry(0.18, 8, 8);
  for (let c = 0; c < 3; c++) {
    const a = (c / 3) * Math.PI * 2;
    const coco = new THREE.Mesh(cocoGeo, coconutMat);
    coco.position.set(Math.cos(a) * 0.22, -0.14, Math.sin(a) * 0.22);
    coco.castShadow = true;
    crownGroup.add(coco);
  }

  const leafMat = new THREE.MeshStandardMaterial({
    color: '#52c42d',
    roughness: 0.62,
    side: THREE.DoubleSide,
  });
  const leafGeo = new THREE.BoxGeometry(0.46, 0.06, 1.9);
  leafGeo.translate(0, 0, 0.9);

  const leafCount = 7;
  for (let l = 0; l < leafCount; l++) {
    const yaw = (l / leafCount) * Math.PI * 2 + 0.25;
    const frondPivot = new THREE.Group();
    frondPivot.rotation.y = yaw;

    const innerLeaf = new THREE.Mesh(leafGeo, leafMat);
    innerLeaf.rotation.x = 0.22 + (l % 2) * 0.14;
    innerLeaf.castShadow = true;
    innerLeaf.receiveShadow = true;

    const tipGeo = new THREE.ConeGeometry(0.24, 1.25, 4);
    tipGeo.rotateX(Math.PI / 2);
    tipGeo.scale(1, 0.18, 1);
    tipGeo.translate(0, 0, 0.58);
    const tipLeaf = new THREE.Mesh(tipGeo, leafMat);
    tipLeaf.position.set(0, 0, 1.75);
    tipLeaf.rotation.x = 0.45;
    tipLeaf.castShadow = true;
    innerLeaf.add(tipLeaf);

    frondPivot.add(innerLeaf);
    crownGroup.add(frondPivot);
  }

  treeGroup.add(crownGroup);
  return { treeGroup, crownGroup };
}

function updateGrassInstancesVisibility(
  grassMesh: THREE.InstancedMesh | null,
  spots: TuftSpot[],
  dirtStamps: { x: number; z: number }[]
) {
  if (!grassMesh) return;
  const dummy = new THREE.Object3D();
  const clearRadius = VOXEL_SCALE * 1.15;

  let count = 0;
  for (const s of spots) {
    const crushed = dirtStamps.some((d) => {
      const dx = d.x * VOXEL_SCALE - s.x;
      const dz = d.z * VOXEL_SCALE - s.z;
      return dx * dx + dz * dz < clearRadius * clearRadius;
    });
    if (crushed) continue;

    dummy.position.set(s.x, s.y, s.z);
    dummy.rotation.set(s.rx, s.ry, s.rz);
    dummy.scale.setScalar(s.scale);
    dummy.updateMatrix();
    grassMesh.setMatrixAt(count, dummy.matrix);
    count++;
  }
  grassMesh.count = count;
  grassMesh.instanceMatrix.needsUpdate = true;
}

export function buildOrganicIslandHandle(
  radius: number,
  dirtStamps: { x: number; z: number }[] = []
): IslandVisualHandle {
  const safeR = Math.max(6, radius);
  const span = safeR * 3.1;

  const group = new THREE.Group();

  // 1. Malha orgânica suave da ilha
  const geo = new THREE.PlaneGeometry(span, span, 92, 92);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    pos.setY(i, getIslandHeightAt(vx, vz, safeR));
  }
  geo.computeVertexNormals();

  // Coordenadas das bases das palmeiras para oclusão na textura
  const palmConfigs = [
    { angle: -2.25, rn: 0.62, h: 5.8, lx: 1.5, lz: -0.7 },
    { angle: -1.86, rn: 0.60, h: 4.8, lx: -1.15, lz: -0.85 },
  ];
  const palmBases = palmConfigs.map((cfg) => {
    const rw = cfg.rn * safeR * islandWarp(cfg.angle);
    return { x: Math.cos(cfg.angle) * rw, z: Math.sin(cfg.angle) * rw };
  });

  const surfaceCanvas = document.createElement('canvas');
  surfaceCanvas.width = 512;
  surfaceCanvas.height = 512;
  paintIslandCanvas(surfaceCanvas, safeR, span, dirtStamps, palmBases);

  const surfaceTexture = new THREE.CanvasTexture(surfaceCanvas);
  surfaceTexture.colorSpace = THREE.SRGBColorSpace;
  surfaceTexture.minFilter = THREE.LinearMipmapLinearFilter;
  surfaceTexture.magFilter = THREE.LinearFilter;

  const terrainMat = new THREE.MeshStandardMaterial({
    map: surfaceTexture,
    roughness: 0.88,
    metalness: 0.01,
  });

  const terrainMesh = new THREE.Mesh(geo, terrainMat);
  terrainMesh.receiveShadow = true;
  terrainMesh.castShadow = true;
  group.add(terrainMesh);

  // 2. Gramas com pontinhas (anéis densos na borda + tufos espalhados no gramado)
  const tuftSpots: TuftSpot[] = [];
  const rimCount = Math.min(240, Math.round(safeR * 18));
  for (let i = 0; i < rimCount; i++) {
    const a = (i / rimCount) * Math.PI * 2 + seededNoise(i, 3) * 0.14;
    const rn = 0.63 + seededNoise(i, 11) * 0.11;
    const rw = rn * safeR * islandWarp(a);
    const tx = Math.cos(a) * rw;
    const tz = Math.sin(a) * rw;
    tuftSpots.push({
      x: tx,
      y: getIslandHeightAt(tx, tz, safeR) - 0.03,
      z: tz,
      rx: (seededNoise(i, 15) - 0.5) * 0.35,
      ry: -a + (seededNoise(i, 19) - 0.5) * 0.7,
      rz: (seededNoise(i, 23) - 0.5) * 0.35,
      scale: 0.72 + seededNoise(i, 29) * 0.58,
    });
  }

  // Tufinhos macios pelo topo verde (afastam automaticamente quando bloco cobre!)
  const innerCount = Math.min(140, Math.round(safeR * 11));
  for (let i = 0; i < innerCount; i++) {
    const a = seededNoise(i, 41) * Math.PI * 2;
    const rn = 0.14 + Math.sqrt(seededNoise(i, 47)) * 0.48;
    const rw = rn * safeR * islandWarp(a);
    const tx = Math.cos(a) * rw;
    const tz = Math.sin(a) * rw;
    tuftSpots.push({
      x: tx,
      y: getIslandHeightAt(tx, tz, safeR) - 0.02,
      z: tz,
      rx: (seededNoise(i, 53) - 0.5) * 0.25,
      ry: seededNoise(i, 59) * Math.PI * 2,
      rz: (seededNoise(i, 61) - 0.5) * 0.25,
      scale: 0.48 + seededNoise(i, 67) * 0.38,
    });
  }

  const grassGeo = createPointedGrassClusterGeometry();
  const grassMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.76,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const grassTufts = new THREE.InstancedMesh(grassGeo, grassMat, tuftSpots.length);
  grassTufts.castShadow = true;
  grassTufts.receiveShadow = true;
  updateGrassInstancesVisibility(grassTufts, tuftSpots, dirtStamps);
  group.add(grassTufts);

  // 3. Coqueiros tropicais curvos na colina traseira
  const palmCrowns: THREE.Group[] = [];
  palmConfigs.forEach((cfg, idx) => {
    const pb = palmBases[idx];
    const py = getIslandHeightAt(pb.x, pb.z, safeR) - 0.05;
    const { treeGroup, crownGroup } = createPalmTree(cfg.h, cfg.lx, cfg.lz);
    treeGroup.position.set(pb.x, py, pb.z);
    group.add(treeGroup);
    palmCrowns.push(crownGroup);
  });

  // 4. Pedrinhas suaves na beira da praia
  const rockMat = new THREE.MeshStandardMaterial({ color: '#7e8894', roughness: 0.9 });
  const rockGeo = new THREE.DodecahedronGeometry(0.42, 1);
  for (let r = 0; r < 5; r++) {
    const a = 0.65 + r * 1.25;
    const rw = 0.89 * safeR * islandWarp(a);
    const rx = Math.cos(a) * rw;
    const rz = Math.sin(a) * rw;
    const rock = new THREE.Mesh(rockGeo, rockMat);
    rock.position.set(rx, getIslandHeightAt(rx, rz, safeR) - 0.04, rz);
    rock.scale.set(1.1 + (r % 2) * 0.35, 0.52, 0.9);
    rock.rotation.y = r * 1.1;
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);
  }

  return {
    group,
    terrainMesh,
    surfaceCanvas,
    surfaceTexture,
    palmCrowns,
    grassTufts,
    tuftSpots,
    palmBases,
    radius: safeR,
    span,
  };
}

export function refreshIslandDirtTexture(
  handle: IslandVisualHandle,
  dirtStamps: { x: number; z: number }[]
) {
  paintIslandCanvas(handle.surfaceCanvas, handle.radius, handle.span, dirtStamps, handle.palmBases);
  handle.surfaceTexture.needsUpdate = true;
  updateGrassInstancesVisibility(handle.grassTufts, handle.tuftSpots, dirtStamps);
}

export function disposeOrganicIslandHandle(handle: IslandVisualHandle | null) {
  if (!handle) return;
  handle.surfaceTexture.dispose();
  handle.group.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
      obj.geometry?.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material?.dispose();
      }
    }
  });
}

export interface CartoonOceanSystem {
  group: THREE.Group;
  reflector: Reflector;
  waveMesh: THREE.Mesh;
  uniforms: {
    uTime: { value: number };
    uIslandRadius: { value: number };
    uShallowColor: { value: THREE.Color };
    uDeepColor: { value: THREE.Color };
    uFoamColor: { value: THREE.Color };
    uSunColor: { value: THREE.Color };
    uSunDir: { value: THREE.Vector3 };
  };
  dispose: () => void;
}

/**
 * Oceano Cartoon Translúcido + Ondinhas Animadas nas Bordas da Praia + Reflexo Planar Real!
 */
export function createCartoonOceanSystem(
  islandRadius: number,
  reflectionSize = 512
): CartoonOceanSystem {
  const group = new THREE.Group();

  const mirrorGeo = new THREE.PlaneGeometry(260, 260);
  const reflector = new Reflector(mirrorGeo, {
    clipBias: 0.003,
    textureWidth: reflectionSize,
    textureHeight: reflectionSize,
    color: 0x3b96b8,
  });
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.y = -0.82;
  group.add(reflector);

  const uniforms = {
    uTime: { value: 0 },
    uIslandRadius: { value: islandRadius },
    uShallowColor: { value: new THREE.Color('#47e7f2') },
    uDeepColor: { value: new THREE.Color('#1276c4') },
    uFoamColor: { value: new THREE.Color('#ffffff') },
    uSunColor: { value: new THREE.Color('#fff5d6') },
    uSunDir: { value: new THREE.Vector3(0.5, 0.7, 0.5).normalize() },
  };

  const waveGeo = new THREE.PlaneGeometry(260, 260);
  const waveMat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uIslandRadius;
      uniform vec3 uShallowColor;
      uniform vec3 uDeepColor;
      uniform vec3 uFoamColor;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      varying vec3 vWorldPos;

      float getWarp(float a) {
        return 1.0
          + 0.15 * sin(a * 2.0 + 0.55)
          + 0.09 * cos(a * 3.0 - 0.85)
          + 0.05 * sin(a * 5.0 + 1.35);
      }

      void main() {
        float angle = atan(vWorldPos.z, vWorldPos.x);
        float warp = getWarp(angle);
        float rn = length(vWorldPos.xz) / (max(4.0, uIslandRadius) * warp);
        float shore = rn - 0.99;

        // Lagoa turquesa rasa perto da praia -> azul cartoon fundo
        float shallowFactor = 1.0 - smoothstep(0.0, 0.42, shore);
        vec3 baseWater = mix(uDeepColor, uShallowColor, shallowFactor);

        // Bandas suaves estilizadas cartoon na água
        float ripple = sin(vWorldPos.x * 0.7 + vWorldPos.z * 0.55 + uTime * 1.45)
                     * cos(vWorldPos.x * 0.45 - vWorldPos.z * 0.65 - uTime * 1.1);
        float toonBand = smoothstep(0.32, 0.48, ripple);
        baseWater = mix(baseWater, uShallowColor * 1.08, toonBand * 0.16);

        // Sistema de ONDINHAS animadas nas bordas da praia!
        float wobble = sin(angle * 12.0 + uTime * 1.3) * 0.014 + cos(angle * 7.0 - uTime * 0.9) * 0.01;
        float distShore = shore + wobble;

        // Onda principal beijando a areia
        float wave1Phase = fract(distShore * 6.5 - uTime * 0.48);
        float waveZone = 1.0 - smoothstep(0.0, 0.24, max(0.0, distShore));
        float crest1 = smoothstep(0.72, 0.88, wave1Phase) * (1.0 - smoothstep(0.92, 1.0, wave1Phase));
        float innerFoam = (1.0 - smoothstep(0.0, 0.042, abs(distShore - 0.012 - sin(uTime * 2.1 + angle * 5.0) * 0.012)));

        float foamMask = clamp((crest1 * 0.85 + innerFoam * 0.95) * waveZone, 0.0, 1.0);
        vec3 color = mix(baseWater, uFoamColor, foamMask);

        // Brilhos cartoon suaves do sol na água
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        vec3 halfDir = normalize(uSunDir + viewDir);
        float spec = pow(max(0.0, dot(vec3(0.0, 1.0, 0.0), halfDir)), 42.0);
        color += uSunColor * smoothstep(0.25, 0.75, spec) * 0.45;

        // Distância suave no horizonte
        float horizonFade = smoothstep(75.0, 128.0, length(vWorldPos.xz));
        color = mix(color, uDeepColor * 0.88, horizonFade * 0.55);

        // Opacidade equilibrada para deixar o reflexo planar da ilha e construções aparecer!
        float alpha = mix(0.68, 0.94, foamMask);
        gl_FragColor = vec4(color, alpha);
      }
    `,
  });

  const waveMesh = new THREE.Mesh(waveGeo, waveMat);
  waveMesh.rotation.x = -Math.PI / 2;
  waveMesh.position.y = -0.78;
  group.add(waveMesh);

  return {
    group,
    reflector,
    waveMesh,
    uniforms,
    dispose: () => {
      mirrorGeo.dispose();
      reflector.dispose();
      waveGeo.dispose();
      waveMat.dispose();
    },
  };
}
