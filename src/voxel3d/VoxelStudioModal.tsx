import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Box,
  Paintbrush,
  Eraser,
  MousePointer2,
  Pipette,
  RotateCw,
  Undo2,
  Redo2,
  X,
  Plus,
  Minus,
  Eye,
  EyeOff,
  Scissors,
  Layers,
  Download,
  Camera,
  Save,
  Sparkles,
  Trash2,
  FlipHorizontal,
  ArrowUp,
  ArrowDown,
  Move,
  Combine,
  CheckSquare,
  Hand,
  SquareDashedMousePointer,
  Sun,
  Pin,
  PinOff,
  Grid2x2,
  Copy,
  ClipboardPaste,
  Maximize2,
  Volume2,
  VolumeX,
  Palette,
  Waves,
  BoxSelect,
  GripHorizontal,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  ISLAND_GROUND_Y,
  VOXEL_SCALE,
  Vec3,
  VoxelCell,
  VoxelMaterialKind,
  VoxelSceneData,
  VoxelSelectMode,
  VoxelTextureDef,
  VoxelTool,
  cloneScene,
  voxelKey,
} from './voxelTypes';
import {
  addVoxelWithDepth,
  deleteSelection,
  duplicateSelection,
  eraseVoxelAt,
  hollowSelection,
  mergeAllParts,
  moveSelection,
  openBlockSubdivide,
  paintSelection,
  paintVoxelAt,
  selectByColor,
  selectByPart,
  selectContiguousFace,
  separateSelectionToPart,
  sinkSelection,
  sliceCutSelection,
  stretchSelection,
} from './voxelOps';
import {
  buildDragonPreset,
  buildEmptyPreset,
  buildIslandPreset,
  buildRobotPreset,
  buildWarriorPreset,
  createSceneFrom2D,
  expandIslandScene,
  exportSceneToOBJ,
} from './voxelPresets';
import {
  buildRealisticMaterialSet,
  buildUserPixelMaterial,
} from './voxelTextures';
import {
  buildOrganicIslandHandle,
  createCartoonOceanSystem,
  disposeOrganicIslandHandle,
  getIslandHeightAt,
  getOrganicNormRadius,
  refreshIslandDirtTexture,
  type CartoonOceanSystem,
  type IslandVisualHandle,
} from './voxelIslandMesh';
import { BlockTexturePainterModal } from './BlockTexturePainterModal';
import { voxelAudio } from './voxelAudio';
import { useFluidDrag } from '../utils/useFluidDrag';

// Paleta expandida de 48 cores realistas e vibrantes
const VOXEL_PALETTE = [
  // Neutros e Metais
  '#ffffff', '#e2e8f0', '#94a3b8', '#475569', '#1e293b', '#0f172a',
  // Tons de Pele e Areia
  '#fde6cd', '#f6c89f', '#d99b66', '#a86b3e', '#6f4225', '#3b2114',
  // Amarelos, Ouro e Fogo
  '#fef08a', '#facc15', '#f5c258', '#f59e0b', '#ea580c', '#c2410c',
  // Vermelhos e Rosas
  '#fca5a5', '#ef4444', '#dc2626', '#991b1b', '#f472b6', '#db2777',
  // Roxos e Místicos
  '#e9d5ff', '#c084fc', '#9333ea', '#6b21a8', '#6366f1', '#4338ca',
  // Azuis Oceano e Céu
  '#bae6fd', '#38bdf8', '#0ea5e9', '#2563eb', '#1d4ed8', '#1e3a8a',
  // Verdes Natureza e Folhagem
  '#bef264', '#84cc16', '#4ade80', '#22c55e', '#15803d', '#065f46',
  // Turquesas e Pedras Preciosas
  '#99f6e4', '#2dd4bf', '#14b8a6', '#0d9488', '#d97706', '#78350f',
];

const MATERIAL_CHOICES: {
  id: VoxelMaterialKind;
  label: string;
  swatch: string;
  defaultColor: string;
}[] = [
  { id: 'block', label: 'Bloco', swatch: '#f5c258', defaultColor: '#f5c258' },
  { id: 'grass', label: 'Grama', swatch: '#3da34d', defaultColor: '#3da34d' },
  { id: 'dirt', label: 'Terra', swatch: '#7c4e2d', defaultColor: '#7c4e2d' },
  { id: 'sand', label: 'Areia', swatch: '#e5cd90', defaultColor: '#e5cd90' },
  { id: 'stone', label: 'Pedra', swatch: '#788496', defaultColor: '#788496' },
  { id: 'wood', label: 'Madeira', swatch: '#925d33', defaultColor: '#925d33' },
  { id: 'glass', label: 'Vidro', swatch: '#93c5fd', defaultColor: '#93c5fd' },
];

const SAVED_VOXEL_KEY = 'dragonart_voxel_saved_v1';

interface BucketEntry {
  key: string;
  cell: VoxelCell;
  localPos: Vec3;
  worldPos: Vec3;
  scale: number;
}

interface ClipboardItem {
  dx: number;
  dy: number;
  dz: number;
  cell: VoxelCell;
}

interface VoxelStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Optional 2D drawing pixels from Editor to extrude directly into 3D */
  source2D?: { pixels: string[]; width: number; height: number; name: string } | null;
  initialPreset?: 'warrior' | 'dragon' | 'robot' | 'empty' | 'island' | null;
}

function getLightingProfile(sunTime: number) {
  // 0..22 Amanhecer, 22..65 Dia Ensolarado, 65..84 Por do Sol, 84..100 Noite Estrelada
  const t = Math.max(0, Math.min(100, sunTime)) / 100;
  // Angle along arc: t=0.1 -> east horizon, t=0.5 -> high noon, t=0.82 -> west horizon, t=0.95 -> moon
  const isNight = t > 0.84;
  const dayT = isNight ? 0.5 : t / 0.84;
  const elevationAngle = Math.sin(dayT * Math.PI) * 1.18 + 0.14;
  const azimuthAngle = -1.25 + dayT * 2.5;

  const dist = 56;
  const sunX = Math.sin(azimuthAngle) * Math.cos(elevationAngle) * dist;
  const sunY = Math.max(8, Math.sin(elevationAngle) * dist);
  const sunZ = Math.cos(azimuthAngle) * Math.cos(elevationAngle) * dist;

  if (isNight) {
    return {
      sunPos: new THREE.Vector3(-18, 36, 22),
      skyColor: new THREE.Color('#0b1633'),
      fogColor: new THREE.Color('#0f1f42'),
      sunColor: new THREE.Color('#b8d4ff'),
      sunIntensity: 0.72,
      hemiSky: new THREE.Color('#415a96'),
      hemiGround: new THREE.Color('#132033'),
      hemiIntensity: 0.58,
      waterShallow: new THREE.Color('#18619e'),
      waterDeep: new THREE.Color('#061c38'),
      waterFoam: new THREE.Color('#9ec5ff'),
      waterSunColor: new THREE.Color('#9ec5ff'),
      cloudColor: new THREE.Color('#526488'),
      label: 'Noite',
    };
  }

  if (t < 0.22) {
    // Amanhecer
    return {
      sunPos: new THREE.Vector3(sunX, sunY, sunZ),
      skyColor: new THREE.Color('#f7b28b').lerp(new THREE.Color('#74b9eb'), t / 0.22),
      fogColor: new THREE.Color('#f9c6a3').lerp(new THREE.Color('#a8d8f8'), t / 0.22),
      sunColor: new THREE.Color('#ffd3a6'),
      sunIntensity: 1.45,
      hemiSky: new THREE.Color('#ffe2c6'),
      hemiGround: new THREE.Color('#3b4e43'),
      hemiIntensity: 0.78,
      waterShallow: new THREE.Color('#47e7e8').lerp(new THREE.Color('#64f0f5'), 0.25),
      waterDeep: new THREE.Color('#1363a8'),
      waterFoam: new THREE.Color('#fff1e6'),
      waterSunColor: new THREE.Color('#ffcca3'),
      cloudColor: new THREE.Color('#ffe8db'),
      label: 'Amanhecer',
    };
  }

  if (t > 0.65) {
    // Pôr do sol dourado
    const f = Math.min(1, (t - 0.65) / 0.19);
    return {
      sunPos: new THREE.Vector3(sunX, sunY, sunZ),
      skyColor: new THREE.Color('#6ec0f5').lerp(new THREE.Color('#f9734f'), f),
      fogColor: new THREE.Color('#a5dcfa').lerp(new THREE.Color('#f59e6c'), f),
      sunColor: new THREE.Color('#fff1d0').lerp(new THREE.Color('#ff8c42'), f),
      sunIntensity: 1.85 - f * 0.45,
      hemiSky: new THREE.Color('#d8efff').lerp(new THREE.Color('#ffb076'), f),
      hemiGround: new THREE.Color('#3e4a38'),
      hemiIntensity: 0.85 - f * 0.15,
      waterShallow: new THREE.Color('#47e7f2').lerp(new THREE.Color('#2ba3b5'), f),
      waterDeep: new THREE.Color('#1276c4').lerp(new THREE.Color('#0c4178'), f),
      waterFoam: new THREE.Color('#ffffff').lerp(new THREE.Color('#ffd9c2'), f),
      waterSunColor: new THREE.Color('#fff0c2').lerp(new THREE.Color('#ff8e47'), f),
      cloudColor: new THREE.Color('#ffffff').lerp(new THREE.Color('#ffbf96'), f),
      label: 'Pôr do Sol',
    };
  }

  // Dia ensolarado cartoon vibrante
  return {
    sunPos: new THREE.Vector3(sunX, sunY, sunZ),
    skyColor: new THREE.Color('#6dc2f7'),
    fogColor: new THREE.Color('#9cd8fa'),
    sunColor: new THREE.Color('#fff8ea'),
    sunIntensity: 1.95,
    hemiSky: new THREE.Color('#d6f0ff'),
    hemiGround: new THREE.Color('#475c3c'),
    hemiIntensity: 0.92,
    waterShallow: new THREE.Color('#4beaf5'),
    waterDeep: new THREE.Color('#1377c9'),
    waterFoam: new THREE.Color('#ffffff'),
    waterSunColor: new THREE.Color('#fff5d6'),
    cloudColor: new THREE.Color('#ffffff'),
    label: 'Dia Solar',
  };
}

function computeVoxelCornerAO(
  voxels: Record<string, VoxelCell>,
  cell: VoxelCell
): [number, number, number] {
  const s = cell.scale || 1;
  const has = (dx: number, dy: number, dz: number) =>
    Boolean(voxels[voxelKey(cell.x + dx * s, cell.y + dy * s, cell.z + dz * s)]);

  let sideCount = 0;
  if (has(-1, 0, 0)) sideCount++;
  if (has(1, 0, 0)) sideCount++;
  if (has(0, 0, -1)) sideCount++;
  if (has(0, 0, 1)) sideCount++;

  let bottomOcc = cell.y <= 0.25 ? 0.24 : 0;
  for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    if (has(dx, -1, dz)) bottomOcc += 0.13;
  }
  if (has(0, -1, 0)) bottomOcc += 0.08;

  let topOcc = 0;
  for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    if (has(dx, 1, dz)) topOcc += 0.14;
  }

  const bottomAO = Math.max(0.42, 1.0 - bottomOcc);
  const topAO = Math.max(0.55, 1.0 - topOcc);
  const cavityAO = Math.max(0.60, 1.0 - sideCount * 0.085);
  return [bottomAO, topAO, cavityAO];
}

export const VoxelStudioModal: React.FC<VoxelStudioModalProps> = ({
  isOpen,
  onClose,
  source2D = null,
  initialPreset = null,
}) => {
  const [sceneData, setSceneData] = useState<VoxelSceneData>(() => buildIslandPreset(10.5));
  const [undoStack, setUndoStack] = useState<VoxelSceneData[]>([]);
  const [redoStack, setRedoStack] = useState<VoxelSceneData[]>([]);

  const [tool, setTool] = useState<VoxelTool>('add');
  const [selectMode, setSelectMode] = useState<VoxelSelectMode>('box');
  const [dragDrawMode, setDragDrawMode] = useState<boolean>(true);
  const [marqueeBox, setMarqueeBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null);

  const [color, setColor] = useState('#f5c258');
  const [activeMaterial, setActiveMaterial] = useState<VoxelMaterialKind>('block');
  const [activeTextureId, setActiveTextureId] = useState<string | undefined>(undefined);
  const [depth, setDepth] = useState(1);
  const [mirrorX, setMirrorX] = useState(false);
  const [activePartId, setActivePartId] = useState<string>('builds');
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [activeNormal, setActiveNormal] = useState<Vec3>({ x: 0, y: 1, z: 0 });
  const [clipboard, setClipboard] = useState<ClipboardItem[]>([]);

  // Environment & UI HUD states
  const [sunTime, setSunTime] = useState(40); // 40 = dia ensolarado com sombras definidas
  const [showOcean, setShowOcean] = useState(true);
  const [aoEnabled, setAoEnabled] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [explodeFactor, setExplodeFactor] = useState(0);
  const [soundMuted, setSoundMuted] = useState(() => voxelAudio.isMuted());
  const [texturePainterOpen, setTexturePainterOpen] = useState(false);

  // Clean Floating & Pinnable HUD states
  const [hudPinned, setHudPinned] = useState(true);
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [hudTab, setHudTab] = useState<'build' | 'colors' | 'world'>('build');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [savedList, setSavedList] = useState<(VoxelSceneData & { id?: string })[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_VOXEL_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Zero-lag GPU drag for floating HUD when unpinned
  const {
    panelRef: hudPanelRef,
    isDragging: isHudDragging,
    startDrag: startHudDrag,
    resetPosition: resetHudPos,
  } = useFluidDrag<HTMLDivElement>({
    initialPos: { x: 0, y: 0 },
    syncKey: hudPinned ? 'pinned' : 'floating',
    threshold: 3,
    keepHeaderVisibleMargin: 48,
  });

  // Refs for Three.js scene
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const threeSceneRef = useRef<THREE.Scene | null>(null);
  const voxelGroupRef = useRef<THREE.Group | null>(null);
  const islandHandleRef = useRef<IslandVisualHandle | null>(null);
  const selectionMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const hoverMeshRef = useRef<THREE.Mesh | null>(null);
  const checkerTileRef = useRef<THREE.Mesh | null>(null);
  const oceanSystemRef = useRef<CartoonOceanSystem | null>(null);
  const seabedMeshRef = useRef<THREE.Mesh | null>(null);
  const cloudsGroupRef = useRef<THREE.Group | null>(null);
  const sunMeshRef = useRef<THREE.Mesh | null>(null);
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);

  const unitBoxGeoRef = useRef<THREE.BoxGeometry | null>(null);
  const selectBoxGeoRef = useRef<THREE.BoxGeometry | null>(null);
  const materialsRef = useRef<Record<VoxelMaterialKind, THREE.MeshStandardMaterial> | null>(null);
  const customMatCacheRef = useRef<Map<string, THREE.MeshStandardMaterial>>(new Map());
  const visibleEntriesRef = useRef<BucketEntry[]>([]);

  // Latest React state in ref for Three pointer handler
  const stateRef = useRef({
    sceneData,
    tool,
    selectMode,
    dragDrawMode,
    color,
    activeMaterial,
    activeTextureId,
    depth,
    mirrorX,
    activePartId,
    selectedKeys,
    sunTime,
    showOcean,
    autoRotate,
  });
  stateRef.current = {
    sceneData,
    tool,
    selectMode,
    dragDrawMode,
    color,
    activeMaterial,
    activeTextureId,
    depth,
    mirrorX,
    activePartId,
    selectedKeys,
    sunTime,
    showOcean,
    autoRotate,
  };

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2500);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // Reset / load preset when modal opens
  useEffect(() => {
    if (!isOpen) return;
    let initial: VoxelSceneData;
    if (source2D && source2D.pixels.length > 0) {
      initial = createSceneFrom2D(source2D.pixels, source2D.width, source2D.height, source2D.name);
      showToast(`"${source2D.name}" colocado na Ilha 3D!`);
    } else if (initialPreset === 'warrior') {
      initial = buildWarriorPreset();
    } else if (initialPreset === 'dragon') {
      initial = buildDragonPreset();
    } else if (initialPreset === 'robot') {
      initial = buildRobotPreset();
    } else if (initialPreset === 'empty') {
      initial = buildEmptyPreset();
    } else {
      initial = buildIslandPreset(10.5);
    }
    setSceneData(initial);
    setUndoStack([]);
    setRedoStack([]);
    setSelectedKeys([]);
    setExplodeFactor(0);
    setActivePartId(initial.parts[initial.parts.length - 1]?.id || 'build');
  }, [isOpen, source2D, initialPreset, showToast]);

  const commitScene = useCallback((nextScene: VoxelSceneData, label?: string) => {
    setUndoStack((prev) => [...prev.slice(-39), cloneScene(stateRef.current.sceneData)]);
    setRedoStack([]);
    setSceneData(nextScene);
    if (label) showToast(label);
  }, [showToast]);

  const handleUndo = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setRedoStack((r) => [...r, cloneScene(stateRef.current.sceneData)]);
      setSceneData(last);
      setSelectedKeys([]);
      voxelAudio.playSculpt();
      showToast('Desfeito');
      return prev.slice(0, -1);
    });
  }, [showToast]);

  const handleRedo = useCallback(() => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const next = prev[prev.length - 1];
      setUndoStack((u) => [...u, cloneScene(stateRef.current.sceneData)]);
      setSceneData(next);
      setSelectedKeys([]);
      voxelAudio.playSculpt();
      showToast('Refeito');
      return prev.slice(0, -1);
    });
  }, [showToast]);

  // Synchronize custom texture materials cache
  useEffect(() => {
    const cache = customMatCacheRef.current;
    const textures = Object.values(sceneData.textures || {}) as VoxelTextureDef[];
    const activeIds = new Set(textures.map((t) => t.id));
    for (const [id, mat] of cache.entries()) {
      if (!activeIds.has(id)) {
        mat.map?.dispose();
        mat.dispose();
        cache.delete(id);
      }
    }
    for (const tex of textures) {
      if (!cache.has(tex.id)) {
        cache.set(tex.id, buildUserPixelMaterial(tex));
      }
    }
  }, [sceneData.textures]);

  // Three.js scene initialization (Ocean Water + Shadows + Clouds + Sun + Raycast)
  useEffect(() => {
    if (!isOpen) return;
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const prof = getLightingProfile(stateRef.current.sunTime);
    scene.background = prof.skyColor.clone();
    scene.fog = new THREE.FogExp2(prof.fogColor.getHex(), 0.0068);
    threeSceneRef.current = scene;

    const width = mount.clientWidth || window.innerWidth;
    const height = mount.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 450);
    camera.position.set(17, 15, 22);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 2, 0);
    controls.minDistance = 4;
    controls.maxDistance = 85;
    controls.maxPolarAngle = Math.PI * 0.495; // keeps camera gracefully above water level
    controls.update();
    controlsRef.current = controls;

    // Realistic lighting
    const hemi = new THREE.HemisphereLight(prof.hemiSky, prof.hemiGround, prof.hemiIntensity);
    scene.add(hemi);
    hemiLightRef.current = hemi;

    const sunLight = new THREE.DirectionalLight(prof.sunColor, prof.sunIntensity);
    sunLight.position.copy(prof.sunPos);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 4;
    sunLight.shadow.camera.far = 140;
    sunLight.shadow.camera.left = -36;
    sunLight.shadow.camera.right = 36;
    sunLight.shadow.camera.top = 36;
    sunLight.shadow.camera.bottom = -36;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);
    sunLightRef.current = sunLight;

    // Soft rim light for crystalline depth
    const rim = new THREE.DirectionalLight('#9bd0ff', 0.35);
    rim.position.set(-22, 12, -24);
    scene.add(rim);

    // Visible glowing Sun disc in the sky
    const sunGeo = new THREE.SphereGeometry(3.8, 24, 24);
    const sunMat = new THREE.MeshBasicMaterial({ color: '#fff3c4', fog: false });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.position.copy(prof.sunPos).multiplyScalar(2.4);
    scene.add(sunMesh);
    sunMeshRef.current = sunMesh;

    // Shared geometries + realistic PBR/Cartoon material set with Ambient Occlusion
    const unitGeo = new THREE.BoxGeometry(0.994, 0.994, 0.994);
    unitGeo.setAttribute('uv1', unitGeo.attributes.uv);
    unitBoxGeoRef.current = unitGeo;
    selectBoxGeoRef.current = new THREE.BoxGeometry(1.06, 1.06, 1.06);
    materialsRef.current = buildRealisticMaterialSet();

    // Cartoon Ocean com ondinhas animadas nas bordas da praia + reflexo planar real
    const startRadius = stateRef.current.sceneData.islandRadius || 10.5;
    const oceanSys = createCartoonOceanSystem(startRadius, 512);
    scene.add(oceanSys.group);
    oceanSystemRef.current = oceanSys;

    // Subtle sandy ocean floor under the shallow edge
    const seabedGeo = new THREE.PlaneGeometry(260, 260);
    const seabedMat = new THREE.MeshStandardMaterial({
      color: '#0e5282',
      roughness: 0.95,
      metalness: 0,
    });
    const seabedMesh = new THREE.Mesh(seabedGeo, seabedMat);
    seabedMesh.rotation.x = -Math.PI / 2;
    seabedMesh.position.y = -1.75;
    seabedMesh.receiveShadow = true;
    scene.add(seabedMesh);
    seabedMeshRef.current = seabedMesh;

    // Smooth sculpted organic cartoon island (no blocky cubes!)
    const initialIsland = buildOrganicIslandHandle(
      startRadius,
      stateRef.current.sceneData.dirtStamps || []
    );
    scene.add(initialIsland.group);
    islandHandleRef.current = initialIsland;

    // Volumetric drifting 3D Clouds
    const cloudsGroup = new THREE.Group();
    const cloudMat = new THREE.MeshStandardMaterial({
      color: prof.cloudColor,
      roughness: 0.95,
      metalness: 0,
      transparent: true,
      opacity: 0.88,
    });
    const puffGeo = new THREE.SphereGeometry(1, 14, 12);
    for (let c = 0; c < 13; c++) {
      const cluster = new THREE.Group();
      const angle = (c / 13) * Math.PI * 2;
      const distR = 26 + (c % 4) * 14;
      cluster.position.set(
        Math.cos(angle) * distR,
        24 + (c % 3) * 3.5,
        Math.sin(angle) * distR - 10
      );
      cluster.userData = { speed: 0.015 + (c % 5) * 0.006 };
      const puffs = 4 + (c % 3);
      for (let p = 0; p < puffs; p++) {
        const puff = new THREE.Mesh(puffGeo, cloudMat);
        const rad = 2.6 + ((p + c) % 3) * 1.3;
        puff.scale.set(rad * 1.45, rad * 0.72, rad * 1.15);
        puff.position.set((p - puffs / 2) * 2.4, ((p % 2) - 0.5) * 0.9, ((p * 7) % 3 - 1) * 1.4);
        cluster.add(puff);
      }
      cloudsGroup.add(cluster);
    }
    scene.add(cloudsGroup);
    cloudsGroupRef.current = cloudsGroup;

    // Voxel group container scaled by VOXEL_SCALE (0.5) resting flush on ISLAND_GROUND_Y (-0.45)
    const voxelGroup = new THREE.Group();
    voxelGroup.scale.setScalar(VOXEL_SCALE);
    voxelGroup.position.y = ISLAND_GROUND_Y + 0.5 * VOXEL_SCALE;
    scene.add(voxelGroup);
    voxelGroupRef.current = voxelGroup;

    // Selection overlay InstancedMesh aligned identically with voxelGroup
    const selMat = new THREE.MeshBasicMaterial({
      color: '#fde047',
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    const selMesh = new THREE.InstancedMesh(selectBoxGeoRef.current, selMat, 4096);
    selMesh.scale.setScalar(VOXEL_SCALE);
    selMesh.position.y = ISLAND_GROUND_Y + 0.5 * VOXEL_SCALE;
    selMesh.count = 0;
    selMesh.frustumCulled = false;
    scene.add(selMesh);
    selectionMeshRef.current = selMesh;

    // Invisible checkerboard ground cursor highlight tile (visible ONLY on hover over beach/grass)
    const checkerGeo = new THREE.PlaneGeometry(VOXEL_SCALE * 0.96, VOXEL_SCALE * 0.96);
    checkerGeo.rotateX(-Math.PI / 2);
    const checkerMat = new THREE.MeshBasicMaterial({
      color: '#fef08a',
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const checkerTile = new THREE.Mesh(checkerGeo, checkerMat);
    checkerTile.visible = false;
    scene.add(checkerTile);
    checkerTileRef.current = checkerTile;

    // Hover placement preview box sized VOXEL_SCALE
    const hoverGeo = new THREE.BoxGeometry(VOXEL_SCALE * 1.02, VOXEL_SCALE * 1.02, VOXEL_SCALE * 1.02);
    const hoverMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      wireframe: true,
      transparent: true,
      opacity: 0.72,
    });
    const hoverMesh = new THREE.Mesh(hoverGeo, hoverMat);
    hoverMesh.visible = false;
    scene.add(hoverMesh);
    hoverMeshRef.current = hoverMesh;

    // Pointer / Raycasting state
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const activeTouches = new Set<number>();
    let downX = 0;
    let downY = 0;
    let downBtn = 0;
    let gestureMode: 'none' | 'box' | 'stroke' = 'none';
    let lastStrokeSig = '';
    let lastStrokeTime = 0;
    let strokeBaseSnapshot: VoxelSceneData | null = null;
    let strokeWorkingScene: VoxelSceneData | null = null;
    let strokeDidMutate = false;

    const getHitAt = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      const targets = voxelGroup.children;
      const voxelHits = targets.length > 0 ? raycaster.intersectObjects(targets, false) : [];
      if (voxelHits.length > 0) {
        const hit = voxelHits[0];
        const idx = hit.instanceId;
        const entries = hit.object.userData?.entries as BucketEntry[] | undefined;
        if (idx !== undefined && entries && entries[idx] && hit.face) {
          const entry = entries[idx];
          const nVec = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
          const normal: Vec3 = {
            x: Math.round(nVec.x),
            y: Math.round(nVec.y),
            z: Math.round(nVec.z),
          };
          return { kind: 'voxel' as const, entry, normal };
        }
      }

      // Raycast EXCLUSIVO na ilha/praia orgânica seca (rn <= 0.96) — PROIBIDO colocar blocos na água!
      if (islandHandleRef.current && islandHandleRef.current.group.visible) {
        const islandHits = raycaster.intersectObject(islandHandleRef.current.terrainMesh, false);
        if (islandHits.length > 0) {
          const p = islandHits[0].point;
          const rCur = stRadius();
          const rn = getOrganicNormRadius(p.x, p.z, rCur);
          if (rn <= 0.96 && p.y >= -0.62) {
            const gx = Math.round(p.x / VOXEL_SCALE);
            const gz = Math.round(p.z / VOXEL_SCALE);
            return {
              kind: 'island' as const,
              pos: { x: gx, y: 0, z: gz },
              normal: { x: 0, y: 1, z: 0 },
              worldX: gx * VOXEL_SCALE,
              worldZ: gz * VOXEL_SCALE,
              groundY: getIslandHeightAt(gx * VOXEL_SCALE, gz * VOXEL_SCALE, rCur),
              checkerEven: ((gx + gz) & 1) === 0,
            };
          }
        }
      }
      return null;
    };

    const stRadius = () => stateRef.current.sceneData.islandRadius || 10.5;

    const applyRayAtClient = (clientX: number, clientY: number, isStrokeStep: boolean) => {
      const st = stateRef.current;
      const hit = getHitAt(clientX, clientY);
      if (!hit) return;

      const working = isStrokeStep && strokeWorkingScene ? strokeWorkingScene : st.sceneData;

      if (hit.kind === 'island') {
        if (st.tool === 'add') {
          const sig = `island:${hit.pos.x},${hit.pos.y},${hit.pos.z}`;
          if (isStrokeStep && sig === lastStrokeSig) return;
          lastStrokeSig = sig;
          const res = addVoxelWithDepth(
            working,
            hit.pos,
            hit.normal,
            st.depth,
            st.color,
            st.activePartId,
            st.mirrorX,
            st.activeMaterial,
            st.activeTextureId,
            1
          );
          if (isStrokeStep) {
            strokeWorkingScene = res.scene;
            strokeDidMutate = true;
            setSceneData(res.scene);
          } else {
            commitScene(res.scene);
          }
          if (res.sunkGrass) voxelAudio.playGrassSinkToDirt();
          else voxelAudio.playPlace();
        }
        return;
      }

      const { entry, normal } = hit;
      const scale = entry.scale || 1;
      setActiveNormal(normal);

      if (st.tool === 'add') {
        const startPos: Vec3 = {
          x: entry.cell.x + normal.x * scale,
          y: entry.cell.y + normal.y * scale,
          z: entry.cell.z + normal.z * scale,
        };
        // Impede expandir blocos terrestres para dentro da água
        if (
          startPos.y <= 0.25 &&
          getOrganicNormRadius(
            startPos.x * VOXEL_SCALE,
            startPos.z * VOXEL_SCALE,
            working.islandRadius || 10.5
          ) > 0.96
        ) {
          return;
        }
        const sig = `add:${voxelKey(startPos.x, startPos.y, startPos.z)}`;
        if (isStrokeStep && sig === lastStrokeSig) return;
        lastStrokeSig = sig;

        const res = addVoxelWithDepth(
          working,
          startPos,
          normal,
          st.depth,
          st.color,
          st.activePartId,
          st.mirrorX,
          st.activeMaterial,
          st.activeTextureId,
          scale
        );
        if (isStrokeStep) {
          strokeWorkingScene = res.scene;
          strokeDidMutate = true;
          setSceneData(res.scene);
        } else {
          commitScene(res.scene);
        }
        if (res.sunkGrass) {
          voxelAudio.playGrassSinkToDirt();
        } else {
          voxelAudio.playPlace();
        }
        return;
      }

      if (st.tool === 'erase') {
        const sig = `erase:${entry.key}`;
        if (isStrokeStep && sig === lastStrokeSig) return;
        lastStrokeSig = sig;
        const next = eraseVoxelAt(working, entry.key, st.mirrorX);
        if (isStrokeStep) {
          strokeWorkingScene = next;
          strokeDidMutate = true;
          setSceneData(next);
        } else {
          commitScene(next);
        }
        voxelAudio.playBreak();
        return;
      }

      if (st.tool === 'paint') {
        const sig = `paint:${entry.key}`;
        if (isStrokeStep && sig === lastStrokeSig) return;
        lastStrokeSig = sig;
        const next = paintVoxelAt(
          working,
          entry.key,
          st.color,
          st.mirrorX,
          st.activeMaterial,
          st.activeTextureId
        );
        if (isStrokeStep) {
          strokeWorkingScene = next;
          strokeDidMutate = true;
          setSceneData(next);
        } else {
          commitScene(next);
        }
        voxelAudio.playPlace(1.18);
        return;
      }

      if (st.tool === 'eyedropper' && !isStrokeStep) {
        setColor(entry.cell.color);
        setActiveMaterial(entry.cell.material || 'block');
        setActiveTextureId(entry.cell.textureId);
        voxelAudio.playSculpt();
        showToast(`Capturado: ${entry.cell.material || 'bloco'} (${entry.cell.color})`);
        return;
      }

      if (st.tool === 'select' && !isStrokeStep) {
        if (st.selectMode === 'single' || st.selectMode === 'box') {
          setSelectedKeys((prev) =>
            prev.includes(entry.key) ? prev.filter((k) => k !== entry.key) : [...prev, entry.key]
          );
        } else if (st.selectMode === 'face') {
          const picked = selectContiguousFace(st.sceneData, entry.key, normal);
          setSelectedKeys(picked);
          showToast(`Área da face selecionada (${picked.length} blocos)`);
        } else if (st.selectMode === 'color') {
          const picked = selectByColor(st.sceneData, entry.key);
          setSelectedKeys(picked);
          showToast(`Blocos da mesma cor selecionados (${picked.length})`);
        } else if (st.selectMode === 'part') {
          const picked = selectByPart(st.sceneData, entry.cell.partId);
          setSelectedKeys(picked);
          setActivePartId(entry.cell.partId);
          showToast(`Peça selecionada (${picked.length} blocos)`);
        }
        voxelAudio.playSculpt();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      activeTouches.add(e.pointerId);
      downX = e.clientX;
      downY = e.clientY;
      downBtn = e.button;

      if (activeTouches.size >= 2 || e.button === 2) {
        gestureMode = 'none';
        setMarqueeBox(null);
        controls.enabled = true;
        return;
      }

      const st = stateRef.current;
      if (st.tool === 'orbit') {
        gestureMode = 'none';
        controls.enabled = true;
        return;
      }

      if (st.tool === 'select' && st.selectMode === 'box') {
        gestureMode = 'box';
        controls.enabled = false;
        const rect = renderer.domElement.getBoundingClientRect();
        setMarqueeBox({
          left: e.clientX - rect.left,
          top: e.clientY - rect.top,
          width: 0,
          height: 0,
        });
      } else if (st.dragDrawMode && (st.tool === 'add' || st.tool === 'paint' || st.tool === 'erase')) {
        gestureMode = 'stroke';
        controls.enabled = false;
        strokeBaseSnapshot = cloneScene(st.sceneData);
        strokeWorkingScene = strokeBaseSnapshot;
        strokeDidMutate = false;
        lastStrokeSig = '';
        lastStrokeTime = performance.now();
        applyRayAtClient(e.clientX, e.clientY, true);
      } else {
        gestureMode = 'none';
        controls.enabled = true;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activeTouches.size >= 2) return;
      const rect = renderer.domElement.getBoundingClientRect();

      if (gestureMode === 'box') {
        const x1 = downX - rect.left;
        const y1 = downY - rect.top;
        const x2 = e.clientX - rect.left;
        const y2 = e.clientY - rect.top;
        setMarqueeBox({
          left: Math.min(x1, x2),
          top: Math.min(y1, y2),
          width: Math.abs(x2 - x1),
          height: Math.abs(y2 - y1),
        });
        return;
      }

      if (gestureMode === 'stroke') {
        const now = performance.now();
        if (now - lastStrokeTime < 34) return;
        lastStrokeTime = now;
        applyRayAtClient(e.clientX, e.clientY, true);
        return;
      }

      // Hover preview & checkerboard tile cursor update (invisível fora da praia/grama)
      if (e.pointerType === 'mouse' && hoverMeshRef.current && checkerTileRef.current) {
        const st = stateRef.current;
        const hit = getHitAt(e.clientX, e.clientY);
        if (hit?.kind === 'island' && st.tool !== 'orbit') {
          checkerTileRef.current.visible = true;
          checkerTileRef.current.position.set(hit.worldX, hit.groundY + 0.025, hit.worldZ);
          (checkerTileRef.current.material as THREE.MeshBasicMaterial).color.set(
            hit.checkerEven ? '#fef08a' : '#67e8f9'
          );
        } else {
          checkerTileRef.current.visible = false;
        }

        if (st.tool === 'add') {
          if (hit?.kind === 'voxel') {
            const sc = hit.entry.scale || 1;
            hoverMeshRef.current.visible = true;
            hoverMeshRef.current.scale.setScalar(sc);
            hoverMeshRef.current.position.set(
              hit.entry.worldPos.x + hit.normal.x * sc * VOXEL_SCALE,
              hit.entry.worldPos.y + hit.normal.y * sc * VOXEL_SCALE,
              hit.entry.worldPos.z + hit.normal.z * sc * VOXEL_SCALE
            );
          } else if (hit?.kind === 'island') {
            hoverMeshRef.current.visible = true;
            hoverMeshRef.current.scale.setScalar(1);
            hoverMeshRef.current.position.set(
              hit.worldX,
              ISLAND_GROUND_Y + 0.5 * VOXEL_SCALE,
              hit.worldZ
            );
          } else {
            hoverMeshRef.current.visible = false;
          }
        } else {
          hoverMeshRef.current.visible = false;
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      activeTouches.delete(e.pointerId);
      controls.enabled = true;

      if (gestureMode === 'box') {
        gestureMode = 'none';
        const rect = renderer.domElement.getBoundingClientRect();
        const x1 = downX - rect.left;
        const y1 = downY - rect.top;
        const x2 = e.clientX - rect.left;
        const y2 = e.clientY - rect.top;
        setMarqueeBox(null);

        if (Math.hypot(x2 - x1, y2 - y1) <= 8) {
          applyRayAtClient(e.clientX, e.clientY, false);
          return;
        }

        const minX = Math.min(x1, x2);
        const maxX = Math.max(x1, x2);
        const minY = Math.min(y1, y2);
        const maxY = Math.max(y1, y2);
        const projVec = new THREE.Vector3();
        const picked: string[] = [];

        for (const entry of visibleEntriesRef.current) {
          projVec.set(entry.worldPos.x, entry.worldPos.y, entry.worldPos.z);
          projVec.project(camera);
          if (projVec.z < -1 || projVec.z > 1) continue;
          const sx = ((projVec.x + 1) * 0.5) * rect.width;
          const sy = ((-projVec.y + 1) * 0.5) * rect.height;
          if (sx >= minX && sx <= maxX && sy >= minY && sy <= maxY) {
            picked.push(entry.key);
          }
        }
        setSelectedKeys(picked);
        voxelAudio.playSculpt();
        showToast(
          picked.length > 0
            ? `${picked.length} blocos selecionados! Escolha a ação abaixo.`
            : 'Nenhum bloco na área selecionada.'
        );
        return;
      }

      if (gestureMode === 'stroke') {
        gestureMode = 'none';
        if (strokeDidMutate && strokeBaseSnapshot) {
          setUndoStack((prev) => [...prev.slice(-39), strokeBaseSnapshot!]);
          setRedoStack([]);
        }
        strokeBaseSnapshot = null;
        strokeWorkingScene = null;
        strokeDidMutate = false;
        lastStrokeSig = '';
        return;
      }

      if (downBtn !== 0) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 7) return;
      if (stateRef.current.tool === 'orbit') return;
      applyRayAtClient(e.clientX, e.clientY, false);
    };

    const onPointerCancel = (e: PointerEvent) => {
      activeTouches.delete(e.pointerId);
      gestureMode = 'none';
      setMarqueeBox(null);
      controls.enabled = true;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    domEl.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.autoRotate = stateRef.current.autoRotate;
      controls.autoRotateSpeed = 1.6;
      controls.update();

      if (oceanSystemRef.current && oceanSystemRef.current.group.visible) {
        oceanSystemRef.current.uniforms.uTime.value += 1.0 / 60.0;
      }

      if (cloudsGroupRef.current) {
        for (const cluster of cloudsGroupRef.current.children) {
          const sp = (cluster.userData?.speed as number) || 0.02;
          cluster.position.x += sp;
          if (cluster.position.x > 65) cluster.position.x = -65;
        }
      }

      if (islandHandleRef.current) {
        const nowSec = performance.now() * 0.001;
        islandHandleRef.current.palmCrowns.forEach((crown, idx) => {
          crown.rotation.z = Math.sin(nowSec * 1.3 + idx * 1.4) * 0.045;
          crown.rotation.x = Math.cos(nowSec * 1.0 + idx * 0.9) * 0.03;
        });
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      disposeOrganicIslandHandle(islandHandleRef.current);
      islandHandleRef.current = null;
      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      unitBoxGeoRef.current?.dispose();
      selectBoxGeoRef.current?.dispose();
      hoverGeo.dispose();
      hoverMat.dispose();
      checkerGeo.dispose();
      checkerMat.dispose();
      selMat.dispose();
      puffGeo.dispose();
      cloudMat.dispose();
      sunGeo.dispose();
      sunMat.dispose();
      oceanSystemRef.current?.dispose();
      oceanSystemRef.current = null;
      seabedGeo.dispose();
      seabedMat.dispose();
      if (materialsRef.current) {
        (Object.values(materialsRef.current) as THREE.MeshStandardMaterial[]).forEach((m) => {
          m.map?.dispose();
          m.bumpMap?.dispose();
          m.aoMap?.dispose();
          m.dispose();
        });
      }
      for (const m of customMatCacheRef.current.values()) {
        m.map?.dispose();
        m.bumpMap?.dispose();
        m.aoMap?.dispose();
        m.dispose();
      }
      customMatCacheRef.current.clear();
      renderer.dispose();
      rendererRef.current = null;
      threeSceneRef.current = null;
      voxelGroupRef.current = null;
      selectionMeshRef.current = null;
      hoverMeshRef.current = null;
      checkerTileRef.current = null;
    };
  }, [isOpen, commitScene, showToast]);

  // Dynamic Sun Time / Sky / Ocean / Clouds updates
  useEffect(() => {
    const scene = threeSceneRef.current;
    if (!scene) return;
    const prof = getLightingProfile(sunTime);

    scene.background = prof.skyColor;
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(prof.fogColor);
    }

    if (sunLightRef.current) {
      sunLightRef.current.position.copy(prof.sunPos);
      sunLightRef.current.color.copy(prof.sunColor);
      sunLightRef.current.intensity = prof.sunIntensity;
    }

    if (hemiLightRef.current) {
      hemiLightRef.current.color.copy(prof.hemiSky);
      hemiLightRef.current.groundColor.copy(prof.hemiGround);
      hemiLightRef.current.intensity = prof.hemiIntensity;
    }

    if (sunMeshRef.current) {
      sunMeshRef.current.position.copy(prof.sunPos).multiplyScalar(2.4);
      (sunMeshRef.current.material as THREE.MeshBasicMaterial).color.copy(prof.sunColor);
    }

    if (oceanSystemRef.current) {
      oceanSystemRef.current.group.visible = showOcean;
      oceanSystemRef.current.uniforms.uSunDir.value.copy(prof.sunPos).normalize();
      oceanSystemRef.current.uniforms.uSunColor.value.copy(prof.waterSunColor);
      oceanSystemRef.current.uniforms.uShallowColor.value.copy(prof.waterShallow);
      oceanSystemRef.current.uniforms.uDeepColor.value.copy(prof.waterDeep);
      oceanSystemRef.current.uniforms.uFoamColor.value.copy(prof.waterFoam);
    }
    if (seabedMeshRef.current) {
      seabedMeshRef.current.visible = showOcean;
    }

    if (cloudsGroupRef.current) {
      cloudsGroupRef.current.visible = showOcean;
      const firstMesh = cloudsGroupRef.current.children[0]?.children[0] as THREE.Mesh | undefined;
      if (firstMesh && firstMesh.material instanceof THREE.MeshStandardMaterial) {
        firstMesh.material.color.copy(prof.cloudColor);
      }
    }
  }, [sunTime, showOcean]);

  // Synchronize smooth organic island radius & dirt footprints (without blocky cubes)
  useEffect(() => {
    const scene = threeSceneRef.current;
    if (!scene) return;
    const targetRadius = sceneData.islandRadius || 10.5;
    const stamps = sceneData.dirtStamps || [];

    if (oceanSystemRef.current) {
      oceanSystemRef.current.uniforms.uIslandRadius.value = targetRadius;
    }

    if (!islandHandleRef.current || islandHandleRef.current.radius !== targetRadius) {
      if (islandHandleRef.current) {
        scene.remove(islandHandleRef.current.group);
        disposeOrganicIslandHandle(islandHandleRef.current);
      }
      const nextHandle = buildOrganicIslandHandle(targetRadius, stamps);
      nextHandle.group.visible = showOcean;
      scene.add(nextHandle.group);
      islandHandleRef.current = nextHandle;
    } else {
      islandHandleRef.current.group.visible = showOcean;
      refreshIslandDirtTexture(islandHandleRef.current, stamps);
    }
  }, [sceneData.islandRadius, sceneData.dirtStamps, showOcean]);

  // Rebuild Multi-Material & Multi-Scale InstancedMesh Buckets with Ambient Occlusion (aInstAO)
  useEffect(() => {
    const voxelGroup = voxelGroupRef.current;
    const selMesh = selectionMeshRef.current;
    const boxGeo = unitBoxGeoRef.current;
    const mats = materialsRef.current;
    if (!voxelGroup || !selMesh || !boxGeo || !mats) return;

    // Dispose old InstancedMeshes & per-bucket cloned geometries
    while (voxelGroup.children.length > 0) {
      const child = voxelGroup.children[0];
      voxelGroup.remove(child);
      if (child instanceof THREE.InstancedMesh) {
        child.geometry.dispose();
        child.dispose();
      }
    }

    const partVisible = new Map<string, boolean>();
    const partOffset = new Map<string, Vec3>();
    sceneData.parts.forEach((p, idx) => {
      partVisible.set(p.id, p.visible);
      const angle = (idx / Math.max(1, sceneData.parts.length)) * Math.PI * 2;
      const dist = explodeFactor * 3.5;
      partOffset.set(p.id, {
        x: Math.cos(angle) * dist,
        y: (idx % 2) * explodeFactor * 1.4,
        z: Math.sin(angle) * dist,
      });
    });

    const buckets = new Map<
      string,
      { mat: THREE.MeshStandardMaterial; isCustomTex: boolean; isBiomeTex: boolean; entries: BucketEntry[] }
    >();
    const allVisible: BucketEntry[] = [];

    for (const [key, cell] of Object.entries(sceneData.voxels) as [string, VoxelCell][]) {
      if (partVisible.get(cell.partId) === false) continue;
      const off = partOffset.get(cell.partId) || { x: 0, y: 0, z: 0 };
      const scale = cell.scale || 1;
      const localPos: Vec3 = {
        x: cell.x + off.x,
        y: cell.y + off.y,
        z: cell.z + off.z,
      };
      const worldPos: Vec3 = {
        x: localPos.x * VOXEL_SCALE,
        y: ISLAND_GROUND_Y + (localPos.y + 0.5) * VOXEL_SCALE,
        z: localPos.z * VOXEL_SCALE,
      };
      const entry: BucketEntry = { key, cell, localPos, worldPos, scale };
      allVisible.push(entry);

      const matKind: VoxelMaterialKind = cell.material || 'block';
      const customTexMat =
        cell.textureId && customMatCacheRef.current.has(cell.textureId)
          ? customMatCacheRef.current.get(cell.textureId)!
          : null;

      const bucketKey = customTexMat
        ? `tex:${cell.textureId}@${scale}`
        : `${matKind}@${scale}`;

      let bucket = buckets.get(bucketKey);
      if (!bucket) {
        const mat = customTexMat || mats[matKind] || mats.block;
        const isBiomeTex =
          matKind === 'grass' ||
          matKind === 'dirt' ||
          matKind === 'sand' ||
          matKind === 'stone' ||
          matKind === 'wood';
        bucket = {
          mat,
          isCustomTex: Boolean(customTexMat),
          isBiomeTex,
          entries: [],
        };
        buckets.set(bucketKey, bucket);
      }
      bucket.entries.push(entry);
    }

    visibleEntriesRef.current = allVisible;

    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();

    for (const bucket of buckets.values()) {
      const bucketGeo = boxGeo.clone();
      const aoData = new Float32Array(bucket.entries.length * 4);
      const mesh = new THREE.InstancedMesh(bucketGeo, bucket.mat, bucket.entries.length);
      mesh.castShadow = bucket.mat !== mats.glass;
      mesh.receiveShadow = true;
      mesh.userData = { entries: bucket.entries };

      bucket.entries.forEach((entry, idx) => {
        dummy.position.set(entry.localPos.x, entry.localPos.y, entry.localPos.z);
        dummy.scale.setScalar(entry.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);

        if (bucket.isCustomTex || bucket.isBiomeTex) {
          tmpColor.set('#ffffff');
        } else {
          tmpColor.set(entry.cell.color || '#f5c258');
        }
        mesh.setColorAt(idx, tmpColor);

        const [bAO, tAO, cAO] = computeVoxelCornerAO(sceneData.voxels, entry.cell);
        aoData[idx * 4] = bAO;
        aoData[idx * 4 + 1] = tAO;
        aoData[idx * 4 + 2] = cAO;
        aoData[idx * 4 + 3] = aoEnabled ? 1.0 : 0.0;
      });

      bucketGeo.setAttribute('aInstAO', new THREE.InstancedBufferAttribute(aoData, 4));
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
      voxelGroup.add(mesh);
    }

    // Selection overlay instances (aligned in local voxelGroup coordinates!)
    const selSet = new Set(selectedKeys);
    let selIdx = 0;
    for (const entry of allVisible) {
      if (!selSet.has(entry.key) || selIdx >= 4096) continue;
      dummy.position.set(entry.localPos.x, entry.localPos.y, entry.localPos.z);
      dummy.scale.setScalar(entry.scale);
      dummy.updateMatrix();
      selMesh.setMatrixAt(selIdx, dummy.matrix);
      selIdx++;
    }
    selMesh.count = selIdx;
    selMesh.instanceMatrix.needsUpdate = true;
  }, [sceneData, selectedKeys, explodeFactor, aoEnabled]);

  // Selection action handlers
  const handleStretch = () => {
    if (selectedKeys.length === 0) return;
    const res = stretchSelection(sceneData, selectedKeys, activeNormal);
    commitScene(res.scene, res.sunkGrass ? 'Esticado & grama afundou!' : `Esticado (+${res.nextSelection.length} blocos)`);
    setSelectedKeys(res.nextSelection);
    if (res.sunkGrass) voxelAudio.playGrassSinkToDirt();
    else voxelAudio.playSculpt();
  };

  const handleSink = () => {
    if (selectedKeys.length === 0) return;
    const res = sinkSelection(sceneData, selectedKeys, activeNormal);
    commitScene(res.scene, 'Área afundada!');
    setSelectedKeys(res.nextSelection);
    voxelAudio.playBreak();
  };

  const handleOpenSubdivide = (mode: 'split8' | 'open_box') => {
    if (selectedKeys.length === 0) return;
    const res = openBlockSubdivide(sceneData, selectedKeys, mode);
    if (res.convertedCount === 0) {
      showToast('Blocos já estão subdivididos em micro-voxels!');
      return;
    }
    commitScene(
      res.scene,
      mode === 'open_box'
        ? `Aberto nicho em ${res.convertedCount} bloco(s)!`
        : `${res.convertedCount} bloco(s) abertos em 2×2×2!`
    );
    setSelectedKeys(res.nextSelection);
    voxelAudio.playSculpt();
  };

  const handleSliceCut = () => {
    if (selectedKeys.length === 0) return;
    const res = sliceCutSelection(sceneData, selectedKeys, activeNormal);
    commitScene(res.scene, `Corte 3D aplicado (${res.cutCount} removidos)!`);
    setSelectedKeys(res.nextSelection);
    voxelAudio.playBreak();
  };

  const handleHollow = () => {
    if (selectedKeys.length === 0) return;
    const res = hollowSelection(sceneData, selectedKeys);
    if (res.removedCount === 0) {
      showToast('Área fina ou sem blocos internos para escavar.');
      return;
    }
    commitScene(res.scene, `Interior escavado (${res.removedCount} removidos)!`);
    setSelectedKeys(res.nextSelection);
    voxelAudio.playSculpt();
  };

  const handleMoveSel = (delta: Vec3) => {
    if (selectedKeys.length === 0) return;
    const res = moveSelection(sceneData, selectedKeys, delta);
    commitScene(res.scene);
    setSelectedKeys(res.nextSelection);
    voxelAudio.playSculpt();
  };

  const handleDuplicateSel = () => {
    if (selectedKeys.length === 0) return;
    const res = duplicateSelection(sceneData, selectedKeys, {
      x: activeNormal.x || 1,
      y: activeNormal.y || 0,
      z: activeNormal.z || 0,
    });
    commitScene(res.scene, 'Área clonada!');
    setSelectedKeys(res.nextSelection);
    voxelAudio.playPlace();
  };

  const handleCopySelection = () => {
    if (selectedKeys.length === 0) return;
    const first = sceneData.voxels[selectedKeys[0]];
    if (!first) return;
    const items: ClipboardItem[] = [];
    for (const k of selectedKeys) {
      const c = sceneData.voxels[k];
      if (!c) continue;
      items.push({
        dx: c.x - first.x,
        dy: c.y - first.y,
        dz: c.z - first.z,
        cell: { ...c },
      });
    }
    setClipboard(items);
    voxelAudio.playSculpt();
    showToast(`${items.length} blocos copiados!`);
  };

  const handlePasteClipboard = () => {
    if (clipboard.length === 0) {
      showToast('Copie uma área antes de colar.');
      return;
    }
    const anchor =
      selectedKeys.length > 0 && sceneData.voxels[selectedKeys[0]]
        ? {
            x: sceneData.voxels[selectedKeys[0]].x + (activeNormal.x || 0),
            y: sceneData.voxels[selectedKeys[0]].y + (activeNormal.y || 2),
            z: sceneData.voxels[selectedKeys[0]].z + (activeNormal.z || 0),
          }
        : { x: 0, y: 2, z: 0 };

    const next = cloneScene(sceneData);
    const pastedKeys: string[] = [];
    for (const item of clipboard) {
      const nx = anchor.x + item.dx;
      const ny = anchor.y + item.dy;
      const nz = anchor.z + item.dz;
      const k = voxelKey(nx, ny, nz);
      next.voxels[k] = { ...item.cell, x: nx, y: ny, z: nz, partId: activePartId };
      pastedKeys.push(k);
    }
    commitScene(next, `${pastedKeys.length} blocos colados!`);
    setSelectedKeys(pastedKeys);
    voxelAudio.playPlace();
  };

  const handleApplyPaintToSelection = (
    overrideMat?: VoxelMaterialKind,
    overrideTexId?: string
  ) => {
    if (selectedKeys.length === 0) return;
    const matToUse = overrideMat ?? activeMaterial;
    const texToUse = overrideMat !== undefined ? overrideTexId : activeTextureId;
    const next = paintSelection(sceneData, selectedKeys, color, matToUse, texToUse);
    commitScene(next, 'Visual aplicado na seleção!');
    voxelAudio.playPlace(1.15);
  };

  const handleSeparatePart = () => {
    if (selectedKeys.length === 0) return;
    const res = separateSelectionToPart(sceneData, selectedKeys);
    commitScene(res.scene, `Nova peça criada (${selectedKeys.length} blocos)!`);
    setActivePartId(res.newPartId);
    setSelectedKeys([]);
    voxelAudio.playSculpt();
  };

  const handleDeleteSelection = () => {
    if (selectedKeys.length === 0) return;
    const count = selectedKeys.length;
    const next = deleteSelection(sceneData, selectedKeys);
    commitScene(next, `${count} blocos apagados!`);
    setSelectedKeys([]);
    voxelAudio.playBreak();
  };

  const handleSelectAll = () => {
    const visibleParts = new Set(sceneData.parts.filter((p) => p.visible).map((p) => p.id));
    const keys = (Object.entries(sceneData.voxels) as [string, VoxelCell][])
      .filter(([, cell]) => visibleParts.has(cell.partId))
      .map(([k]) => k);
    setSelectedKeys(keys);
    voxelAudio.playSculpt();
    showToast(`${keys.length} blocos selecionados.`);
  };

  const handleClearScene = () => {
    if (Object.keys(sceneData.voxels).length === 0) return;
    commitScene(buildEmptyPreset(), 'Ilha limpa e reiniciada!');
    setSelectedKeys([]);
    voxelAudio.playBreak();
  };

  const handleExpandIsland = () => {
    const next = expandIslandScene(sceneData, 2.5);
    commitScene(next, `Ilha expandida (Raio ${next.islandRadius ?? 13})!`);
    voxelAudio.playGrassSinkToDirt();
  };

  const handleMergeParts = () => {
    const next = mergeAllParts(sceneData);
    commitScene(next, 'Todas as peças unidas em uma!');
    setActivePartId('merged');
    voxelAudio.playSculpt();
  };

  const handleTogglePartVisible = (partId: string) => {
    const next = cloneScene(sceneData);
    const p = next.parts.find((item) => item.id === partId);
    if (p) p.visible = !p.visible;
    setSceneData(next);
  };

  const handleLoadPreset = (key: 'island' | 'warrior' | 'dragon' | 'robot' | 'empty') => {
    let next: VoxelSceneData;
    if (key === 'island') next = buildIslandPreset(10.5);
    else if (key === 'warrior') next = buildWarriorPreset();
    else if (key === 'dragon') next = buildDragonPreset();
    else if (key === 'robot') next = buildRobotPreset();
    else next = buildEmptyPreset();

    commitScene(next, `Cena "${next.name}" carregada!`);
    setSelectedKeys([]);
    setActivePartId(next.parts[next.parts.length - 1]?.id || 'build');
    voxelAudio.playSculpt();
  };

  const handleSaveModel = () => {
    const copy: VoxelSceneData & { id?: string } = cloneScene(sceneData);
    copy.id = `vox_${Date.now()}`;
    const updated = [copy, ...savedList.slice(0, 11)];
    setSavedList(updated);
    try {
      localStorage.setItem(SAVED_VOXEL_KEY, JSON.stringify(updated));
    } catch {
      // storage full ignore
    }
    voxelAudio.playSculpt();
    showToast(`Projeto "${copy.name}" salvo!`);
  };

  const handleExportPNG = () => {
    if (!rendererRef.current) return;
    const url = rendererRef.current.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sceneData.name.replace(/\s+/g, '_')}_3d.png`;
    a.click();
    showToast('Foto PNG salva!');
  };

  const handleExportOBJ = () => {
    const objText = exportSceneToOBJ(sceneData);
    const blob = new Blob([objText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sceneData.name.replace(/\s+/g, '_')}.obj`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Modelo 3D (.OBJ) exportado!');
  };

  const handleResetCamera = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(17, 15, 22);
    controlsRef.current.target.set(0, 2, 0);
    controlsRef.current.update();
    showToast('Câmera centralizada');
  };

  const handleSaveCustomTexture = (tex: VoxelTextureDef) => {
    const next = cloneScene(sceneData);
    next.textures = { ...(next.textures || {}), [tex.id]: tex };
    commitScene(next, `Textura "${tex.name}" criada e pronta para uso!`);
    setActiveMaterial('custom');
    setActiveTextureId(tex.id);
    if (selectedKeys.length > 0) {
      const painted = paintSelection(next, selectedKeys, color, 'custom', tex.id);
      setSceneData(painted);
    }
    voxelAudio.playSculpt();
  };

  const voxelCount = useMemo(() => Object.keys(sceneData.voxels).length, [sceneData.voxels]);
  const sunProfileLabel = useMemo(() => getLightingProfile(sunTime).label, [sunTime]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-sky-950 select-none overflow-hidden">
      {/* FULLSCREEN 3D ISLAND + OCEAN CANVAS */}
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full touch-none"
        style={{
          cursor:
            tool === 'orbit'
              ? 'grab'
              : tool === 'select'
              ? 'crosshair'
              : 'pointer',
        }}
      />

      {/* MARQUEE SELECTION BOX */}
      {marqueeBox && (
        <div
          className="fixed pointer-events-none z-20 border-2 border-amber-300 bg-amber-400/20 rounded-md"
          style={{
            left: marqueeBox.left,
            top: marqueeBox.top,
            width: marqueeBox.width,
            height: marqueeBox.height,
          }}
        />
      )}

      {/* CLEAN TOP FLOATING BAR */}
      <div className="absolute top-2.5 left-2.5 right-2.5 z-30 flex items-center justify-between gap-2 pointer-events-none">
        {/* Left: Presets & Island Growth */}
        <div className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl bg-slate-950/70 backdrop-blur-xl border border-white/15 shadow-xl overflow-x-auto max-w-[65vw] sm:max-w-none">
          <div className="flex items-center gap-1.5 pr-2 border-r border-white/10 shrink-0">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span className="text-xs font-extrabold tracking-wide text-amber-100 hidden sm:inline">
              Ilha 3D Studio
            </span>
          </div>

          <button
            onClick={() => handleLoadPreset('island')}
            className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-200 border border-emerald-400/30 shrink-0"
          >
            Ilha 3D
          </button>
          <button
            onClick={() => handleLoadPreset('warrior')}
            className="px-2 py-1 rounded-xl text-[11px] font-semibold bg-white/5 hover:bg-white/15 text-slate-200 shrink-0"
          >
            Guerreiro
          </button>
          <button
            onClick={() => handleLoadPreset('dragon')}
            className="px-2 py-1 rounded-xl text-[11px] font-semibold bg-white/5 hover:bg-white/15 text-slate-200 shrink-0"
          >
            Dragão
          </button>
          <button
            onClick={() => handleLoadPreset('robot')}
            className="px-2 py-1 rounded-xl text-[11px] font-semibold bg-white/5 hover:bg-white/15 text-slate-200 shrink-0"
          >
            Robô
          </button>

          <button
            onClick={handleExpandIsland}
            title="Aumentar tamanho da ilha sem perder construções"
            className="flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-amber-400/20 hover:bg-amber-400/35 text-amber-200 border border-amber-300/35 shrink-0"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            + Ilha
          </button>
        </div>

        {/* Right: Undo/Redo, Sound, Export, Close */}
        <div className="pointer-events-auto flex items-center gap-1 px-2 py-1.5 rounded-2xl bg-slate-950/70 backdrop-blur-xl border border-white/15 shadow-xl shrink-0">
          <button
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            title="Desfazer"
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 disabled:opacity-35 text-slate-100"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            title="Refazer"
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 disabled:opacity-35 text-slate-100"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              const m = !soundMuted;
              voxelAudio.setMuted(m);
              setSoundMuted(m);
            }}
            title={soundMuted ? 'Ativar Som' : 'Silenciar Som'}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-100"
          >
            {soundMuted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4 text-emerald-300" />}
          </button>
          <button
            onClick={handleResetCamera}
            title="Centralizar Câmera"
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-100 hidden sm:flex"
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleExportPNG}
            title="Foto PNG"
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-sky-300 hidden sm:flex"
          >
            <Camera className="w-4 h-4" />
          </button>
          <button
            onClick={handleSaveModel}
            title="Salvar Projeto"
            className="p-1.5 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/40 text-emerald-200"
          >
            <Save className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            title="Sair"
            className="p-1.5 rounded-xl bg-rose-500/25 hover:bg-rose-500/45 text-rose-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* TOAST FEEDBACK */}
      {toastMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 rounded-full bg-slate-950/85 backdrop-blur-md border border-amber-300/40 text-amber-100 text-xs font-bold shadow-2xl pointer-events-none">
          {toastMsg}
        </div>
      )}

      {/* FLOATING LEFT MINI-PILL (Stats & Quick Selection) */}
      <div className="absolute top-16 left-2.5 z-20 flex flex-wrap items-center gap-1.5 pointer-events-auto">
        <div className="px-2.5 py-1 rounded-full bg-slate-950/65 backdrop-blur-md border border-white/10 text-[11px] font-semibold text-slate-200 flex items-center gap-2">
          <span>{voxelCount} blocos</span>
          <span className="text-white/25">•</span>
          <span className="text-amber-300">{sunProfileLabel}</span>
        </div>
        <button
          onClick={handleSelectAll}
          className="px-2.5 py-1 rounded-full bg-slate-950/65 hover:bg-slate-900/90 backdrop-blur-md border border-white/10 text-[11px] font-semibold text-sky-200 flex items-center gap-1"
        >
          <CheckSquare className="w-3 h-3" /> Tudo
        </button>
        {selectedKeys.length > 0 && (
          <button
            onClick={() => setSelectedKeys([])}
            className="px-2.5 py-1 rounded-full bg-amber-500/25 hover:bg-amber-500/40 backdrop-blur-md border border-amber-300/40 text-[11px] font-bold text-amber-100"
          >
            Limpar Seleção ({selectedKeys.length})
          </button>
        )}
      </div>

      {/* SELECTION DECISION HUD BAR (Appears cleanly when blocks are selected) */}
      {selectedKeys.length > 0 && (
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-30 max-w-[96vw] pointer-events-auto">
          <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-2xl bg-slate-950/85 backdrop-blur-xl border border-amber-300/35 shadow-2xl overflow-x-auto">
            <span className="text-[11px] font-extrabold text-amber-300 px-1.5 shrink-0">
              {selectedKeys.length} sel.
            </span>

            <button
              onClick={handleStretch}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/40 text-emerald-100 text-[11px] font-bold shrink-0"
            >
              <ArrowUp className="w-3.5 h-3.5" /> Esticar
            </button>
            <button
              onClick={handleSink}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/25 hover:bg-amber-500/40 text-amber-100 text-[11px] font-bold shrink-0"
            >
              <ArrowDown className="w-3.5 h-3.5" /> Afundar
            </button>
            <button
              onClick={() => handleOpenSubdivide('split8')}
              title="Abrir bloco em 8 micro-blocos 2x2x2 para esculpir detalhes"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-500/25 hover:bg-sky-500/40 text-sky-100 text-[11px] font-bold shrink-0"
            >
              <Grid2x2 className="w-3.5 h-3.5" /> Abrir 2×2×2
            </button>
            <button
              onClick={() => handleOpenSubdivide('open_box')}
              title="Abrir cavidade/nicho no bloco"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-cyan-500/25 hover:bg-cyan-500/40 text-cyan-100 text-[11px] font-bold shrink-0"
            >
              <BoxSelect className="w-3.5 h-3.5" /> Abrir Nicho
            </button>
            <button
              onClick={handleSliceCut}
              title="Cortar metade da área selecionada"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-orange-500/25 hover:bg-orange-500/40 text-orange-100 text-[11px] font-bold shrink-0"
            >
              <Scissors className="w-3.5 h-3.5" /> Cortar 1/2
            </button>
            <button
              onClick={handleHollow}
              title="Escavar interior deixando paredes ocas"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/40 text-indigo-100 text-[11px] font-bold shrink-0"
            >
              <Box className="w-3.5 h-3.5" /> Escavar Oco
            </button>
            <button
              onClick={() => handleApplyPaintToSelection()}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-fuchsia-500/25 hover:bg-fuchsia-500/40 text-fuchsia-100 text-[11px] font-bold shrink-0"
            >
              <Paintbrush className="w-3.5 h-3.5" /> Aplicar Cor/Textura
            </button>
            <button
              onClick={handleDuplicateSel}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-100 text-[11px] font-bold shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> Clonar
            </button>
            <button
              onClick={handleCopySelection}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-100 text-[11px] font-bold shrink-0"
            >
              <Copy className="w-3.5 h-3.5" /> Copiar
            </button>
            {clipboard.length > 0 && (
              <button
                onClick={handlePasteClipboard}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-teal-500/25 hover:bg-teal-500/40 text-teal-100 text-[11px] font-bold shrink-0"
              >
                <ClipboardPaste className="w-3.5 h-3.5" /> Colar
              </button>
            )}
            <button
              onClick={handleSeparatePart}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-purple-500/25 hover:bg-purple-500/40 text-purple-100 text-[11px] font-bold shrink-0"
            >
              <Layers className="w-3.5 h-3.5" /> Separar Peça
            </button>
            <button
              onClick={() => handleMoveSel({ x: 0, y: 1, z: 0 })}
              title="Subir seleção"
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-100 shrink-0"
            >
              ↑Y
            </button>
            <button
              onClick={() => handleMoveSel({ x: 0, y: -1, z: 0 })}
              title="Descer seleção"
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-100 shrink-0"
            >
              ↓Y
            </button>
            <button
              onClick={handleDeleteSelection}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-500/30 hover:bg-rose-500/50 text-rose-100 text-[11px] font-bold shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" /> Apagar
            </button>
          </div>
        </div>
      )}

      {/* DRAGGABLE & PINNABLE CLEAN GLASS HUD PANEL */}
      <div
        ref={hudPanelRef}
        className={`z-30 ${
          hudPinned
            ? 'fixed right-2.5 bottom-16 sm:top-16 sm:bottom-auto'
            : 'fixed right-3 top-20'
        } w-[min(320px,calc(100vw-20px))] rounded-2xl bg-slate-950/78 backdrop-blur-xl border border-white/15 shadow-2xl text-slate-100 transition-shadow ${
          isHudDragging ? 'ring-2 ring-amber-300/60 shadow-amber-500/20' : ''
        }`}
      >
        {/* HUD Header: Drag Handle + Pin/Float + Collapse */}
        <div
          onPointerDown={(e) => {
            if (!hudPinned) startHudDrag(e);
          }}
          className={`flex items-center justify-between px-3 py-2 border-b border-white/10 ${
            hudPinned ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-200">
            <GripHorizontal className="w-4 h-4 text-slate-400" />
            <span>Ferramentas 3D</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => {
                setHudPinned((prev) => {
                  const next = !prev;
                  if (next) resetHudPos();
                  return next;
                });
              }}
              title={hudPinned ? 'Soltar painel para arrastar livremente' : 'Fixar painel na tela'}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold border ${
                hudPinned
                  ? 'bg-sky-500/20 border-sky-400/35 text-sky-200'
                  : 'bg-amber-400/20 border-amber-300/40 text-amber-200'
              }`}
            >
              {hudPinned ? <Pin className="w-3 h-3" /> : <PinOff className="w-3 h-3" />}
              {hudPinned ? 'Fixo' : 'Flutuante'}
            </button>
            <button
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setHudCollapsed((c) => !c)}
              title={hudCollapsed ? 'Expandir painel' : 'Minimizar painel'}
              className="p-1 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300"
            >
              {hudCollapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {!hudCollapsed && (
          <div className="p-2.5 space-y-2.5 max-h-[62vh] overflow-y-auto">
            {/* Clean 3-tab switcher */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/30">
              <button
                onClick={() => setHudTab('build')}
                className={`py-1 rounded-lg text-[11px] font-bold transition ${
                  hudTab === 'build'
                    ? 'bg-amber-400 text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Construir
              </button>
              <button
                onClick={() => setHudTab('colors')}
                className={`py-1 rounded-lg text-[11px] font-bold transition ${
                  hudTab === 'colors'
                    ? 'bg-amber-400 text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Cor & Textura
              </button>
              <button
                onClick={() => setHudTab('world')}
                className={`py-1 rounded-lg text-[11px] font-bold transition ${
                  hudTab === 'world'
                    ? 'bg-amber-400 text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Sol & Peças
              </button>
            </div>

            {hudTab === 'build' && (
              <div className="space-y-2.5">
                {/* Primary Tool Grid */}
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'add' as VoxelTool, label: 'Bloco', icon: Box },
                    { id: 'paint' as VoxelTool, label: 'Pintar', icon: Paintbrush },
                    { id: 'erase' as VoxelTool, label: 'Apagar', icon: Eraser },
                    { id: 'select' as VoxelTool, label: 'Selecionar', icon: MousePointer2 },
                    { id: 'eyedropper' as VoxelTool, label: 'Sugar', icon: Pipette },
                    { id: 'orbit' as VoxelTool, label: 'Girar', icon: Move },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = tool === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setTool(item.id)}
                        className={`flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl text-[11px] font-bold border transition ${
                          active
                            ? 'bg-amber-400/25 border-amber-300 text-amber-200 shadow-sm'
                            : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Selection sub-modes */}
                {tool === 'select' && (
                  <div className="space-y-1 p-2 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-amber-200">
                      Modo de Seleção
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {[
                        { id: 'box' as VoxelSelectMode, label: 'Caixa', icon: SquareDashedMousePointer },
                        { id: 'face' as VoxelSelectMode, label: 'Face', icon: Layers },
                        { id: 'single' as VoxelSelectMode, label: '1 Bloco', icon: MousePointer2 },
                        { id: 'color' as VoxelSelectMode, label: 'Cor', icon: Palette },
                        { id: 'part' as VoxelSelectMode, label: 'Peça', icon: Combine },
                      ].map((m) => {
                        const Icon = m.icon;
                        return (
                          <button
                            key={m.id}
                            onClick={() => setSelectMode(m.id)}
                            className={`flex items-center justify-center gap-1 py-1 px-1.5 rounded-lg text-[10px] font-bold ${
                              selectMode === m.id
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-white/5 text-slate-300 hover:bg-white/10'
                            }`}
                          >
                            <Icon className="w-3 h-3" /> {m.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Depth & Rapid Drag Draw + Mirror X */}
                <div className="p-2 rounded-xl bg-white/5 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300">Profundidade</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setDepth((d) => Math.max(1, d - 1))}
                        className="p-1 rounded-lg bg-white/10 hover:bg-white/20"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center font-extrabold text-amber-300">{depth}</span>
                      <button
                        onClick={() => setDepth((d) => Math.min(8, d + 1))}
                        className="p-1 rounded-lg bg-white/10 hover:bg-white/20"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => setDragDrawMode((v) => !v)}
                      className={`flex items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-bold border ${
                        dragDrawMode
                          ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                          : 'bg-white/5 border-white/10 text-slate-300'
                      }`}
                    >
                      <Hand className="w-3.5 h-3.5" />
                      {dragDrawMode ? 'Arrastar ON' : 'Toque 1×1'}
                    </button>

                    <button
                      onClick={() => setMirrorX((v) => !v)}
                      className={`flex items-center justify-center gap-1 py-1.5 rounded-xl text-[11px] font-bold border ${
                        mirrorX
                          ? 'bg-sky-500/20 border-sky-400/40 text-sky-200'
                          : 'bg-white/5 border-white/10 text-slate-300'
                      }`}
                    >
                      <FlipHorizontal className="w-3.5 h-3.5" />
                      Espelho X
                    </button>
                  </div>

                  {clipboard.length > 0 && (
                    <button
                      onClick={handlePasteClipboard}
                      className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-teal-500/20 hover:bg-teal-500/35 border border-teal-400/35 text-teal-100 text-[11px] font-bold"
                    >
                      <ClipboardPaste className="w-3.5 h-3.5" /> Colar {clipboard.length} blocos
                    </button>
                  )}
                </div>

                {/* Reset Island Quick Button */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleExpandIsland}
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-200 text-[11px] font-bold"
                  >
                    <Maximize2 className="w-3.5 h-3.5" /> Aumentar Ilha
                  </button>
                  <button
                    onClick={handleClearScene}
                    className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 text-[11px] font-bold"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Limpar
                  </button>
                </div>
              </div>
            )}

            {hudTab === 'colors' && (
              <div className="space-y-2.5">
                {/* Realistic Biome & Material Picker */}
                <div className="space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Material Realista do Bloco
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {MATERIAL_CHOICES.map((m) => {
                      const active = activeMaterial === m.id && !activeTextureId;
                      return (
                        <button
                          key={m.id}
                          onClick={() => {
                            setActiveMaterial(m.id);
                            setActiveTextureId(undefined);
                            if (m.id !== 'block') setColor(m.defaultColor);
                          }}
                          className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold border ${
                            active
                              ? 'bg-amber-400/25 border-amber-300 text-amber-100'
                              : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-sm border border-white/25"
                            style={{ backgroundColor: m.swatch }}
                          />
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Block Texture Painter */}
                <div className="space-y-1.5 p-2 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-200">
                      Texturas no Bloco
                    </span>
                    <button
                      onClick={() => setTexturePainterOpen(true)}
                      className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[10px] font-extrabold"
                    >
                      <Palette className="w-3 h-3" /> Desenhar Textura
                    </button>
                  </div>

                  {(Object.values(sceneData.textures || {}) as VoxelTextureDef[]).length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(Object.values(sceneData.textures || {}) as VoxelTextureDef[]).map((tex) => {
                        const active = activeMaterial === 'custom' && activeTextureId === tex.id;
                        return (
                          <button
                            key={tex.id}
                            onClick={() => {
                              setActiveMaterial('custom');
                              setActiveTextureId(tex.id);
                              if (selectedKeys.length > 0) {
                                handleApplyPaintToSelection('custom', tex.id);
                              }
                            }}
                            title={`Usar textura ${tex.name}`}
                            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold border ${
                              active
                                ? 'bg-amber-400/30 border-amber-300 text-amber-100'
                                : 'bg-black/30 border-white/10 text-slate-200'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-sm"
                              style={{ backgroundColor: tex.pixels[0] || '#f5c258' }}
                            />
                            {tex.name}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[10px] text-slate-400">
                      Desenhe janelas, tijolos ou runas 8×8 e aplique nos blocos 3D!
                    </p>
                  )}
                </div>

                {/* 48-Color Swatch Grid */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                    <span>48 CORES SÓLIDAS</span>
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => {
                        setColor(e.target.value);
                        setActiveMaterial('block');
                        setActiveTextureId(undefined);
                      }}
                      className="w-6 h-5 rounded bg-transparent border-0 cursor-pointer"
                    />
                  </div>
                  <div className="grid grid-cols-8 gap-1">
                    {VOXEL_PALETTE.map((hex) => {
                      const active = color.toLowerCase() === hex.toLowerCase() && activeMaterial === 'block';
                      return (
                        <button
                          key={hex}
                          onClick={() => {
                            setColor(hex);
                            setActiveMaterial('block');
                            setActiveTextureId(undefined);
                          }}
                          className={`aspect-square rounded-md border transition ${
                            active
                              ? 'border-white scale-110 ring-2 ring-amber-300 z-10'
                              : 'border-white/15 hover:scale-105'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {hudTab === 'world' && (
              <div className="space-y-2.5">
                {/* Dynamic Sun Time Lighting */}
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-1.5 text-amber-200">
                      <Sun className="w-4 h-4" /> Luz Solar & Sombras
                    </span>
                    <span className="text-[11px] text-sky-200">{sunProfileLabel}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={sunTime}
                    onChange={(e) => setSunTime(Number(e.target.value))}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                  <div className="grid grid-cols-4 gap-1 text-[10px]">
                    <button onClick={() => setSunTime(10)} className="py-1 rounded bg-white/5 hover:bg-white/15">Manhã</button>
                    <button onClick={() => setSunTime(42)} className="py-1 rounded bg-white/5 hover:bg-white/15">Meio-dia</button>
                    <button onClick={() => setSunTime(75)} className="py-1 rounded bg-white/5 hover:bg-white/15">Pôr do Sol</button>
                    <button onClick={() => setSunTime(92)} className="py-1 rounded bg-white/5 hover:bg-white/15">Noite</button>
                  </div>
                </div>

                {/* Ocean, Clouds, AutoRotate & Ambient Occlusion */}
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    onClick={() => setShowOcean((v) => !v)}
                    className={`flex items-center justify-center gap-1 py-1.5 rounded-xl text-[10px] font-bold border ${
                      showOcean
                        ? 'bg-sky-500/20 border-sky-400/40 text-sky-100'
                        : 'bg-white/5 border-white/10 text-slate-300'
                    }`}
                  >
                    <Waves className="w-3.5 h-3.5" /> Mar
                  </button>
                  <button
                    onClick={() => setAoEnabled((v) => !v)}
                    title="Oclusão Ambiente nos blocos e quinas"
                    className={`flex items-center justify-center gap-1 py-1.5 rounded-xl text-[10px] font-bold border ${
                      aoEnabled
                        ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-100'
                        : 'bg-white/5 border-white/10 text-slate-300'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Oclusão AO
                  </button>
                  <button
                    onClick={() => setAutoRotate((v) => !v)}
                    className={`flex items-center justify-center gap-1 py-1.5 rounded-xl text-[10px] font-bold border ${
                      autoRotate
                        ? 'bg-amber-500/20 border-amber-400/40 text-amber-100'
                        : 'bg-white/5 border-white/10 text-slate-300'
                    }`}
                  >
                    <RotateCw className="w-3.5 h-3.5" /> Girar
                  </button>
                </div>

                {/* Parts list & Explode */}
                <div className="p-2 rounded-xl bg-white/5 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                    <span>Peças ({sceneData.parts.length})</span>
                    {sceneData.parts.length > 1 && (
                      <button
                        onClick={handleMergeParts}
                        className="text-[10px] text-amber-300 hover:underline"
                      >
                        Unir Tudo
                      </button>
                    )}
                  </div>

                  {sceneData.parts.length > 1 && (
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <span>Explodir</span>
                      <input
                        type="range"
                        min={0}
                        max={2}
                        step={0.1}
                        value={explodeFactor}
                        onChange={(e) => setExplodeFactor(Number(e.target.value))}
                        className="flex-1 accent-amber-400"
                      />
                    </div>
                  )}

                  <div className="space-y-1 max-h-28 overflow-y-auto">
                    {sceneData.parts.map((part) => (
                      <div
                        key={part.id}
                        className={`flex items-center justify-between px-2 py-1 rounded-lg text-[11px] cursor-pointer ${
                          activePartId === part.id
                            ? 'bg-amber-400/20 border border-amber-300/40 text-amber-100'
                            : 'bg-black/25 text-slate-300'
                        }`}
                        onClick={() => setActivePartId(part.id)}
                      >
                        <span className="truncate font-semibold">{part.name}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTogglePartVisible(part.id);
                          }}
                          className="p-0.5 text-slate-300 hover:text-white"
                        >
                          {part.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-slate-500" />}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Export & Saved Creations */}
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={handleExportOBJ}
                    className="flex items-center justify-center gap-1 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold"
                  >
                    <Download className="w-3.5 h-3.5" /> Exportar .OBJ
                  </button>
                  <button
                    onClick={handleExportPNG}
                    className="flex items-center justify-center gap-1 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold"
                  >
                    <Camera className="w-3.5 h-3.5" /> Foto .PNG
                  </button>
                </div>

                {savedList.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Salvos ({savedList.length})
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {savedList.slice(0, 6).map((sv) => (
                        <button
                          key={sv.id}
                          onClick={() => {
                            commitScene(cloneScene(sv), `Carregado: ${sv.name}`);
                            setSelectedKeys([]);
                          }}
                          className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-semibold truncate max-w-[130px]"
                        >
                          {sv.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* CUSTOM BLOCK PIXEL TEXTURE PAINTER MODAL */}
      <BlockTexturePainterModal
        isOpen={texturePainterOpen}
        onClose={() => setTexturePainterOpen(false)}
        palette={VOXEL_PALETTE}
        initialColor={color}
        onSaveTexture={handleSaveCustomTexture}
      />
    </div>
  );
};
