import {
  VOXEL_SCALE,
  Vec3,
  VoxelCell,
  VoxelMaterialKind,
  VoxelSceneData,
  cloneScene,
  voxelKey,
} from './voxelTypes';
import { getOrganicNormRadius } from './voxelIslandMesh';

const PART_COLORS = ['#f5c258', '#60a5fa', '#4ade80', '#f472b6', '#c084fc', '#fb923c', '#38bdf8', '#f87171'];

const DEFAULT_MAT_COLORS: Record<VoxelMaterialKind, string> = {
  block: '#f5c258',
  grass: '#58ac42',
  dirt: '#784c2e',
  sand: '#e8cf8a',
  stone: '#8b939c',
  wood: '#9c6334',
  glass: '#a5f3fc',
  custom: '#ffffff',
};

/** Converte grama abaixo de um bloco recém-colocado em terra afundada (tanto no terreno orgânico quanto em blocos) */
function sinkGrassBelow(scene: VoxelSceneData, x: number, y: number, z: number): boolean {
  let changed = false;
  const belowKey = voxelKey(x, y - 1, z);
  const below = scene.voxels[belowKey];
  if (below && below.material === 'grass') {
    below.material = 'dirt';
    below.color = DEFAULT_MAT_COLORS.dirt;
    changed = true;
  }

  // Terreno orgânico da ilha: ao encostar bloco no nível y ≈ 0 dentro da grama, marca terra batida
  if (Math.abs(y) <= 0.3) {
    const radius = scene.islandRadius || 10.5;
    if (getOrganicNormRadius(x * VOXEL_SCALE, z * VOXEL_SCALE, radius) <= 0.78) {
      const sx = Math.round(x * 2) / 2;
      const sz = Math.round(z * 2) / 2;
      if (!scene.dirtStamps) scene.dirtStamps = [];
      const exists = scene.dirtStamps.some(
        (d) => Math.abs(d.x - sx) < 0.25 && Math.abs(d.z - sz) < 0.25
      );
      if (!exists) {
        scene.dirtStamps.push({ x: sx, z: sz });
        changed = true;
      }
    }
  }
  return changed;
}

export function addVoxelWithDepth(
  scene: VoxelSceneData,
  start: Vec3,
  normal: Vec3,
  depth: number,
  color: string,
  partId: string,
  mirrorX: boolean,
  material: VoxelMaterialKind = 'block',
  textureId?: string,
  scale = 1
): { scene: VoxelSceneData; sunkGrass: boolean } {
  const next = cloneScene(scene);
  const part = next.parts.find((p) => p.id === partId) || next.parts[0];
  if (!part) return { scene: next, sunkGrass: false };

  let sunkGrass = false;
  const steps = Math.max(1, Math.min(8, Math.round(depth)));
  const stepUnit = scale;

  for (let i = 0; i < steps; i++) {
    const lx = start.x + normal.x * i * stepUnit;
    const ly = Math.max(0, start.y + normal.y * i * stepUnit);
    const lz = start.z + normal.z * i * stepUnit;
    const k = voxelKey(lx, ly, lz);
    next.voxels[k] = {
      x: Math.round(lx * 4) / 4,
      y: Math.round(ly * 4) / 4,
      z: Math.round(lz * 4) / 4,
      color,
      partId: part.id,
      material: textureId ? 'custom' : material,
      scale,
      textureId,
    };
    if (scale >= 1 && sinkGrassBelow(next, lx, ly, lz)) {
      sunkGrass = true;
    }

    if (mirrorX) {
      const mx = -lx;
      const mk = voxelKey(mx, ly, lz);
      next.voxels[mk] = {
        x: Math.round(mx * 4) / 4,
        y: Math.round(ly * 4) / 4,
        z: Math.round(lz * 4) / 4,
        color,
        partId: part.id,
        material: textureId ? 'custom' : material,
        scale,
        textureId,
      };
      if (scale >= 1 && sinkGrassBelow(next, mx, ly, lz)) {
        sunkGrass = true;
      }
    }
  }
  return { scene: next, sunkGrass };
}

export function eraseVoxelAt(
  scene: VoxelSceneData,
  key: string,
  mirrorX: boolean
): VoxelSceneData {
  const next = cloneScene(scene);
  const v = next.voxels[key];
  if (!v) return next;
  delete next.voxels[key];
  if (mirrorX) {
    const mk = voxelKey(-v.x, v.y, v.z);
    delete next.voxels[mk];
  }
  return next;
}

export function paintVoxelAt(
  scene: VoxelSceneData,
  key: string,
  color: string,
  mirrorX: boolean,
  material?: VoxelMaterialKind,
  textureId?: string
): VoxelSceneData {
  const next = cloneScene(scene);
  const v = next.voxels[key];
  if (!v) return next;
  v.color = color;
  if (textureId) {
    v.textureId = textureId;
    v.material = 'custom';
  } else if (material) {
    v.material = material;
    v.textureId = undefined;
  }
  if (mirrorX) {
    const mv = next.voxels[voxelKey(-v.x, v.y, v.z)];
    if (mv) {
      mv.color = color;
      if (textureId) {
        mv.textureId = textureId;
        mv.material = 'custom';
      } else if (material) {
        mv.material = material;
        mv.textureId = undefined;
      }
    }
  }
  return next;
}

export function selectContiguousFace(
  scene: VoxelSceneData,
  startKey: string,
  normal: Vec3
): string[] {
  const start = scene.voxels[startKey];
  if (!start) return [];
  const step = start.scale || 1;
  const nx = Math.round(normal.x);
  const ny = Math.round(normal.y);
  const nz = Math.round(normal.z);

  const tangents: Vec3[] = [];
  if (nx === 0) tangents.push({ x: step, y: 0, z: 0 }, { x: -step, y: 0, z: 0 });
  if (ny === 0) tangents.push({ x: 0, y: step, z: 0 }, { x: 0, y: -step, z: 0 });
  if (nz === 0) tangents.push({ x: 0, y: 0, z: step }, { x: 0, y: 0, z: -step });

  const visited = new Set<string>([startKey]);
  const queue: VoxelCell[] = [start];
  const out: string[] = [startKey];

  while (queue.length > 0 && out.length < 500) {
    const cur = queue.shift()!;
    for (const t of tangents) {
      const tx = cur.x + t.x;
      const ty = cur.y + t.y;
      const tz = cur.z + t.z;
      const tk = voxelKey(tx, ty, tz);
      if (visited.has(tk)) continue;
      const nb = scene.voxels[tk];
      if (!nb || nb.partId !== start.partId) continue;
      const frontKey = voxelKey(tx + nx * step, ty + ny * step, tz + nz * step);
      if (scene.voxels[frontKey]) continue;
      visited.add(tk);
      out.push(tk);
      queue.push(nb);
    }
  }
  return out;
}

export function selectByColor(scene: VoxelSceneData, startKey: string): string[] {
  const start = scene.voxels[startKey];
  if (!start) return [];
  return Object.entries(scene.voxels)
    .filter(([, v]) => v.color.toLowerCase() === start.color.toLowerCase() && v.partId === start.partId)
    .map(([k]) => k);
}

export function selectByPart(scene: VoxelSceneData, partId: string): string[] {
  return Object.entries(scene.voxels)
    .filter(([, v]) => v.partId === partId)
    .map(([k]) => k);
}

export function stretchSelection(
  scene: VoxelSceneData,
  selectedKeys: string[],
  normal: Vec3
): { scene: VoxelSceneData; nextSelection: string[]; sunkGrass: boolean } {
  const next = cloneScene(scene);
  const nx = Math.round(normal.x);
  const ny = Math.round(normal.y);
  const nz = Math.round(normal.z);
  const newSel: string[] = [];
  let sunkGrass = false;

  for (const key of selectedKeys) {
    const v = scene.voxels[key];
    if (!v) continue;
    const step = v.scale || 1;
    const tx = v.x + nx * step;
    const ty = Math.max(-1, v.y + ny * step);
    const tz = v.z + nz * step;
    const tk = voxelKey(tx, ty, tz);
    next.voxels[tk] = { ...v, x: tx, y: ty, z: tz };
    if (step >= 1 && sinkGrassBelow(next, tx, ty, tz)) sunkGrass = true;
    newSel.push(tk);
  }
  return { scene: next, nextSelection: Array.from(new Set(newSel)), sunkGrass };
}

export function sinkSelection(
  scene: VoxelSceneData,
  selectedKeys: string[],
  normal: Vec3
): { scene: VoxelSceneData; nextSelection: string[] } {
  const next = cloneScene(scene);
  const nx = Math.round(normal.x);
  const ny = Math.round(normal.y);
  const nz = Math.round(normal.z);
  const selSet = new Set(selectedKeys);
  const nextSel: string[] = [];

  for (const key of selectedKeys) {
    const v = scene.voxels[key];
    if (!v) continue;
    const step = v.scale || 1;
    delete next.voxels[key];
    const backKey = voxelKey(v.x - nx * step, v.y - ny * step, v.z - nz * step);
    if (!selSet.has(backKey) && next.voxels[backKey]) {
      nextSel.push(backKey);
    }
  }
  return { scene: next, nextSelection: Array.from(new Set(nextSel)) };
}

export function moveSelection(
  scene: VoxelSceneData,
  selectedKeys: string[],
  delta: Vec3
): { scene: VoxelSceneData; nextSelection: string[] } {
  const next = cloneScene(scene);
  const moved: VoxelCell[] = [];
  for (const k of selectedKeys) {
    const v = next.voxels[k];
    if (!v) continue;
    moved.push({ ...v });
    delete next.voxels[k];
  }
  const nextSel: string[] = [];
  for (const v of moved) {
    const nx = v.x + delta.x;
    const ny = Math.max(-1, v.y + delta.y);
    const nz = v.z + delta.z;
    const nk = voxelKey(nx, ny, nz);
    next.voxels[nk] = { ...v, x: nx, y: ny, z: nz };
    nextSel.push(nk);
  }
  return { scene: next, nextSelection: nextSel };
}

export function duplicateSelection(
  scene: VoxelSceneData,
  selectedKeys: string[],
  delta: Vec3
): { scene: VoxelSceneData; nextSelection: string[] } {
  const next = cloneScene(scene);
  const nextSel: string[] = [];
  for (const k of selectedKeys) {
    const v = scene.voxels[k];
    if (!v) continue;
    const nx = v.x + delta.x;
    const ny = Math.max(-1, v.y + delta.y);
    const nz = v.z + delta.z;
    const nk = voxelKey(nx, ny, nz);
    next.voxels[nk] = { ...v, x: nx, y: ny, z: nz };
    if ((v.scale || 1) >= 1) sinkGrassBelow(next, nx, ny, nz);
    nextSel.push(nk);
  }
  return { scene: next, nextSelection: nextSel };
}

export function paintSelection(
  scene: VoxelSceneData,
  selectedKeys: string[],
  color: string,
  material?: VoxelMaterialKind,
  textureId?: string
): VoxelSceneData {
  const next = cloneScene(scene);
  for (const k of selectedKeys) {
    const cell = next.voxels[k];
    if (!cell) continue;
    cell.color = color;
    if (textureId) {
      cell.textureId = textureId;
      cell.material = 'custom';
    } else if (material) {
      cell.material = material;
      cell.textureId = undefined;
    }
  }
  return next;
}

export function deleteSelection(
  scene: VoxelSceneData,
  selectedKeys: string[]
): VoxelSceneData {
  const next = cloneScene(scene);
  for (const k of selectedKeys) delete next.voxels[k];
  return next;
}

/**
 * ABRIR / SUBDIVIDIR BLOCO:
 * - 'split8': divide blocos 1x1x1 selecionados em 8 micro-blocos 0.5x0.5x0.5 editáveis!
 * - 'open_box': abre o bloco em micro-voxels removendo a metade superior frontal (efeito caixa aberta / janela / nicho)!
 */
export function openBlockSubdivide(
  scene: VoxelSceneData,
  selectedKeys: string[],
  mode: 'split8' | 'open_box' = 'split8'
): { scene: VoxelSceneData; nextSelection: string[]; convertedCount: number } {
  const next = cloneScene(scene);
  const nextSel: string[] = [];
  let convertedCount = 0;

  for (const k of selectedKeys) {
    const v = next.voxels[k];
    if (!v) continue;
    const curScale = v.scale || 1;
    if (curScale <= 0.5) {
      nextSel.push(k);
      continue;
    }
    delete next.voxels[k];
    convertedCount++;
    const offsets = [-0.25, 0.25];
    for (const ox of offsets) {
      for (const oy of offsets) {
        for (const oz of offsets) {
          // 'open_box' carves open upper-front right cavity / bowl look
          if (mode === 'open_box' && oy > 0 && oz > 0) continue;
          const nx = v.x + ox;
          const ny = v.y + oy;
          const nz = v.z + oz;
          const mk = voxelKey(nx, ny, nz);
          next.voxels[mk] = {
            ...v,
            x: nx,
            y: ny,
            z: nz,
            scale: 0.5,
          };
          nextSel.push(mk);
        }
      }
    }
  }
  return { scene: next, nextSelection: nextSel, convertedCount };
}

/**
 * ESCAVAR INTERIOR (OCO): remove blocos totalmente cercados dentro da área selecionada,
 * deixando apenas a casca externa para criar casas/salas/armaduras ocas!
 */
export function hollowSelection(
  scene: VoxelSceneData,
  selectedKeys: string[]
): { scene: VoxelSceneData; nextSelection: string[]; removedCount: number } {
  const next = cloneScene(scene);
  const selSet = new Set(selectedKeys);
  const toDelete: string[] = [];

  for (const k of selectedKeys) {
    const v = scene.voxels[k];
    if (!v) continue;
    const step = v.scale || 1;
    const dirs = [
      [step, 0, 0], [-step, 0, 0],
      [0, step, 0], [0, -step, 0],
      [0, 0, step], [0, 0, -step],
    ];
    const surrounded = dirs.every(([dx, dy, dz]) => {
      const nk = voxelKey(v.x + dx, v.y + dy, v.z + dz);
      return selSet.has(nk) || Boolean(scene.voxels[nk]);
    });
    if (surrounded) toDelete.push(k);
  }

  for (const dk of toDelete) delete next.voxels[dk];
  const kept = selectedKeys.filter((k) => Boolean(next.voxels[k]));
  return { scene: next, nextSelection: kept, removedCount: toDelete.length };
}

/**
 * CORTAR AO MEIO (FATIA): remove os blocos da metade da área voltada para `+normal`!
 */
export function sliceCutSelection(
  scene: VoxelSceneData,
  selectedKeys: string[],
  normal: Vec3
): { scene: VoxelSceneData; nextSelection: string[]; cutCount: number } {
  const next = cloneScene(scene);
  const cells = selectedKeys.map((k) => ({ k, v: scene.voxels[k] })).filter((x) => Boolean(x.v));
  if (cells.length <= 1) return { scene: next, nextSelection: selectedKeys, cutCount: 0 };

  const axis: 'x' | 'y' | 'z' =
    Math.abs(normal.x) >= Math.abs(normal.y) && Math.abs(normal.x) >= Math.abs(normal.z)
      ? 'x'
      : Math.abs(normal.y) >= Math.abs(normal.z)
      ? 'y'
      : 'z';
  const sign = normal[axis] >= 0 ? 1 : -1;

  let minV = Infinity, maxV = -Infinity;
  for (const { v } of cells) {
    if (v[axis] < minV) minV = v[axis];
    if (v[axis] > maxV) maxV = v[axis];
  }
  const mid = (minV + maxV) * 0.5;
  let cutCount = 0;
  const kept: string[] = [];

  for (const { k, v } of cells) {
    const remove = sign > 0 ? v[axis] > mid : v[axis] < mid;
    if (remove) {
      delete next.voxels[k];
      cutCount++;
    } else {
      kept.push(k);
    }
  }
  return { scene: next, nextSelection: kept, cutCount };
}

export function separateSelectionToPart(
  scene: VoxelSceneData,
  selectedKeys: string[],
  customName?: string
): { scene: VoxelSceneData; newPartId: string } {
  const next = cloneScene(scene);
  const newPartId = `part_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
  const idx = next.parts.length;
  next.parts.push({
    id: newPartId,
    name: customName || `Peça ${idx + 1}`,
    visible: true,
    offset: { x: 0, y: 0, z: 0 },
    colorTag: PART_COLORS[idx % PART_COLORS.length],
  });
  for (const k of selectedKeys) {
    if (next.voxels[k]) {
      next.voxels[k].partId = newPartId;
    }
  }
  return { scene: next, newPartId };
}

export function mergeAllParts(scene: VoxelSceneData): VoxelSceneData {
  const next = cloneScene(scene);
  const basePart = next.parts[0] || {
    id: 'part_base',
    name: 'Corpo Principal',
    visible: true,
    offset: { x: 0, y: 0, z: 0 },
    colorTag: PART_COLORS[0],
  };
  const offsetMap = new Map(next.parts.map((p) => [p.id, p.offset]));
  const mergedVoxels: Record<string, VoxelCell> = {};
  for (const v of Object.values(next.voxels)) {
    const off = offsetMap.get(v.partId) || { x: 0, y: 0, z: 0 };
    const nx = Math.round((v.x + off.x) * 4) / 4;
    const ny = Math.max(-1, Math.round((v.y + off.y) * 4) / 4);
    const nz = Math.round((v.z + off.z) * 4) / 4;
    mergedVoxels[voxelKey(nx, ny, nz)] = { ...v, x: nx, y: ny, z: nz, partId: basePart.id };
  }
  return {
    name: next.name,
    islandRadius: next.islandRadius,
    textures: next.textures,
    parts: [{ ...basePart, offset: { x: 0, y: 0, z: 0 } }],
    voxels: mergedVoxels,
  };
}
