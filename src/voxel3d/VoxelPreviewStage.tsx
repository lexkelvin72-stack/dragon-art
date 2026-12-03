import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  buildDragonPreset,
  buildIslandPreset,
  buildRobotPreset,
  buildWarriorPreset,
} from './voxelPresets';
import {
  buildOrganicIslandHandle,
  createCartoonOceanSystem,
  disposeOrganicIslandHandle,
  type CartoonOceanSystem,
  type IslandVisualHandle,
} from './voxelIslandMesh';
import { buildRealisticMaterialSet } from './voxelTextures';
import {
  ISLAND_GROUND_Y,
  VOXEL_SCALE,
  VoxelCell,
  VoxelMaterialKind,
  VoxelSceneData,
  voxelKey,
} from './voxelTypes';
import { sound } from '../sound';

export type VoxelPresetKey = 'warrior' | 'dragon' | 'robot' | 'empty' | 'island';

interface VoxelPreviewStageProps {
  onOpenStudio: (preset: VoxelPresetKey) => void;
}

const PREVIEW_MODELS: {
  key: Exclude<VoxelPresetKey, 'empty'>;
  label: string;
  badge: string;
  build: () => VoxelSceneData;
}[] = [
  { key: 'warrior', label: 'Guerreiro na Ilha 3D', badge: '6 peças', build: buildWarriorPreset },
  { key: 'dragon', label: 'Dragãozinho 3D', badge: '4 peças', build: buildDragonPreset },
  { key: 'robot', label: 'Robô Mecha 3D', badge: '4 peças', build: buildRobotPreset },
  { key: 'island', label: 'Ilha Livre 3D', badge: 'Terreno + Ondinhas', build: () => buildIslandPreset(10.5) },
];

export const VoxelPreviewStage: React.FC<VoxelPreviewStageProps> = ({ onOpenStudio }) => {
  const [activeKey, setActiveKey] = useState<Exclude<VoxelPresetKey, 'empty'>>('warrior');
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const islandHandleRef = useRef<IslandVisualHandle | null>(null);
  const oceanSystemRef = useRef<CartoonOceanSystem | null>(null);
  const threeSceneRef = useRef<THREE.Scene | null>(null);
  const matsRef = useRef<Record<VoxelMaterialKind, THREE.MeshStandardMaterial> | null>(null);
  const boxGeoRef = useRef<THREE.BoxGeometry | null>(null);
  const rotYRef = useRef(0.5);
  const dragRef = useRef<{ active: boolean; lastX: number }>({ active: false, lastX: 0 });

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#6dc2f7');
    scene.fog = new THREE.FogExp2('#9cd8fa', 0.011);
    threeSceneRef.current = scene;

    const w = el.clientWidth || 340;
    const h = el.clientHeight || 220;
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 220);
    camera.position.set(16, 13, 21);
    camera.lookAt(0, 4.5, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight('#d6f0ff', '#475c3c', 0.92);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight('#fff8ea', 1.9);
    dir.position.set(22, 32, 20);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 2;
    dir.shadow.camera.far = 90;
    dir.shadow.camera.left = -22;
    dir.shadow.camera.right = 22;
    dir.shadow.camera.top = 22;
    dir.shadow.camera.bottom = -22;
    dir.shadow.bias = -0.0006;
    scene.add(dir);

    // Cartoon turquoise ocean with shoreline waves + planar reflection
    const oceanSys = createCartoonOceanSystem(10.5, 256);
    oceanSys.uniforms.uSunDir.value.copy(dir.position).normalize();
    scene.add(oceanSys.group);
    oceanSystemRef.current = oceanSys;

    // Floating soft clouds
    const cloudsGroup = new THREE.Group();
    const cloudMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.95,
      transparent: true,
      opacity: 0.88,
    });
    const puffGeo = new THREE.SphereGeometry(1, 10, 10);
    for (let c = 0; c < 6; c++) {
      const cluster = new THREE.Group();
      cluster.position.set(-28 + c * 11, 18 + (c % 2) * 3, -24 - (c % 3) * 8);
      for (let p = 0; p < 3; p++) {
        const puff = new THREE.Mesh(puffGeo, cloudMat);
        puff.scale.set(3.2, 1.35, 2.1);
        puff.position.set((p - 1) * 2.3, (p % 2) * 0.6, 0);
        cluster.add(puff);
      }
      cloudsGroup.add(cluster);
    }
    scene.add(cloudsGroup);

    const bGeo = new THREE.BoxGeometry(0.992, 0.992, 0.992);
    bGeo.setAttribute('uv1', bGeo.attributes.uv);
    boxGeoRef.current = bGeo;
    matsRef.current = buildRealisticMaterialSet();

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);
    modelGroupRef.current = modelGroup;

    const onResize = () => {
      if (!el) return;
      const nw = el.clientWidth || 340;
      const nh = el.clientHeight || 220;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!dragRef.current.active) {
        rotYRef.current += 0.008;
      }
      if (modelGroupRef.current) {
        modelGroupRef.current.rotation.y = rotYRef.current;
      }
      if (oceanSystemRef.current) {
        oceanSystemRef.current.uniforms.uTime.value += 1.0 / 60.0;
      }
      for (const cl of cloudsGroup.children) {
        cl.position.x += 0.014;
        if (cl.position.x > 42) cl.position.x = -42;
      }
      if (islandHandleRef.current) {
        const now = performance.now() * 0.001;
        islandHandleRef.current.palmCrowns.forEach((crown, idx) => {
          crown.rotation.z = Math.sin(now * 1.4 + idx * 1.3) * 0.045;
        });
      }
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      disposeOrganicIslandHandle(islandHandleRef.current);
      islandHandleRef.current = null;
      oceanSystemRef.current?.dispose();
      oceanSystemRef.current = null;
      puffGeo.dispose();
      cloudMat.dispose();
      boxGeoRef.current?.dispose();
      if (matsRef.current) {
        (Object.values(matsRef.current) as THREE.MeshStandardMaterial[]).forEach((m) => {
          m.map?.dispose();
          m.bumpMap?.dispose();
          m.aoMap?.dispose();
          m.dispose();
        });
      }
      renderer.dispose();
      threeSceneRef.current = null;
      modelGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = modelGroupRef.current;
    const geo = boxGeoRef.current;
    const mats = matsRef.current;
    if (!group || !geo || !mats) return;

    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      child.traverse((obj) => {
        if (obj instanceof THREE.InstancedMesh) {
          obj.geometry.dispose();
          obj.dispose();
        }
      });
    }
    disposeOrganicIslandHandle(islandHandleRef.current);
    islandHandleRef.current = null;

    const modelDef = PREVIEW_MODELS.find((m) => m.key === activeKey) || PREVIEW_MODELS[0];
    const data = modelDef.build();

    if (oceanSystemRef.current) {
      oceanSystemRef.current.uniforms.uIslandRadius.value = data.islandRadius || 10.5;
    }

    // Smooth sculpted organic cartoon island beneath the preview model
    const islandHandle = buildOrganicIslandHandle(data.islandRadius || 10.5, data.dirtStamps || []);
    group.add(islandHandle.group);
    islandHandleRef.current = islandHandle;

    const cells = Object.values(data.voxels) as VoxelCell[];
    if (cells.length === 0) {
      group.rotation.y = rotYRef.current;
      return;
    }

    const voxelHolder = new THREE.Group();
    voxelHolder.scale.setScalar(VOXEL_SCALE);
    voxelHolder.position.y = ISLAND_GROUND_Y + 0.5 * VOXEL_SCALE;
    group.add(voxelHolder);

    const buckets = new Map<VoxelMaterialKind, VoxelCell[]>();
    for (const c of cells) {
      const mk: VoxelMaterialKind = c.material || 'block';
      const arr = buckets.get(mk) || [];
      arr.push(c);
      buckets.set(mk, arr);
    }

    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();

    for (const [mk, arr] of buckets.entries()) {
      const mat = mats[mk] || mats.block;
      const bGeo = geo.clone();
      const aoData = new Float32Array(arr.length * 4);
      const mesh = new THREE.InstancedMesh(bGeo, mat, arr.length);
      mesh.castShadow = mk !== 'glass';
      mesh.receiveShadow = true;
      const isBiomeTex =
        mk === 'grass' || mk === 'dirt' || mk === 'sand' || mk === 'stone' || mk === 'wood';

      arr.forEach((v, i) => {
        dummy.position.set(v.x, v.y, v.z);
        dummy.scale.setScalar(v.scale || 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        tmpCol.set(isBiomeTex ? '#ffffff' : v.color);
        mesh.setColorAt(i, tmpCol);

        const s = v.scale || 1;
        const hasBelowSide =
          Boolean(data.voxels[voxelKey(v.x - s, v.y - s, v.z)]) ||
          Boolean(data.voxels[voxelKey(v.x + s, v.y - s, v.z)]) ||
          Boolean(data.voxels[voxelKey(v.x, v.y - s, v.z - s)]) ||
          Boolean(data.voxels[voxelKey(v.x, v.y - s, v.z + s)]);
        aoData[i * 4] = v.y <= 0.2 ? 0.72 : hasBelowSide ? 0.8 : 0.96;
        aoData[i * 4 + 1] = 0.96;
        aoData[i * 4 + 2] = 0.92;
        aoData[i * 4 + 3] = 1.0;
      });
      bGeo.setAttribute('aInstAO', new THREE.InstancedBufferAttribute(aoData, 4));
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      voxelHolder.add(mesh);
    }

    group.rotation.y = rotYRef.current;
  }, [activeKey]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
      {/* Palco 3D Ao Vivo Rotativo com Ilha + Água Refletiva */}
      <div className="md:col-span-7 relative rounded-lg overflow-hidden border-2 border-[#8b5a2b] bg-[#140d08] min-h-[220px] sm:min-h-[250px] shadow-[inset_0_0_24px_rgba(0,0,0,0.75)]">
        <div
          ref={mountRef}
          onPointerDown={(e) => {
            dragRef.current = { active: true, lastX: e.clientX };
          }}
          onPointerMove={(e) => {
            if (!dragRef.current.active) return;
            const dx = e.clientX - dragRef.current.lastX;
            dragRef.current.lastX = e.clientX;
            rotYRef.current += dx * 0.014;
          }}
          onPointerUp={() => {
            dragRef.current.active = false;
          }}
          onPointerCancel={() => {
            dragRef.current.active = false;
          }}
          onPointerLeave={() => {
            dragRef.current.active = false;
          }}
          className="w-full h-[220px] sm:h-[260px] touch-pan-y cursor-grab active:cursor-grabbing"
        />
        <div className="absolute top-2.5 left-2.5 px-2 py-1 rounded bg-[#140d08]/80 backdrop-blur-sm border border-[#6e4826] text-[9px] font-black uppercase text-[#f5c258] pointer-events-none flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#4ade80] animate-pulse" />
          Ilha 3D ao Vivo • Arraste p/ Girar
        </div>
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onOpenStudio(activeKey);
          }}
          className="absolute bottom-2.5 right-2.5 px-3 py-1.5 rounded-md bg-[var(--accent-color)] hover:brightness-110 border-2 border-[#f0c46c] text-[#fff6e3] text-[10px] font-black uppercase shadow-[0_3px_0_#090503] active:translate-y-0.5 transition-all"
        >
          Entrar na Ilha 3D →
        </button>
      </div>

      {/* Modelos 3D Selecionáveis + Ações Rápidas */}
      <div className="md:col-span-5 flex flex-col justify-between gap-2.5">
        <div className="space-y-2">
          <div className="text-[10px] font-black uppercase text-[#f5c258] tracking-wider">
            Escolha um cenário ou modelo na ilha:
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {PREVIEW_MODELS.map((m) => {
              const isSelected = activeKey === m.key;
              return (
                <div
                  key={m.key}
                  className={`flex items-center justify-between gap-2 p-2 rounded-md border-2 transition-all ${
                    isSelected
                      ? 'bg-[#2e1f14] border-[#f5c258] shadow-[0_3px_0_#090503]'
                      : 'bg-[#1b120c] border-[#523722] hover:border-[#8b5a2b]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setActiveKey(m.key);
                    }}
                    className="flex-1 text-left min-w-0"
                  >
                    <div className="text-xs font-black text-[#f6ead3] truncate">{m.label}</div>
                    <div className="text-[10px] font-bold text-[#9c8262]">{m.badge}</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onOpenStudio(m.key);
                    }}
                    className="px-2.5 py-1 rounded bg-[#2d573b] hover:bg-[#386e4a] border border-[#549e6b] text-[#fff6e3] text-[9px] font-black uppercase shrink-0"
                  >
                    Abrir
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onOpenStudio('empty');
          }}
          className="w-full py-2 px-3 rounded-md bg-gradient-to-r from-[#1c3252] to-[#284770] hover:brightness-110 border-2 border-[#60a5fa] text-[#e0f2fe] text-xs font-black uppercase shadow-[0_3px_0_#090503] active:translate-y-0.5 transition-all"
        >
          🏝️ Criar do Zero na Ilha 3D
        </button>
      </div>
    </div>
  );
};
