export type Vec3 = { x: number; y: number; z: number };

/** Tamanho em metros 3D de cada bloco padrão na ilha (blocos mais delicados e detalhados) */
export const VOXEL_SCALE = 0.5;
/** Altura base do platô da ilha onde os blocos de nível y=0 apoiam */
export const ISLAND_GROUND_Y = -0.45;

export type VoxelMaterialKind =
  | 'block'
  | 'grass'
  | 'dirt'
  | 'sand'
  | 'stone'
  | 'wood'
  | 'glass'
  | 'custom';

export interface VoxelTextureDef {
  id: string;
  name: string;
  size: number; // 8x8 pixel texture
  pixels: string[];
}

export interface VoxelPart {
  id: string;
  name: string;
  visible: boolean;
  offset: Vec3;
  colorTag: string;
}

export interface VoxelCell {
  x: number;
  y: number;
  z: number;
  color: string;
  partId: string;
  material?: VoxelMaterialKind;
  /** 1 for standard voxel, 0.5 for opened/subdivided micro-voxel */
  scale?: number;
  /** Custom user-painted texture id */
  textureId?: string;
}

export interface VoxelSceneData {
  name: string;
  islandRadius?: number;
  /** Coordenadas (x, z) onde blocos foram colocados na grama, deixando marca de terra */
  dirtStamps?: { x: number; z: number }[];
  parts: VoxelPart[];
  voxels: Record<string, VoxelCell>;
  textures?: Record<string, VoxelTextureDef>;
}

export type VoxelTool = 'add' | 'paint' | 'erase' | 'select' | 'eyedropper' | 'orbit';
export type VoxelSelectMode = 'box' | 'face' | 'single' | 'color' | 'part';

function fmtCoord(v: number): number {
  return Math.round(v * 4) / 4;
}

export function voxelKey(x: number, y: number, z: number): string {
  return `${fmtCoord(x)},${fmtCoord(y)},${fmtCoord(z)}`;
}

export function cloneScene(scene: VoxelSceneData): VoxelSceneData {
  const voxels: Record<string, VoxelCell> = {};
  for (const [k, v] of Object.entries(scene.voxels)) {
    voxels[k] = { ...v };
  }
  const textures: Record<string, VoxelTextureDef> = {};
  if (scene.textures) {
    for (const [tk, tv] of Object.entries(scene.textures)) {
      textures[tk] = { ...tv, pixels: [...tv.pixels] };
    }
  }
  return {
    name: scene.name,
    islandRadius: scene.islandRadius,
    dirtStamps: scene.dirtStamps ? scene.dirtStamps.map((d) => ({ ...d })) : [],
    parts: scene.parts.map((p) => ({ ...p, offset: { ...p.offset } })),
    voxels,
    textures,
  };
}
