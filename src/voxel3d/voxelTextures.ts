import * as THREE from 'three';
import type { VoxelMaterialKind, VoxelTextureDef } from './voxelTypes';

function seededRand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvasTexture(
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
  size = 64
): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d')!;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Cria textura de Oclusão Ambiente (AO) suave para bordas e cantos de cada face do bloco */
export function createBlockBevelAoTexture(size = 64): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const ny = Math.abs((y / (size - 1)) * 2 - 1);
    for (let x = 0; x < size; x++) {
      const nx = Math.abs((x / (size - 1)) * 2 - 1);
      // Suave escurecimento de contato perto das bordas e quinas (ambient occlusion)
      const edge = Math.max(nx, ny);
      const corner = Math.min(1, Math.hypot(nx, ny) * 0.72);
      const ao = Math.max(0.68, 1.0 - Math.pow(edge, 3.2) * 0.18 - Math.pow(corner, 3.0) * 0.14);
      const v = Math.round(ao * 255);
      const i = (y * size + x) * 4;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/** Injeta Oclusão Ambiente por vizinhança (contact/corner AO) via InstancedBufferAttribute aInstAO */
export function attachVoxelAoShader(
  mat: THREE.MeshStandardMaterial,
  bevelAoMap?: THREE.Texture
): THREE.MeshStandardMaterial {
  if (bevelAoMap) {
    mat.aoMap = bevelAoMap;
    mat.aoMapIntensity = 0.85;
  }
  mat.customProgramCacheKey = () => 'dragonart-voxel-ao-v1';
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute vec4 aInstAO;
varying float vVoxelAO;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
float verticalWeight = smoothstep(-0.49, 0.49, position.y);
float vertAO = mix(aInstAO.x, aInstAO.y, verticalWeight);
float cavityAO = aInstAO.z;
float rawAO = clamp(vertAO * cavityAO, 0.34, 1.0);
vVoxelAO = mix(1.0, rawAO, aInstAO.w);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying float vVoxelAO;`
      )
      .replace(
        '#include <aomap_fragment>',
        `#include <aomap_fragment>
reflectedLight.indirectDiffuse *= vVoxelAO;
reflectedLight.directDiffuse *= mix(1.0, vVoxelAO, 0.52);`
      );
  };
  return mat;
}

/** Cria mapa normal procedural animado em loop */
export function createWaterNormalsTexture(size = 256): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const hAt = (x: number, y: number) => {
    const u = (x / size) * Math.PI * 2;
    const v = (y / size) * Math.PI * 2;
    return (
      Math.sin(u * 3 + v * 2) * 0.45 +
      Math.cos(u * 5 - v * 4) * 0.3 +
      Math.sin(u * 9 + v * 7) * 0.15 +
      Math.cos(u * 13 - v * 11) * 0.1
    );
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const hL = hAt(x - 1, y);
      const hR = hAt(x + 1, y);
      const hD = hAt(x, y - 1);
      const hU = hAt(x, y + 1);
      const dx = (hL - hR) * 1.65;
      const dy = (hD - hU) * 1.65;
      const dz = 1.0;
      const len = Math.hypot(dx, dy, dz);
      const i = (y * size + x) * 4;
      data[i] = Math.round(((dx / len) * 0.5 + 0.5) * 255);
      data[i + 1] = Math.round(((dy / len) * 0.5 + 0.5) * 255);
      data[i + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/** Cria materiais estilizados com Oclusão Ambiente para cada tipo de bloco */
export function buildRealisticMaterialSet(): Record<VoxelMaterialKind, THREE.MeshStandardMaterial> {
  const bevelAoMap = createBlockBevelAoTexture(64);

  const blockTex = makeCanvasTexture((ctx, s) => {
    const r = seededRand(101);
    ctx.fillStyle = '#f8f8f8';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 4) {
      for (let x = 0; x < s; x += 4) {
        const v = Math.round(240 + r() * 14);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 4, 4);
      }
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.09)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, s - 2, s - 2);
  }, 32);

  const grassTex = makeCanvasTexture((ctx, s) => {
    const r = seededRand(202);
    ctx.fillStyle = '#5ac434';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      for (let x = 0; x < s; x += 2) {
        const pick = r();
        ctx.fillStyle =
          pick < 0.28 ? '#47aa26' : pick < 0.65 ? '#66d13d' : pick < 0.9 ? '#7de04c' : '#93ec5e';
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }, 32);

  const dirtTex = makeCanvasTexture((ctx, s) => {
    const r = seededRand(303);
    ctx.fillStyle = '#784a2a';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      for (let x = 0; x < s; x += 2) {
        const pick = r();
        ctx.fillStyle =
          pick < 0.22 ? '#5c361d' : pick < 0.68 ? '#7d4d2c' : pick < 0.9 ? '#915c36' : '#a46f48';
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }, 32);

  const sandTex = makeCanvasTexture((ctx, s) => {
    const r = seededRand(404);
    ctx.fillStyle = '#f5cf5e';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      for (let x = 0; x < s; x += 2) {
        const wave = Math.sin((x + y * 0.5) * 0.35) * 8;
        const pick = r();
        const base = pick < 0.25 ? 230 : pick < 0.7 ? 242 : 252;
        ctx.fillStyle = `rgb(${Math.min(255, base + wave)},${Math.min(255, base - 24 + wave)},${Math.max(80, base - 135 + wave)})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }, 32);

  const stoneTex = makeCanvasTexture((ctx, s) => {
    const r = seededRand(505);
    ctx.fillStyle = '#8b939c';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      for (let x = 0; x < s; x += 2) {
        const n = Math.round(120 + r() * 42);
        ctx.fillStyle = `rgb(${n},${n + 3},${n + 7})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(0, 14, s, 2);
    ctx.fillRect(14, 0, 2, 16);
    ctx.fillRect(6, 16, 2, 16);
  }, 32);

  const woodTex = makeCanvasTexture((ctx, s) => {
    const r = seededRand(606);
    ctx.fillStyle = '#9c6334';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      const shade = Math.round(r() * 24 - 12);
      ctx.fillStyle = `rgb(${152 + shade},${98 + shade},${52 + shade})`;
      ctx.fillRect(0, y, s, 2);
    }
    ctx.fillStyle = 'rgba(40,20,6,0.22)';
    ctx.fillRect(0, 15, s, 1);
    ctx.fillRect(0, 31, s, 1);
  }, 32);

  return {
    block: attachVoxelAoShader(
      new THREE.MeshStandardMaterial({ map: blockTex, bumpMap: blockTex, bumpScale: 0.02, roughness: 0.52, metalness: 0.05 }),
      bevelAoMap
    ),
    grass: attachVoxelAoShader(
      new THREE.MeshStandardMaterial({ map: grassTex, bumpMap: grassTex, bumpScale: 0.04, roughness: 0.86, metalness: 0.02 }),
      bevelAoMap
    ),
    dirt: attachVoxelAoShader(
      new THREE.MeshStandardMaterial({ map: dirtTex, bumpMap: dirtTex, bumpScale: 0.05, roughness: 0.92, metalness: 0.02 }),
      bevelAoMap
    ),
    sand: attachVoxelAoShader(
      new THREE.MeshStandardMaterial({ map: sandTex, bumpMap: sandTex, bumpScale: 0.04, roughness: 0.88, metalness: 0.02 }),
      bevelAoMap
    ),
    stone: attachVoxelAoShader(
      new THREE.MeshStandardMaterial({ map: stoneTex, bumpMap: stoneTex, bumpScale: 0.05, roughness: 0.76, metalness: 0.08 }),
      bevelAoMap
    ),
    wood: attachVoxelAoShader(
      new THREE.MeshStandardMaterial({ map: woodTex, bumpMap: woodTex, bumpScale: 0.04, roughness: 0.72, metalness: 0.04 }),
      bevelAoMap
    ),
    glass: attachVoxelAoShader(
      new THREE.MeshStandardMaterial({
        color: '#a5f3fc',
        transparent: true,
        opacity: 0.58,
        roughness: 0.12,
        metalness: 0.15,
      })
    ),
    custom: attachVoxelAoShader(
      new THREE.MeshStandardMaterial({ map: blockTex, roughness: 0.52, metalness: 0.06 }),
      bevelAoMap
    ),
  };
}

/** Constrói material Three.js nítido com AO a partir de uma textura pixelada desenhada pelo usuário */
export function buildUserPixelMaterial(def: VoxelTextureDef): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = def.size;
  cv.height = def.size;
  const ctx = cv.getContext('2d')!;
  for (let y = 0; y < def.size; y++) {
    for (let x = 0; x < def.size; x++) {
      ctx.fillStyle = def.pixels[y * def.size + x] || '#ffffff';
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const bevelAo = createBlockBevelAoTexture(64);
  return attachVoxelAoShader(
    new THREE.MeshStandardMaterial({
      map: tex,
      bumpMap: tex,
      bumpScale: 0.03,
      roughness: 0.52,
      metalness: 0.06,
    }),
    bevelAo
  );
}
