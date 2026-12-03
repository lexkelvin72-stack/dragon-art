import { VoxelCell, VoxelMaterialKind, VoxelSceneData, cloneScene, voxelKey } from './voxelTypes';

function fillBox(
  voxels: Record<string, VoxelCell>,
  x1: number,
  y1: number,
  z1: number,
  x2: number,
  y2: number,
  z2: number,
  color: string,
  partId: string,
  material: VoxelMaterialKind = 'block'
) {
  for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
    for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) {
      for (let z = Math.min(z1, z2); z <= Math.max(z1, z2); z++) {
        voxels[voxelKey(x, y, z)] = { x, y, z, color, partId, material, scale: 1 };
      }
    }
  }
}

function setVox(
  voxels: Record<string, VoxelCell>,
  x: number,
  y: number,
  z: number,
  color: string,
  partId: string,
  material: VoxelMaterialKind = 'block'
) {
  voxels[voxelKey(x, y, z)] = { x, y, z, color, partId, material, scale: 1 };
}

/** Ilha Paradisíaca 3D Orgânica (terreno suave com areia, grama, coqueiros e ondinhas!) */
export function buildIslandPreset(radius = 10.5): VoxelSceneData {
  return {
    name: 'Ilha DragonArt 3D',
    islandRadius: radius,
    dirtStamps: [],
    parts: [
      { id: 'builds', name: 'Construções', visible: true, offset: { x: 0, y: 0, z: 0 }, colorTag: '#f5c258' },
    ],
    voxels: {},
    textures: {},
  };
}

/** Aumenta a ilha orgânica suavemente sem apagar nada do que já foi construído */
export function expandIslandScene(scene: VoxelSceneData, step = 2.5): VoxelSceneData {
  const next = cloneScene(scene);
  const currentRadius = next.islandRadius || 10.5;
  next.islandRadius = Math.min(28, currentRadius + step);
  return next;
}

/** Guerreiro Pixel 3D sobre a Ilha Orgânica */
export function buildWarriorPreset(): VoxelSceneData {
  const voxels: Record<string, VoxelCell> = {};
  const parts = [
    { id: 'head', name: 'Cabeça', visible: true, offset: { x: 0, y: 0, z: 0 }, colorTag: '#f5c258' },
    { id: 'torso', name: 'Tronco & Armadura', visible: true, offset: { x: 0, y: 0, z: 0 }, colorTag: '#60a5fa' },
    { id: 'arm_l', name: 'Braço Esquerdo', visible: true, offset: { x: 0, y: 0, z: 0 }, colorTag: '#4ade80' },
    { id: 'arm_r', name: 'Braço Direito', visible: true, offset: { x: 0, y: 0, z: 0 }, colorTag: '#f472b6' },
    { id: 'legs', name: 'Pernas & Botas', visible: true, offset: { x: 0, y: 0, z: 0 }, colorTag: '#c084fc' },
    { id: 'sword', name: 'Espada Dourada', visible: true, offset: { x: 0, y: 0, z: 0 }, colorTag: '#fb923c' },
  ];

  const base = 0; // Pés direto no chão orgânico da ilha!
  fillBox(voxels, -2, base, -1, -1, base + 1, 1, '#3b2416', 'legs');
  fillBox(voxels, 1, base, -1, 2, base + 1, 1, '#3b2416', 'legs');
  fillBox(voxels, -2, base + 2, -1, -1, base + 4, 1, '#2c3e50', 'legs');
  fillBox(voxels, 1, base + 2, -1, 2, base + 4, 1, '#2c3e50', 'legs');

  fillBox(voxels, -2, base + 5, -1, 2, base + 10, 1, '#2b6cb0', 'torso');
  fillBox(voxels, -2, base + 5, -1, 2, base + 5, 1, '#5c3a21', 'torso', 'wood');
  setVox(voxels, 0, base + 5, 1, '#f5c258', 'torso');
  fillBox(voxels, -1, base + 7, 1, 1, base + 9, 1, '#cbd5e1', 'torso', 'stone');
  setVox(voxels, 0, base + 8, 1, '#f5c258', 'torso');
  fillBox(voxels, -2, base + 4, -2, 2, base + 10, -2, '#b91c1c', 'torso');

  fillBox(voxels, -4, base + 6, -1, -3, base + 10, 1, '#1e4e8c', 'arm_l');
  fillBox(voxels, -4, base + 9, -1, -3, base + 10, 1, '#94a3b8', 'arm_l', 'stone');
  fillBox(voxels, -4, base + 5, 0, -3, base + 5, 1, '#f1c27d', 'arm_l');

  fillBox(voxels, 3, base + 6, -1, 4, base + 10, 1, '#1e4e8c', 'arm_r');
  fillBox(voxels, 3, base + 9, -1, 4, base + 10, 1, '#94a3b8', 'arm_r', 'stone');
  fillBox(voxels, 3, base + 5, 0, 4, base + 5, 1, '#f1c27d', 'arm_r');

  fillBox(voxels, -2, base + 11, -2, 2, base + 14, 2, '#f1c27d', 'head');
  fillBox(voxels, -2, base + 14, -2, 2, base + 15, 2, '#4a2e1b', 'head');
  fillBox(voxels, -2, base + 11, -2, 2, base + 14, -2, '#4a2e1b', 'head');
  fillBox(voxels, -2, base + 13, 2, 2, base + 13, 2, '#c9721c', 'head');
  setVox(voxels, -1, base + 12, 2, '#111827', 'head');
  setVox(voxels, 1, base + 12, 2, '#111827', 'head');

  setVox(voxels, 4, base + 5, 2, '#5c3a21', 'sword', 'wood');
  fillBox(voxels, 3, base + 6, 2, 5, base + 6, 2, '#f5c258', 'sword');
  fillBox(voxels, 4, base + 7, 2, 4, base + 13, 2, '#e2e8f0', 'sword');
  setVox(voxels, 4, base + 14, 2, '#ffffff', 'sword');

  const dirtStamps = [
    { x: -1.5, z: 0 },
    { x: 1.5, z: 0 },
  ];

  return { name: 'Guerreiro na Ilha 3D', islandRadius: 10.5, dirtStamps, parts, voxels, textures: {} };
}

/** Dragãozinho 3D sobre a Ilha Orgânica */
export function buildDragonPreset(): VoxelSceneData {
  const voxels: Record<string, VoxelCell> = {};
  const parts = [
    { id: 'body', name: 'Corpo', visible: true, offset: { x: 0, y: 0, z: 0 }, colorTag: '#4ade80' },
    { id: 'head', name: 'Cabeça & Chifres', visible: true, offset: { x: 0, y: 0, z: 0 }, colorTag: '#f5c258' },
    { id: 'wings', name: 'Asas', visible: true, offset: { x: 0, y: 0, z: 0 }, colorTag: '#f472b6' },
    { id: 'tail', name: 'Cauda', visible: true, offset: { x: 0, y: 0, z: 0 }, colorTag: '#60a5fa' },
  ];

  const b = 0;
  fillBox(voxels, -2, b, -2, -1, b + 2, -1, '#15803d', 'body');
  fillBox(voxels, 1, b, -2, 2, b + 2, -1, '#15803d', 'body');
  fillBox(voxels, -2, b, 1, -1, b + 2, 2, '#15803d', 'body');
  fillBox(voxels, 1, b, 1, 2, b + 2, 2, '#15803d', 'body');
  fillBox(voxels, -2, b + 2, -3, 2, b + 5, 3, '#16a34a', 'body');
  fillBox(voxels, -1, b + 2, -2, 1, b + 3, 2, '#fde047', 'body');

  fillBox(voxels, -2, b + 5, 2, 2, b + 9, 6, '#22c55e', 'head');
  fillBox(voxels, -1, b + 6, 7, 1, b + 7, 8, '#16a34a', 'head');
  setVox(voxels, -2, b + 8, 5, '#fef08a', 'head');
  setVox(voxels, 2, b + 8, 5, '#fef08a', 'head');
  fillBox(voxels, -2, b + 10, 2, -2, b + 11, 2, '#f5c258', 'head');
  fillBox(voxels, 2, b + 10, 2, 2, b + 11, 2, '#f5c258', 'head');

  fillBox(voxels, -6, b + 5, -2, -3, b + 8, 0, '#dc2626', 'wings');
  fillBox(voxels, 3, b + 5, -2, 6, b + 8, 0, '#dc2626', 'wings');
  fillBox(voxels, -7, b + 7, -2, -6, b + 9, -1, '#f97316', 'wings');
  fillBox(voxels, 6, b + 7, -2, 7, b + 9, -1, '#f97316', 'wings');

  fillBox(voxels, -1, b + 3, -6, 1, b + 4, -4, '#15803d', 'tail');
  fillBox(voxels, 0, b + 4, -8, 0, b + 5, -7, '#f59e0b', 'tail');

  const dirtStamps = [
    { x: -1.5, z: -1.5 },
    { x: 1.5, z: -1.5 },
    { x: -1.5, z: 1.5 },
    { x: 1.5, z: 1.5 },
  ];

  return { name: 'Dragão na Ilha 3D', islandRadius: 10.5, dirtStamps, parts, voxels, textures: {} };
}

/** Robô Mecha 3D sobre a Ilha Orgânica */
export function buildRobotPreset(): VoxelSceneData {
  const voxels: Record<string, VoxelCell> = {};
  const parts = [
    { id: 'helmet', name: 'Capacete & Visor', visible: true, offset: { x: 0, y: 0, z: 0 }, colorTag: '#38bdf8' },
    { id: 'chest', name: 'Peitoral & Núcleo', visible: true, offset: { x: 0, y: 0, z: 0 }, colorTag: '#f5c258' },
    { id: 'arms', name: 'Braços Mecânicos', visible: true, offset: { x: 0, y: 0, z: 0 }, colorTag: '#fb923c' },
    { id: 'legs', name: 'Pernas Hidráulicas', visible: true, offset: { x: 0, y: 0, z: 0 }, colorTag: '#94a3b8' },
  ];

  const b = 0;
  fillBox(voxels, -3, b, -1, -1, b + 4, 1, '#475569', 'legs', 'stone');
  fillBox(voxels, 1, b, -1, 3, b + 4, 1, '#475569', 'legs', 'stone');
  fillBox(voxels, -3, b + 5, -2, 3, b + 10, 2, '#64748b', 'chest', 'stone');
  fillBox(voxels, -1, b + 7, 2, 1, b + 8, 2, '#38bdf8', 'chest', 'glass');
  fillBox(voxels, -5, b + 5, -1, -4, b + 10, 1, '#94a3b8', 'arms');
  fillBox(voxels, 4, b + 5, -1, 5, b + 10, 1, '#94a3b8', 'arms');
  fillBox(voxels, -2, b + 11, -2, 2, b + 14, 2, '#94a3b8', 'helmet');
  fillBox(voxels, -2, b + 12, 2, 2, b + 13, 2, '#0ea5e9', 'helmet', 'glass');
  setVox(voxels, 0, b + 15, 0, '#f5c258', 'helmet');

  const dirtStamps = [
    { x: -2, z: 0 },
    { x: 2, z: 0 },
  ];

  return { name: 'Robô na Ilha 3D', islandRadius: 10.5, dirtStamps, parts, voxels, textures: {} };
}

/** Ilha Livre Limpa */
export function buildEmptyPreset(): VoxelSceneData {
  return buildIslandPreset(10.5);
}

/** Converte desenho 2D do Editor DragonArt em modelo Voxel 3D sobre a ilha orgânica */
export function createSceneFrom2D(
  pixels: string[],
  width: number,
  height: number,
  nameOrDepth: string | number = 3,
  maybeName = 'Arte 2D em 3D'
): VoxelSceneData {
  const depth = typeof nameOrDepth === 'number' ? nameOrDepth : 3;
  const name = typeof nameOrDepth === 'string' ? nameOrDepth : maybeName;

  const voxels: Record<string, VoxelCell> = {};
  const dirtStamps: { x: number; z: number }[] = [];
  const maxDim = 24;
  const stepX = Math.max(1, Math.ceil(width / maxDim));
  const stepY = Math.max(1, Math.ceil(height / maxDim));
  const outW = Math.ceil(width / stepX);
  const outH = Math.ceil(height / stepY);
  const halfX = Math.floor(outW / 2);
  const halfZ = Math.floor(depth / 2);

  for (let py = 0; py < outH; py++) {
    for (let px = 0; px < outW; px++) {
      const col = pixels[py * stepY * width + px * stepX];
      if (!col || col === 'transparent' || col === '') continue;
      const vx = px - halfX;
      const vy = outH - 1 - py;
      for (let dz = 0; dz < depth; dz++) {
        const vz = dz - halfZ;
        voxels[voxelKey(vx, vy, vz)] = {
          x: vx,
          y: vy,
          z: vz,
          color: col.slice(0, 7),
          partId: 'art2d',
          material: 'block',
          scale: 1,
        };
        if (vy === 0) dirtStamps.push({ x: vx, z: vz });
      }
    }
  }

  return {
    name,
    islandRadius: Math.max(8, Math.ceil(outW / 2) + 3),
    dirtStamps,
    parts: [
      { id: 'art2d', name: 'Arte Extrudada 3D', visible: true, offset: { x: 0, y: 0, z: 0 }, colorTag: '#f5c258' },
    ],
    voxels,
    textures: {},
  };
}

/** Exporta o modelo Voxel 3D (inclusive micro-voxels 0.5x!) para arquivo .OBJ real */
export function exportSceneToOBJ(scene: VoxelSceneData): string {
  const lines: string[] = [`# Exportado do DragonArt Voxel 3D (${scene.name})`];
  let vOffset = 1;
  const partMap = new Map(scene.parts.map((p) => [p.id, p]));

  const faces: { dir: [number, number, number]; verts: [number, number, number][] }[] = [
    { dir: [1, 0, 0], verts: [[0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5], [0.5, -0.5, 0.5]] },
    { dir: [-1, 0, 0], verts: [[-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5], [-0.5, -0.5, -0.5]] },
    { dir: [0, 1, 0], verts: [[-0.5, 0.5, -0.5], [-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5]] },
    { dir: [0, -1, 0], verts: [[-0.5, -0.5, 0.5], [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5]] },
    { dir: [0, 0, 1], verts: [[-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]] },
    { dir: [0, 0, -1], verts: [[0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5]] },
  ];

  for (const part of scene.parts) {
    if (!part.visible) continue;
    lines.push(`o ${part.name.replace(/\s+/g, '_')}`);
    const partVoxels = Object.values(scene.voxels).filter((v) => v.partId === part.id);
    for (const v of partVoxels) {
      const sc = v.scale || 1;
      const ox = v.x + part.offset.x;
      const oy = v.y + part.offset.y;
      const oz = v.z + part.offset.z;
      for (const f of faces) {
        if (sc >= 1) {
          const nb = scene.voxels[voxelKey(v.x + f.dir[0], v.y + f.dir[1], v.z + f.dir[2])];
          if (nb && (nb.scale || 1) >= 1 && nb.partId === v.partId && partMap.get(nb.partId)?.visible) continue;
        }
        for (const [dx, dy, dz] of f.verts) {
          lines.push(`v ${(ox + dx * sc).toFixed(3)} ${(oy + dy * sc).toFixed(3)} ${(oz + dz * sc).toFixed(3)}`);
        }
        lines.push(`f ${vOffset} ${vOffset + 1} ${vOffset + 2} ${vOffset + 3}`);
        vOffset += 4;
      }
    }
  }
  return lines.join('\n');
}
