import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory, Encoding } from "@capacitor/filesystem";
import { Toast } from "@capacitor/toast";
import React, { useState, useRef, useEffect, useCallback } from "react";

import {
  Play,
  Pause,
  Plus,
  Trash2,
  Download,
  Undo,
  Redo,
  PaintBucket,
  Eraser,
  Pencil,
  ChevronLeft,
  Copy,
  ClipboardPaste,
  Video,
  Layers as LayersIcon,
  Palette,
  Circle,
  Film,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Pipette,
  Minus,
  Square,
  ChevronRight,
  ChevronDown,
  Lock,
  Unlock,
  Merge,
  Settings,
  ZoomIn,
  ZoomOut,
  Maximize,
  Grid,
  ImagePlus,
  Move,
  Maximize2,
  ArrowRight,
  X,
  Hand,
  Brush,
  Type,
  HelpCircle,
  PlayCircle,
  BookOpen,
  FolderOpen,
  Star,
  Droplet,
  Sun,
  Moon,
  Folder,
  MonitorCheck,
  Save,
  Scissors,
  Volume2,
  VolumeX,
  Keyboard,
  GripVertical,
  Share2,
  Check,
  ExternalLink,
  Image as ImageIcon,
  Zap,
  Gamepad,
  Compass,
  FolderHeart,
  Trash,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Camera,
  Bookmark,
  PanelBottom,
} from "lucide-react";
import { CONFIG } from './config';
import {
  motion,
  AnimatePresence,
  Reorder,
} from "motion/react";
import { AjustesPanel } from "./components/editor/AjustesPanel";
import { HexColorPicker } from "react-colorful";
import { ProjectConfig, AnimationAudioClip } from "./types";
import { sound } from "./sound";
import { useFluidDrag } from "./utils/useFluidDrag";
import { animationAudio } from "./services/animationAudio";
import { AudioFxPanel } from "./components/editor/AudioFxPanel";
import { VoxelStudioModal } from "./voxel3d/VoxelStudioModal";

import { TopBar } from "./components/editor/TopBar";
import {
  PixelPencilIcon,
  PixelPaletteIcon,
  PixelLayersIcon,
  PixelFramesIcon,
  PixelSparklesIcon,
  PixelCompassIcon,
  PixelSelectIcon,
} from "./components/PixelIcons";
import { DrawingTipsModal } from "./components/DrawingTipsModal";
import { BottomBar } from "./components/editor/BottomBar";
import { EbookModal } from "./components/EbookModal";
import { ImagePaletteExtractorModal } from "./components/ImagePaletteExtractorModal";
import { FloatingControls } from "./components/editor/FloatingControls";
import { LayerPanel } from "./components/editor/LayerPanel";
import { FramePanel, DockedTimelineStrip, MiniCanvas } from "./components/editor/FramePanel";
import { videoStorage, SavedVideo } from "./services/videoStorage";
import { generateId } from "./utils";
import { PaletteManager } from "./components/editor/PaletteManager";
import { TimelapsePanel } from "./components/editor/TimelapsePanel";
import { DesktopModeLayout } from "./components/editor/DesktopModeLayout";
import { cleanPixelJaggies, generateAutoShading } from "./services/aiPixelService";

// New Imports
import {
  DEFAULT_PALETTE,
  PREDEFINED_PALETTES,
  THEMED_PALETTES,
  ColorPalette,
} from "./constants/Palettes";
import { ProfessionalColorPicker } from "./components/ProfessionalColorPicker";
import GIF from "gif.js";
import {
  TextObject,
  TextLayerOverlay,
  TextPreviewCanvas,
  getTextMetrics,
} from "./components/TextOverlays";
import { MiniLayerCanvas } from "./components/MiniLayerCanvas";
import { SandColorCanvas } from "./components/editor/SandColorCanvas";

type Tool =
  | "pencil"
  | "eraser"
  | "fill"
  | "erase-fill"
  | "picker"
  | "shape"
  | "select"
  | "hand"
  | "text"
  | "blur"
  | "smudge"
  | "airbrush"
  | "batch"
  | "gradient"
  | "contour-fill"
  | "trace";
type LightingEffect = "none" | "lighten" | "darken";
type PanelType =
  | "colors"
  | "pencil"
  | "fill"
  | "shape"
  | "layers"
  | "frames"
  | "ajustes"
  | "text"
  | "select"
  | "resize"
  | "effects"
  | "batch"
  | "timelapse"
  | null;
type ShapeType = "line" | "rect" | "circle" | "rope";
type BrushType =
  | "solid-square"
  | "solid-circle"
  | "soft"
  | "spray"
  | "dither"
  | "cross"
  | "diagonal"
  | "horizontal"
  | "vertical"
  | "noise"
  | "gradient"
  | "hatch-right"
  | "hatch-left"
  | "hatch-cross"
  | "dots-dense"
  | "dots-sparse"
  | "checker"
  | "zigzag"
  | "weave"
  | "bricks"
  | "stars"
  | "diamond"
  | "star"
  | "heart"
  | "hexagon"
  | "triangle"
  | "cross-thick"
  | "ring"
  | "dots-random"
  | "splatter"
  | "marker"
  | "grid"
  | "grid-diagonal"
  | "waves"
  | "scales"
  | "wood"
  | "marble"
  | "clouds"
  | "leaves"
  | "hatch-diagonal-right"
  | "hatch-diagonal-left";

export interface Layer {
  id: string;
  name: string;
  data: string[];
  visible: boolean;
  locked?: boolean;
  alphaLock?: boolean;
  opacity?: number;
}

export interface Frame {
  id: string;
  layers: Layer[];
  texts?: TextObject[];
}

interface SelectionState {
  x: number;
  y: number;
  w: number;
  h: number;
  data: string[];
  originalW: number;
  originalH: number;
  angle?: number;
}

export default function Editor({
  config,
  onBack,
  onRegisterBackHandler,
  onUnregisterBackHandler,
  isPro: isProProp = false,
  userName = "Artista Pixel",
}: {
  config: ProjectConfig;
  onBack: () => void;
  onRegisterBackHandler?: (handler: () => void) => void;
  onUnregisterBackHandler?: () => void;
  isPro?: boolean;
  userName?: string;
}) {
  const isPro = true;
  const prevSelectionMaskRef = useRef<boolean[] | null>(null);
  const [showEbookModal, setShowEbookModal] = useState(false);
  const [width, setWidth] = useState(() => Math.max(1, Number(config.width) || 32));
  const [height, setHeight] = useState(() => Math.max(1, Number(config.height) || 32));
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // State
  const containerRef = useRef<HTMLDivElement>(null);

  const [desktopMode, setDesktopMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("pixel_desktop_mode");
    return saved === "true";
  });

  useEffect(() => {
    localStorage.setItem("pixel_desktop_mode", String(desktopMode));
  }, [desktopMode]);

  const [autoShadingActive, setAutoShadingActive] = useState<boolean>(() => {
    return localStorage.getItem("pixel_auto_shading") === "true";
  });

  useEffect(() => {
    localStorage.setItem("pixel_auto_shading", String(autoShadingActive));
  }, [autoShadingActive]);

  const [layoutMode, setLayoutMode] = useState<'classic' | 'modern' | 'minimal'>(() => {
    const saved = localStorage.getItem("pixel_layout_mode");
    return (saved as any) || "classic";
  });

  useEffect(() => {
    localStorage.setItem("pixel_layout_mode", layoutMode);
    document.documentElement.setAttribute("data-layout-mode", layoutMode);
  }, [layoutMode]);

  const [frames, setFrames] = useState<Frame[]>(() => {
    if (
      config.frames &&
      Array.isArray(config.frames) &&
      config.frames.length > 0
    ) {
      return config.frames;
    }
    const w = Math.max(1, Number(config.width) || 32);
    const h = Math.max(1, Number(config.height) || 32);
    return [
      {
        id: generateId(),
        layers: [
          {
            id: generateId(),
            name: "Camada 1",
            data: new Array(w * h).fill(""),
            visible: true,
            opacity: 1,
          },
        ],
      },
    ];
  });
  const [currentFrame, setCurrentFrame] = useState(0);
  const [currentLayer, setCurrentLayer] = useState(0);

  const [currentColor, setCurrentColor] = useState(DEFAULT_PALETTE[0]);
  const [currentTool, setCurrentTool] = useState<Tool>("pencil");
  const currentToolRef = useRef(currentTool);
  useEffect(() => {
    currentToolRef.current = currentTool;
  }, [currentTool]);
  const [currentShape, setCurrentShape] = useState<ShapeType>("line");
  const [brushSize, setBrushSize] = useState(1);
  const [eraserSize, setEraserSize] = useState(1);
  const [perfectStrokeEnabled, setPerfectStrokeEnabled] = useState(() => {
    return localStorage.getItem("pixel_perfect_stroke") === "true";
  });
  const [pixelPerfect, setPixelPerfect] = useState(false);
  const [precisionMode, setPrecisionMode] = useState(false);
  const [uiVisible, setUiVisible] = useState(true);
  const activeStrokeFrames = useRef<Frame[] | null>(null);
  const [brushType, setBrushType] = useState<BrushType>("solid-square");
  const [brushSolidColor, setBrushSolidColor] = useState(true);
  const [brushTrack, setBrushTrack] = useState(true);
  const [brushSpacing, setBrushSpacing] = useState(1);
  const [brushOpacity, setBrushOpacity] = useState(1);
  const [ropeState, setRopeState] = useState<{
    phase: "idle" | "drawing" | "curving";
    start: { x: number; y: number } | null;
    end: { x: number; y: number } | null;
    control: { x: number; y: number } | null;
  }>({ phase: "idle", start: null, end: null, control: null });
  const ropeTimer = useRef<any>(null);
  const lazyPos = useRef<{ x: number; y: number } | null>(null);
  const targetLazyPos = useRef<{ x: number; y: number } | null>(null);

  const drawRope = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    size: number,
    layerData: string[]
  ) => {
    let lastX = x0;
    let lastY = y0;
    const dist = Math.sqrt(Math.pow(x2 - x0, 2) + Math.pow(y2 - y0, 2));
    const steps = Math.max(20, Math.floor(dist * 2));
    
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const x = Math.round((1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * x1 + t * t * x2);
      const y = Math.round((1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * y1 + t * t * y2);
      
      drawLine(lastX, lastY, x, y, color, size, layerData);
      lastX = x;
      lastY = y;
    }
    return layerData;
  };

  // History stores the layers and texts of the current frame
  const [history, setHistory] = useState<
    { layers: Layer[]; texts: TextObject[] }[]
  >(() => {
    if (frames && frames.length > 0 && frames[0].layers) {
      return [{ 
        layers: frames[0].layers.map(l => ({ ...l, data: [...l.data] })), 
        texts: frames[0].texts ? [...frames[0].texts] : [] 
      }];
    }
    return [];
  });
  const [historyIndex, setHistoryIndex] = useState(0);

  // Helper functions moved here after state initialization
  function saveToHistory(
    layers: Layer[],
    texts: TextObject[] = frames[currentFrame]?.texts || []
  ) {
    const clonedLayers = layers.map(l => ({ ...l, data: [...l.data] }));
    const clonedTexts = Array.isArray(texts) ? [...texts] : [];
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push({ layers: clonedLayers, texts: clonedTexts });
    if (newHistory.length > 30) newHistory.shift();
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }

  function updateCurrentLayer(
    newLayerData: string[],
    saveHistoryFlag = true,
    newTexts?: TextObject[]
  ) {
    const newFrames = [...frames];
    const frameIdx = currentFrame;
    const layerIdx = currentLayer;
    if (!newFrames[frameIdx]) return;

    const newLayers = [...newFrames[frameIdx].layers];
    if (!newLayers[layerIdx]) return;

    newLayers[layerIdx] = { ...newLayers[layerIdx], data: newLayerData };
    newFrames[frameIdx] = {
      ...newFrames[frameIdx],
      layers: newLayers,
      texts: newTexts !== undefined ? newTexts : newFrames[frameIdx].texts,
    };
    setFrames(newFrames);
    if (saveHistoryFlag) {
      saveToHistory(newLayers, newFrames[frameIdx].texts);
    }
  }

  function handleUndo() {
    if (historyIndex > 0) {
      const undoneSnapshot = {
        layers: frames[currentFrame].layers.map(l => ({ ...l, data: [...l.data] })),
        texts: frames[currentFrame].texts ? [...frames[currentFrame].texts] : [],
      };
      setDeletedHistory((prev) => [
        {
          id: `undo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          type: "undo" as const,
          name: `Ação Desfeita (Quadro #${currentFrame + 1})`,
          data: undoneSnapshot,
          timestamp: Date.now(),
        },
        ...prev,
      ].slice(0, 40));

      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      const newFrames = [...frames];
      const restoredLayers = history[newIndex].layers.map(l => ({ ...l, data: [...l.data] }));
      const restoredTexts = history[newIndex].texts ? [...history[newIndex].texts] : [];
      newFrames[currentFrame] = {
        ...newFrames[currentFrame],
        layers: restoredLayers,
        texts: restoredTexts,
      };
      setFrames(newFrames);
      setSelection(null);
      sound.playClick();
      setToolIndicator({ tool: "Desfazer" as any, timestamp: Date.now() });
      if (window.navigator.vibrate) window.navigator.vibrate(50);
    }
  }

  function handleRedo() {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      const newFrames = [...frames];
      const restoredLayers = history[newIndex].layers.map(l => ({ ...l, data: [...l.data] }));
      const restoredTexts = history[newIndex].texts ? [...history[newIndex].texts] : [];
      newFrames[currentFrame] = {
        ...newFrames[currentFrame],
        layers: restoredLayers,
        texts: restoredTexts,
      };
      setFrames(newFrames);
      setSelection(null);
      sound.playClick();
      setToolIndicator({ tool: "Refazer" as any, timestamp: Date.now() });
      if (window.navigator.vibrate) window.navigator.vibrate(50);
    }
  }

  function addFrame() {
    const newFrames = [...frames];
    const w = width;
    const h = height;
    newFrames.push({
      id: generateId(),
      layers: [
        {
          id: generateId(),
          name: "Camada 1",
          data: new Array(w * h).fill(""),
          visible: true,
          opacity: 1,
        },
      ],
    });
    setFrames(newFrames);
    setCurrentFrame(newFrames.length - 1);
    setCurrentLayer(0);
    sound.playClick();
  }
  const [isPlaying, setIsPlaying] = useState(false);
  const [fps, setFps] = useState(() => config.fps || 8);
  const [showGrid, setShowGrid] = useState(false);
  const [gridOpacity, setGridOpacity] = useState(0.4);
  const [gridSize, setGridSize] = useState(16);
  const [gridMode, setGridMode] = useState<'lines' | 'dots' | 'checkerboard'>('checkerboard');
  const [gridOnlyOnZoom, setGridOnlyOnZoom] = useState(false);
  const [showGridSettings, setShowGridSettings] = useState(false);
  const [seamlessMode, setSeamlessMode] = useState(false);
  const [seamlessOpacity, setSeamlessOpacity] = useState<number>(1.0);
  const [seamlessBorders, setSeamlessBorders] = useState<boolean>(true);
  const [seamlessType, setSeamlessType] = useState<'3x3' | '5x5' | 'horizontal' | 'vertical'>('3x3');
  const [showPaletteExtractorModal, setShowPaletteExtractorModal] = useState(false);

  // Guide Lines state
  interface GuideLine {
    id: string;
    type: 'horizontal' | 'vertical' | 'angle';
    position: number; // 0-100 percentage for h/v, degrees for angle
    color: string;
    originX?: number; // 0-100 for angle origin
    originY?: number;
  }
  const [guideLines, setGuideLines] = useState<GuideLine[]>([]);
  const [showGuidePanel, setShowGuidePanel] = useState(false);
  const [guideLinesVisible, setGuideLinesVisible] = useState(true);
  const [guideColor, setGuideColor] = useState('#00ffff');
  const [guideOpacity, setGuideOpacity] = useState(0.5);
  const [guideGroups, setGuideGroups] = useState<{ id: string; name: string; lines: GuideLine[] }[]>([]);
  const [showBatchActions, setShowBatchActions] = useState(false);

  const deleteAllFrames = () => {
    if (window.confirm("Deseja apagar TODOS os frames? Esta ação não pode ser desfeita.")) {
      const emptyFrame = {
        id: generateId(),
        layers: [{ id: generateId(), name: "Camada 1", data: new Array(width * height).fill(""), visible: true, locked: false, opacity: 1 }],
        texts: [],
      };
      setFrames([emptyFrame]);
      setCurrentFrame(0);
      setHistory([{ layers: emptyFrame.layers, texts: [] }]);
      setHistoryIndex(0);
      sound.playClick();
    }
  };

  const [renamingLayerId, setRenamingLayerId] = useState<string | null>(null);
  const [renamingValue, setRenamingValue] = useState("");
  const [onionSkin, setOnionSkin] = useState(true);
  const [onionSkinPast, setOnionSkinPast] = useState(1);
  const [onionSkinFuture, setOnionSkinFuture] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showSaveSuccess, setShowSaveSuccess] = useState<{
    visible: boolean;
    path: string;
  }>({ visible: false, path: "" });
  const [shareStatus, setShareStatus] = useState<
    "idle" | "generating" | "success" | "error"
  >("idle");
  const [exportType, setExportType] = useState<
    "image" | "video" | "spritesheet"
  >("image");
  const [exportResolution, setExportResolution] = useState<
    "normal" | "hd" | "4k" | "8k" | "16k"
  >("normal");
  const [exportLoops, setExportLoops] = useState<number>(1);
  const [panelMinimized, setPanelMinimized] = useState(false);
  const [panelStates, setPanelStates] = useState<
    Record<string, { x: number; y: number; w: number; h: number }>
  >({
    frames: { x: 0, y: 0, w: 500, h: 480 },
    pencil: { x: 0, y: 0, w: 320, h: 450 },
    colors: { x: 0, y: 0, w: 320, h: 450 },
    layers: { x: 0, y: 0, w: 320, h: 450 },
    effects: { x: 0, y: 0, w: 400, h: 600 },
  });

  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const FREE_LAYER_LIMIT = 3;

  const getPanelState = (panel: string) => {
    return panelStates[panel] || { x: 0, y: 0, w: 320, h: 450 };
  };

  const [audioClips, setAudioClips] = useState<AnimationAudioClip[]>(() =>
    Array.isArray(config.audioClips) ? config.audioClips : []
  );
  const [showAudioFxModal, setShowAudioFxModal] = useState(false);
  const [showVoxelStudioModal, setShowVoxelStudioModal] = useState(false);
  const [timelineDocked, setTimelineDocked] = useState<boolean>(() => {
    return localStorage.getItem("dragonart_timeline_docked") === "true";
  });

  useEffect(() => {
    localStorage.setItem("dragonart_timeline_docked", String(timelineDocked));
  }, [timelineDocked]);

  const updatePanelState = (
    panel: string,
    updates: Partial<{ x: number; y: number; w: number; h: number }>
  ) => {
    setPanelStates((prev) => ({
      ...prev,
      [panel]: { ...getPanelState(panel), ...updates },
    }));
  };

  const [appBackground, setAppBackground] = useState<string>(() => {
    return localStorage.getItem("pixel_app_background") || "var(--bg-app)";
  });

  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [previousAppBackground, setPreviousAppBackground] = useState(localStorage.getItem("pixel_app_background") || "var(--bg-app)");

  const [bgBlur, setBgBlur] = useState<number>(() => {
    const saved = localStorage.getItem("pixel_bg_blur");
    return saved ? parseFloat(saved) : 0;
  });

  const [bgBrightness, setBgBrightness] = useState<number>(() => {
    const saved = localStorage.getItem("pixel_bg_brightness");
    return saved ? parseFloat(saved) : 1;
  });

  useEffect(() => {
    localStorage.setItem("pixel_app_background", appBackground);
  }, [appBackground]);

  useEffect(() => {
    localStorage.setItem("pixel_bg_blur", String(bgBlur));
  }, [bgBlur]);

  useEffect(() => {
    localStorage.setItem("pixel_bg_brightness", String(bgBrightness));
  }, [bgBrightness]);

  useEffect(() => {
    localStorage.setItem("pixel_perfect_stroke", String(perfectStrokeEnabled));
  }, [perfectStrokeEnabled]);

  const [showCanvasBorder, setShowCanvasBorder] = useState<boolean>(() => {
    return localStorage.getItem("pixel_show_canvas_border") !== "false";
  });

  useEffect(() => {
    localStorage.setItem("pixel_show_canvas_border", String(showCanvasBorder));
  }, [showCanvasBorder]);

  const [uiScale, setUiScale] = useState<number>(() => {
    const saved = localStorage.getItem("pixel_ui_scale");
    return saved ? parseFloat(saved) : 1.0;
  });

  useEffect(() => {
    localStorage.setItem("pixel_ui_scale", uiScale.toString());
    document.documentElement.style.setProperty('--ui-scale', uiScale.toString());
  }, [uiScale]);

  const [showUiToggle, setShowUiToggle] = useState<boolean>(() => {
    const saved = localStorage.getItem("pixel_show_ui_toggle");
    return saved !== null ? saved === "true" : true;
  });

  useEffect(() => {
    localStorage.setItem("pixel_show_ui_toggle", String(showUiToggle));
  }, [showUiToggle]);

  const [activePanel, setActivePanel] = useState<PanelType>(null);

  const currentPanelPos = activePanel ? getPanelState(activePanel) : { x: 0, y: 0 };
  const {
    panelRef: mainPanelRef,
    isDragging: isMainPanelDragging,
    startDrag: startMainPanelDrag,
  } = useFluidDrag({
    initialPos: { x: currentPanelPos.x, y: currentPanelPos.y },
    syncKey: `${activePanel || 'none'}_${timelineDocked}`,
    threshold: 0,
    keepHeaderVisibleMargin: 44,
    onDragEnd: (pos) => {
      if (activePanel) {
        updatePanelState(activePanel, { x: pos.x, y: pos.y });
      }
    },
  });

  const toggleBatchActions = () => {
    sound.playClick();
    if (activePanel === "batch") {
      setActivePanel(null);
    } else {
      setActivePanel("batch");
      closePanelsExceptFrames();
    }
  };

  const togglePanel = (panel: PanelType) => {
    sound.playClick();
    setActivePanel((prev) => {
      const newVal = prev === panel ? null : panel;
      if (newVal) {
        setShowQuickPalette(false);
        setPanelMinimized(false);
      }
      return newVal;
    });
  };

  const handleResize = (e: React.PointerEvent, direction: string) => {
    if (!activePanel) return;
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const { w: startW, h: startH } = getPanelState(activePanel);

    const onPointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      const updates: any = {};
      if (direction.includes("e")) updates.w = Math.max(200, startW + dx);
      if (direction.includes("w")) updates.w = Math.max(200, startW - dx);
      if (direction.includes("s")) updates.h = Math.max(100, startH + dy);
      if (direction.includes("n")) updates.h = Math.max(100, startH - dy);
      updatePanelState(activePanel, updates);
    };

    const onPointerUp = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  const [deletedHistory, setDeletedHistory] = useState<
    {
      id: string;
      type: "clear" | "layer" | "frame" | "undo";
      name: string;
      data: any;
      timestamp: number;
    }[]
  >([]);
  const [showDeletedHistory, setShowDeletedHistory] = useState(false);
  const [showTrashFirstTip, setShowTrashFirstTip] = useState(false);

  useEffect(() => {
    if (deletedHistory.length > 0 && !localStorage.getItem("dragonart_trash_tip_editor_seen")) {
      localStorage.setItem("dragonart_trash_tip_editor_seen", "1");
      setShowTrashFirstTip(true);
    }
  }, [deletedHistory.length]);
  const [deletedFrame, setDeletedFrame] = useState<{
    frame: Frame;
    index: number;
  } | null>(null);
  const [showClearHistoryConfirm, setShowClearHistoryConfirm] = useState(false);
  const [showSavePrompt, setShowSavePrompt] = useState(false);
  const [saveToast, setSaveToast] = useState<{
    message: string;
    visible: boolean;
  }>({ message: "", visible: false });
  const [showTutorials, setShowTutorials] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');

  // Hint toast that appears when entering the editor
  const [showEditorHint, setShowEditorHint] = useState(true);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  useEffect(() => {
    const completed = localStorage.getItem('dragonart_tutorial_editor_completed');
    if (!completed) {
      const timer = setTimeout(() => setIsTutorialOpen(true), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setShowEditorHint(false), 6000);
    return () => clearTimeout(timer);
  }, []);

  const [showFloatingToolSwitcher, setShowFloatingToolSwitcher] =
    useState(false);
  const [floatingToolSwitcherPos, setFloatingToolSwitcherPos] = useState({
    x: 0,
    y: 0,
  });
  const [hoveredQuickTool, setHoveredQuickTool] = useState<Tool | null>(null);
  const longPressToolTimer = useRef<NodeJS.Timeout | null>(null);
  const longPressStartPos = useRef<{ x: number; y: number } | null>(null);

  const [selection, setSelection] = useState<SelectionState | null>(null);
  const [selectionAction, setSelectionAction] = useState<
    "create" | "move" | "scale" | "rotate" | null
  >(null);
  const [selectionStart, setSelectionStart] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const selectionActionRef = useRef<"create" | "move" | "scale" | "rotate" | null>(null);
  const [selectType, setSelectType] = useState<"rect" | "magic-wand" | "lasso">(
    "magic-wand"
  );
  const [lassoPoints, setLassoPoints] = useState<{ x: number; y: number }[]>(
    []
  );
  const [selectMode, setSelectMode] = useState<"replace" | "add" | "subtract">(
    "replace"
  );
  const [selectionMask, setSelectionMask] = useState<boolean[] | null>(null);
  const [selectionTolerance, setSelectionTolerance] = useState(0);
  const [wandContiguous, setWandContiguous] = useState(true);
  const [clipboard, setClipboard] = useState<SelectionState | null>(null);
  const [resizeInput, setResizeInput] = useState({
    w: config.width,
    h: config.height,
  });

  const [pasteCount, setPasteCount] = useState(0);
  const lastPastePos = useRef<{ x: number; y: number } | null>(null);

  const applyResize = (newW: number, newH: number) => {
    if (newW === width && newH === height) return;
    sound.playClick();
    
    const newFrames = frames.map(frame => {
      const newLayers = frame.layers.map(layer => {
        const newData = new Array(newW * newH).fill("");
        for (let y = 0; y < Math.min(height, newH); y++) {
          for (let x = 0; x < Math.min(width, newW); x++) {
            newData[x + y * newW] = layer.data[x + y * width];
          }
        }
        return { ...layer, data: newData };
      });
      return { ...frame, layers: newLayers };
    });
    
    setFrames(newFrames);
    setWidth(newW);
    setHeight(newH);
    // Note: To be safe, we reset history to prevent mismatch crashes
    setHistory([{ layers: newFrames[currentFrame].layers, texts: newFrames[currentFrame].texts || [] }]);
    setHistoryIndex(0);
    setSaveToast({ message: `Tela alterada para ${newW}x${newH}`, visible: true });
    setTimeout(() => setSaveToast({ message: "", visible: false }), 2000);
  };

  const trashLongPressTimer = useRef<NodeJS.Timeout | null>(null);
  const isTrashLongPress = useRef(false);

  const [showBrushSizeIndicator, setShowBrushSizeIndicator] = useState(false);
  const brushSizeTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [flashingLayerId, setFlashingLayerId] = useState<string | null>(null);
  const [layerBadge, setLayerBadge] = useState<{ text: string; x: number; y: number } | null>(null);

  const triggerLayerFlash = useCallback((layerId: string) => {
    setFlashingLayerId(layerId);
    setTimeout(() => {
      setFlashingLayerId((prev) => (prev === layerId ? null : prev));
    }, 800);
  }, []);

  const showAutoSelectBadge = useCallback((name: string, x: number, y: number) => {
    setLayerBadge({ text: name, x, y });
    setTimeout(() => {
      setLayerBadge(null);
    }, 1500);
  }, []);

  useEffect(() => {
    setShowBrushSizeIndicator(true);
    if (brushSizeTimerRef.current) clearTimeout(brushSizeTimerRef.current);
    brushSizeTimerRef.current = setTimeout(() => {
      setShowBrushSizeIndicator(false);
    }, 1000);
    return () => {
      if (brushSizeTimerRef.current) clearTimeout(brushSizeTimerRef.current);
    };
  }, [brushSize]);

  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const lastTwoFingerDownTime = useRef<number | null>(null);
  const twoFingerHasMoved = useRef<boolean>(false);
  const threeFingerHasMoved = useRef<boolean>(false);
  const maxFingersInGesture = useRef<number>(0);
  const lastOneFingerTapTime = useRef<number>(0);
  const initialPinchAngle = useRef<number | null>(null);
  const initialRotation = useRef<number>(0);
  const pinchRotateUnlockedRef = useRef<boolean>(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  // RAF-throttled pan/zoom accumulators — prevents 100+ re-renders/sec during gestures
  const pendingPanDelta = useRef({ x: 0, y: 0 });
  const pendingZoom = useRef<number | null>(null);
  const pendingRotation = useRef<number | null>(null);
  const rafGestureId = useRef<number | null>(null);

  const flushGestureUpdates = useCallback(() => {
    rafGestureId.current = null;
    const dx = pendingPanDelta.current.x;
    const dy = pendingPanDelta.current.y;
    if (dx !== 0 || dy !== 0) {
      setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
      pendingPanDelta.current.x = 0;
      pendingPanDelta.current.y = 0;
    }
    if (pendingZoom.current !== null) {
      setZoom(pendingZoom.current);
      pendingZoom.current = null;
    }
    if (pendingRotation.current !== null) {
      setRotation(pendingRotation.current);
      pendingRotation.current = null;
    }
  }, []);

  const scheduleGestureFlush = useCallback(() => {
    if (rafGestureId.current === null) {
      rafGestureId.current = requestAnimationFrame(flushGestureUpdates);
    }
  }, [flushGestureUpdates]);

  const [sfxEnabled, setSfxEnabled] = useState(sound.isSfxEnabled());
  const [bgmEnabled, setBgmEnabled] = useState(sound.isBgmEnabled());

  const toggleSfx = () => {
    const newVal = !sfxEnabled;
    sound.setSfxEnabled(newVal);
    setSfxEnabled(newVal);
  };

  const toggleBgm = () => {
    const newVal = !bgmEnabled;
    sound.setBgmEnabled(newVal);
    setBgmEnabled(newVal);
  };

  const getSoundParams = () => {
    // Zoom: higher zoom (larger canvas on screen) -> more muffled/lower frequency
    const zoomMuffle = Math.min(0.8, Math.max(0, (zoom - 1) / 8));

    // Resolution: higher resolution (smaller pixels) -> faster and muffled sound
    // base res ref: 64x64 = 4096
    const resValue = width * height;
    const resSpeed = Math.min(3, 1 + resValue / 12000);
    const resMuffle = Math.min(0.5, resValue / 20000);

    return {
      muffle: Math.min(1, zoomMuffle + resMuffle),
      speed: resSpeed,
    };
  };

  const [isDraggingPan, setIsDraggingPan] = useState(false);
  const [showLayerSettings, setShowLayerSettings] = useState(false);
  const [layerThumbBg, setLayerThumbBg] = useState<
    "transparent" | "white" | "black"
  >("transparent");
  const [transparentBackground, setTransparentBackground] = useState(false);
  const [ajustesInitialTab, setAjustesInitialTab] = useState<'tela' | 'ambiente'>('tela');
  const [canvasBackgroundColor, setCanvasBackgroundColor] = useState("#ffffff");
  const [previousCanvasColor, setPreviousCanvasColor] = useState("#ffffff");
  const [symmetryX, setSymmetryX] = useState(false);
  const [symmetryY, setSymmetryY] = useState(false);
  const [symmetryDiag1, setSymmetryDiag1] = useState(false);
  const [symmetryDiag2, setSymmetryDiag2] = useState(false);
  const [primarySymmetry, setPrimarySymmetry] = useState<
    "x" | "y" | "diag1" | "diag2"
  >("x");
  const [showSymmetryMenu, setShowSymmetryMenu] = useState(false);
  const symmetryLongPress = useRef<NodeJS.Timeout | null>(null);
  const [lightingEffect, setLightingEffect] = useState<LightingEffect>("none");
  const [lightingIntensity, setLightingIntensity] = useState(5);

  const [showLightingMenu, setShowLightingMenu] = useState(false);
  const lightingLongPress = useRef<NodeJS.Timeout | null>(null);
  const [showRecordingMenu, setShowRecordingMenu] = useState(false);
  const recordingLongPress = useRef<NodeJS.Timeout | null>(null);

  // Keyboard Shortcuts settings
  const defaultShortcuts: Record<string, string> = {
    pencil: "p",
    eraser: "e",
    fill: "g",
    picker: "i",
    shape: "u",
    select: "m",
    hand: "h",
    text: "t",
    undo: "z",
    redo: "ctrl+y",
    rotate: "y",
    grid: "k",
    play: " ",
    clear: "delete",
    sound: "s",
    zoomIn: "=",
    zoomOut: "-",
    resetView: "0",
    save: "ctrl+s",
    newFrame: "n",
  };

  const shortcutLabels: Record<string, string> = {
    pencil: "Lápis",
    eraser: "Borracha",
    fill: "Balde",
    picker: "Conta-gotas",
    shape: "Formas",
    select: "Seleção",
    hand: "Mover (Mão)",
    text: "Texto",
    undo: "Desfazer (Ctrl+)",
    redo: "Refazer (Ctrl+Y)",
    rotate: "Rotacionar Folha (Segurar Tecla + Scroll/Mouse)",
    grid: "Malha",
    play: "Animação",
    clear: "Limpar Camada",
    sound: "Mutar/Desmutar Som",
    zoomIn: "Zoom +",
    zoomOut: "Zoom -",
    resetView: "Resetar Zoom",
    save: "Salvar Projeto",
    newFrame: "Novo Frame",
  };

  const shortcutCategories = [
    {
      name: "Ferramentas",
      keys: [
        "pencil",
        "eraser",
        "fill",
        "picker",
        "shape",
        "select",
        "hand",
        "text",
      ],
    },
    { name: "Edição", keys: ["undo", "redo", "clear", "newFrame"] },
    {
      name: "Visualização",
      keys: ["grid", "rotate", "play", "zoomIn", "zoomOut", "resetView"],
    },
    { name: "Sistema", keys: ["save", "sound"] },
  ];

  const toggleSound = () => {
    const newSfx = !sfxEnabled;
    sound.setSfxEnabled(newSfx);
    setSfxEnabled(newSfx);
  };
  const [shortcuts, setShortcuts] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem("pixel_shortcuts");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          return { ...defaultShortcuts, ...parsed };
        }
      }
    } catch (e) {
      console.warn("Failed to parse shortcuts, using defaults");
    }
    return { ...defaultShortcuts };
  });
  const [shortcutConfigMode, setShortcutConfigMode] = useState<string | null>(
    null
  );

  const processRecorderRef = useRef<MediaRecorder | null>(null);
  const processChunksRef = useRef<BlobPart[]>([]);
  const recorderCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isActuallyRecording = useRef(false);
  const [isProcessRecording, setIsProcessRecording] = useState(false);
  const [recordingResolution, setRecordingResolution] = useState<number>(1080);

  const startProcessRecording = () => {
    sound.playClick();
    const scale = recordingResolution / Math.max(width, height);
    const rw = width * scale;
    const rh = height * scale;

    const canvas = document.createElement("canvas");
    canvas.width = rw;
    canvas.height = rh;
    recorderCanvasRef.current = canvas;

    let mimeType = "video/webm";
    if (MediaRecorder.isTypeSupported("video/webm;codecs=vp9")) {
      mimeType = "video/webm;codecs=vp9";
    } else if (MediaRecorder.isTypeSupported("video/mp4")) {
      mimeType = "video/mp4";
    }
    
    const stream = canvas.captureStream(10);
    const recorder = new MediaRecorder(stream, { mimeType });
    processChunksRef.current = [];

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) processChunksRef.current.push(e.data);
    };

    recorder.onstop = async () => {
      const blob = new Blob(processChunksRef.current, { type: mimeType });
      const videoId = generateId();
      const videoName = `Timelapse-${new Date().toLocaleTimeString().replace(/:/g, '-')}`;

      await videoStorage.saveVideo({
        id: videoId,
        name: videoName,
        blob,
        timestamp: Date.now(),
        resolution: `${Math.round(rw)}x${Math.round(rh)}`
      });

      window.dispatchEvent(new CustomEvent('video-saved'));
    };

    processRecorderRef.current = recorder;
    recorder.start();
    setIsProcessRecording(true);
    isActuallyRecording.current = true;
    
    const rctx = canvas.getContext("2d");
    if (rctx) {
      rctx.imageSmoothingEnabled = false;
    }
    
    // Initialize with white background
    if (rctx) {
      rctx.fillStyle = "#FFFFFF";
      rctx.fillRect(0, 0, rw, rh);
    }

    // Force an immediate redraw to capture the current frame
    setTimeout(() => {
      drawToCanvas(frames, currentFrame);
    }, 50);

    // The drawing to recorderCanvas is now handled exclusively by drawToCanvas
    // to ensure only complete frames are captured, eliminating flickering.
  };

  const stopProcessRecording = () => {
    sound.playClick();
    isActuallyRecording.current = false;
    if (processRecorderRef.current && processRecorderRef.current.state !== "inactive") {
      processRecorderRef.current.stop();
    }
    setIsProcessRecording(false);
  };
  const pickerColorPreview = useRef<{
    color: string;
    x: number;
    y: number;
  } | null>(null);
  const [pickerPreviewState, setPickerPreviewState] = useState<{
    color: string;
    x: number;
    y: number;
  } | null>(null);
  const selectionOffsetRef = useRef(0);
  const [showQuickPalette, setShowQuickPalette] = useState(false);
  const [quickPaletteCategory, setQuickPaletteCategory] =
    useState<string>("Oceano");
  const [toolIndicator, setToolIndicator] = useState<{
    tool: Tool;
    timestamp: number;
  } | null>(null);

  useEffect(() => {
    if (!toolIndicator) return;
    const timer = setTimeout(() => {
      setToolIndicator(null);
    }, 1000);
    return () => clearTimeout(timer);
  }, [toolIndicator]);
  const [savedUserColors, setSavedUserColors] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("pixel_saved_colors");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  });

  const [colorHistory, setColorHistory] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("pixel_color_history");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  });

  useEffect(() => {
    localStorage.setItem("pixel_saved_colors", JSON.stringify(savedUserColors));
  }, [savedUserColors]);

  useEffect(() => {
    localStorage.setItem("pixel_color_history", JSON.stringify(colorHistory));
  }, [colorHistory]);

  const [userPalettes, setUserPalettes] = useState<{name: string, colors: string[]}[]>(() => {
    try {
      const saved = localStorage.getItem("pixel_user_palettes");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  });

  useEffect(() => {
    localStorage.setItem("pixel_user_palettes", JSON.stringify(userPalettes));
  }, [userPalettes]);

  const addToColorHistory = useCallback((color: string) => {
    if (!color || color === "" || color === "transparent") return;
    setColorHistory((prev) => {
      const filtered = prev.filter(
        (c) => c.toLowerCase() !== color.toLowerCase()
      );
      return [color, ...filtered].slice(0, 24);
    });
  }, []);

  const saveColorToFavorites = useCallback((color: string) => {
    sound.playClick();
    setSavedUserColors((prev) => {
      if (prev.some((c) => c.toLowerCase() === color.toLowerCase()))
        return prev;
      return [...prev, color];
    });
  }, []);

  const removeColorFromFavorites = useCallback((color: string) => {
    sound.playClick();
    setSavedUserColors((prev) =>
      prev.filter((c) => c.toLowerCase() !== color.toLowerCase())
    );
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (selectionMask || selection) {
      interval = setInterval(() => {
        selectionOffsetRef.current = (selectionOffsetRef.current + 0.5) % 8;
      }, 50);
    }
    return () => clearInterval(interval);
  }, [selectionMask, selection]);

  const [recordingFeedback, setRecordingFeedback] = useState<{
    type: "tool" | "color" | "intensity" | "effect";
    value: string;
    timestamp: number;
  } | null>(null);

  const triggerFeedback = useCallback(
    (type: "tool" | "color" | "intensity" | "effect", value: string) => {
      if (!isActuallyRecording.current) return;
      setRecordingFeedback({ type, value, timestamp: Date.now() });
      setTimeout(() => setRecordingFeedback(null), 1500);
    },
    []
  );

  const getExportScale = useCallback(
    (resolution: "normal" | "hd" | "4k" | "8k" | "16k") => {
      if (resolution === "normal") return 10;
      if (resolution === "hd") return Math.max(1, Math.ceil(1080 / height));
      if (resolution === "4k") return Math.max(1, Math.ceil(2160 / height));
      if (resolution === "8k") return Math.max(1, Math.ceil(4320 / height));
      if (resolution === "16k") return Math.max(1, Math.ceil(8640 / height));
      return 10;
    },
    [height]
  );

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = reader.result as string;
        resolve(base64data.split(",")[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const addWatermark = (canvas: HTMLCanvasElement, artistName: string) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const fontSize = Math.max(9, Math.floor(canvas.height * 0.018));
    const pad = fontSize * 0.5;
    const text = `DragonArt \u00b7 ${artistName}`;

    ctx.save();
    ctx.font = `bold ${fontSize}px Inter, -apple-system, sans-serif`;
    const metrics = ctx.measureText(text);
    const rectW = metrics.width + pad * 2;
    const rectH = fontSize + pad;
    const margin = fontSize * 0.4;
    const x = canvas.width - rectW - margin;
    const y = canvas.height - rectH - margin;

    const r = Math.max(4, fontSize * 0.4);
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + rectW - r, y);
    ctx.quadraticCurveTo(x + rectW, y, x + rectW, y + r);
    ctx.lineTo(x + rectW, y + rectH - r);
    ctx.quadraticCurveTo(x + rectW, y + rectH, x + rectW - r, y + rectH);
    ctx.lineTo(x + r, y + rectH);
    ctx.quadraticCurveTo(x, y + rectH, x, y + rectH - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = 0.06;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.globalAlpha = 0.55;
    ctx.fillStyle = "#ffffff";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText(text, x + pad, y + rectH / 2);

    ctx.restore();
  };

  const saveToNativeGallery = async (
    data: string,
    fileName: string,
    isVideo = false
  ) => {
    if (!Capacitor.isNativePlatform()) return false;
    try {
      // Feedback inicial
      await Toast.show({ text: "Iniciando salvamento...", duration: "short" });

      if (Capacitor.getPlatform() === "android") {
        const perm = await Filesystem.checkPermissions();
        if (perm.publicStorage !== "granted") {
          await Toast.show({
            text: "O Dragon Art precisa de acesso ao seu armazenamento para salvar na galeria.",
            duration: "long",
          });
          const request = await Filesystem.requestPermissions();
          if (request.publicStorage !== "granted") {
            await Toast.show({
              text: "Permissao negada. Por favor, autorize nas configuracoes do celular.",
              duration: "long",
            });
          }
        }
      }

      // Tentativa 1: Pasta de Midia (Galeria)
      try {
        const folder = isVideo ? "DCIM/DragonArt" : "Pictures/DragonArt";
        const path = `${folder}/${fileName}`;

        await Filesystem.writeFile({
          path: path,
          data: data,
          directory: Directory.ExternalStorage,
          recursive: true,
        });

        setShowSaveSuccess({ visible: true, path: folder });
        await Toast.show({
          text: `Salvo na Galeria (${folder})!`,
          duration: "long",
        });
        return true;
      } catch (e) {
        console.warn("Falha ao salvar na galeria, tentando Documentos...", e);

        // Tentativa 2: Pasta de Documentos
        const docPath = `DragonArt/${fileName}`;
        await Filesystem.writeFile({
          path: docPath,
          data: data,
          directory: Directory.Documents,
          recursive: true,
        });

        setShowSaveSuccess({ visible: true, path: "Documents/DragonArt" });
        await Toast.show({
          text: "Salvo em Documentos/DragonArt",
          duration: "long",
        });
        return true;
      }
    } catch (err) {
      console.error("Erro fatal ao salvar:", err);
      await Toast.show({
        text: "Erro ao salvar arquivo. Verifique se ha espaco no celular.",
        duration: "long",
      });
      return false;
    }
  };

  const isSpacePressed = useRef(false);
  const isRotateKeyPressed = useRef(false);
  const [isRotateKeyDown, setIsRotateKeyDown] = useState(false);
  const isDraggingText = useRef(false);
  const textDragOffset = useRef({ x: 0, y: 0 });
  const [isSpaceDown, setIsSpaceDown] = useState(false);
  const [sizeAdjustHUD, setSizeAdjustHUD] = useState<{ visible: boolean; size: number; tool: string } | null>(null);

  const [textInput, setTextInput] = useState("");
  const [textPos, setTextPos] = useState<{ x: number; y: number } | null>(null);
  const [showTextInput, setShowTextInput] = useState(false);
  const [textSize, setTextSize] = useState(8);
  const [textFont, setTextFont] = useState("monospace");
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const hiddenInputRef = useRef<HTMLInputElement>(null);
  const [textResizeAction, setTextResizeAction] = useState<{
    x: number;
    y: number;
    initialSize: number;
  } | null>(null);
  const [textDragAction, setTextDragAction] = useState<boolean>(false);
  const [is3D, setIs3D] = useState(false);
  const [show3DSettings, setShow3DSettings] = useState(false);
  const [rotationX, setRotationX] = useState(50);
  const [rotationY, setRotationY] = useState(-30);
  const [autoRotate3D, setAutoRotate3D] = useState(false);
  const [autoRotateSpeed, setAutoRotateSpeed] = useState(1);
  const [sizePressureEnabled, setSizePressureEnabled] = useState(true);
  const [opacityPressureEnabled, setOpacityPressureEnabled] = useState(true);
  const [penEraserActive, setPenEraserActive] = useState(false);
  const [penHoverCoords, setPenHoverCoords] = useState<{ x: number; y: number; pressure: number } | null>(null);
  const [penSensitivity, setPenSensitivity] = useState(1.0);
  const [activePenPopover, setActivePenPopover] = useState<'size' | 'opacity' | null>(null);
  const [showPenQuickBar, setShowPenQuickBar] = useState(true);

  React.useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();
    
    const loop = (time: number) => {
      if (autoRotate3D && is3D) {
        const delta = time - lastTime;
        setRotationY(prev => prev + (autoRotateSpeed * delta * 0.05));
      }
      lastTime = time;
      if (autoRotate3D && is3D) {
        animationFrameId = requestAnimationFrame(loop);
      }
    };
    
    if (autoRotate3D && is3D) {
      animationFrameId = requestAnimationFrame(loop);
    }
    
    return () => cancelAnimationFrame(animationFrameId);
  }, [autoRotate3D, is3D, autoRotateSpeed]);




  useEffect(() => {
    return () => {
      if (
        processRecorderRef.current &&
        processRecorderRef.current.state !== "inactive"
      ) {
        processRecorderRef.current.stop();
      }
    };
  }, []);

  // Register back handler for Android back button
  useEffect(() => {
    if (onRegisterBackHandler) {
      onRegisterBackHandler(() => setShowSavePrompt(true));
    }
    return () => {
      if (onUnregisterBackHandler) onUnregisterBackHandler();
    };
  }, [onRegisterBackHandler, onUnregisterBackHandler]);

  const showSaveToast = (message: string) => {
    setSaveToast({ message, visible: true });
    setTimeout(
      () => setSaveToast((prev) => ({ ...prev, visible: false })),
      3000
    );
  };

  const isToolLongPress = useRef(false);
  const toolPointerStart = useRef<{ y: number; startSize: number; tool: string } | null>(null);

  const handleToolPointerDown = (tool: Tool, e: React.PointerEvent) => {
    toolPointerStart.current = {
      y: e.clientY,
      startSize: tool === "eraser" ? eraserSize : brushSize,
      tool: tool === "eraser" ? "Borracha" : "Lápis",
    };
    
    if (longPressToolTimer.current) clearTimeout(longPressToolTimer.current);
    longPressToolTimer.current = setTimeout(() => {
      isToolLongPress.current = true;
      sound.playClick();
      if (window.navigator.vibrate) window.navigator.vibrate(30);
    }, 350);
  };

  const handleToolPointerMoveDrag = useCallback((e: PointerEvent) => {
    if (isToolLongPress.current && toolPointerStart.current) {
      const dy = e.clientY - toolPointerStart.current.y;
      const deltaSize = Math.round(-dy / 12);
      const newSize = Math.max(1, Math.min(64, toolPointerStart.current.startSize + deltaSize));
      
      if (currentTool === "eraser") {
        setEraserSize(newSize);
      } else {
        setBrushSize(newSize);
      }
      
      setSizeAdjustHUD({
        visible: true,
        size: newSize,
        tool: toolPointerStart.current.tool,
      });
    }
  }, [currentTool, brushSize, eraserSize]);

  const handleToolPointerUp = useCallback(() => {
    if (longPressToolTimer.current) {
      clearTimeout(longPressToolTimer.current);
      longPressToolTimer.current = null;
    }
    isToolLongPress.current = false;
    toolPointerStart.current = null;
    setTimeout(() => setSizeAdjustHUD(null), 800);
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => handleToolPointerMoveDrag(e);
    const onUp = () => handleToolPointerUp();
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [handleToolPointerMoveDrag, handleToolPointerUp]);

  const selectTool = useCallback(
    (tool: Tool, playSound = true) => {
      if (playSound) sound.playClick();
      setCurrentTool(tool);
      triggerFeedback("tool", tool);
      setToolIndicator({ tool, timestamp: Date.now() });
    },
    [triggerFeedback]
  );

  const selectColor = useCallback(
    (color: string, playSound = true) => {
      if (playSound) sound.playColorSound();
      setCurrentColor(color);
      addToColorHistory(color);
      triggerFeedback("color", color);
    },
    [triggerFeedback, addToColorHistory]
  );

  const selectEffect = useCallback(
    (effect: LightingEffect) => {
      sound.playClick();
      setLightingEffect(effect);
      triggerFeedback("effect", effect);
    },
    [triggerFeedback]
  );

  const selectIntensity = useCallback(
    (val: number) => {
      setLightingIntensity(val);
      triggerFeedback("intensity", val.toString());
    },
    [triggerFeedback]
  );

  // Rope Physics Catch-up Loop
  useEffect(() => {
    if (currentTool === "shape" && currentShape === "rope" && ropeState.phase === "drawing") {
      let raf: number;
      const update = () => {
        if (lazyPos.current && targetLazyPos.current && ropeState.start) {
          const dx = targetLazyPos.current.x - lazyPos.current.x;
          const dy = targetLazyPos.current.y - lazyPos.current.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist > 0.1) {
            const lerpFactor = 0.25; // Professional tension
            lazyPos.current.x += dx * lerpFactor;
            lazyPos.current.y += dy * lerpFactor;
            
            const drawX = Math.round(lazyPos.current.x);
            const drawY = Math.round(lazyPos.current.y);

            // Update state and draw
            setRopeState(prev => ({ ...prev, end: { x: drawX, y: drawY } }));
            
            if (activeStrokeFrames.current && strokeStartData.current) {
              const colorToUse = currentTool === "eraser" ? "" : currentColor;
              const newLayerData = drawLine(
                ropeState.start.x,
                ropeState.start.y,
                drawX,
                drawY,
                colorToUse,
                brushSize,
                [...strokeStartData.current]
              );
              activeStrokeFrames.current[currentFrame].layers[currentLayer].data = newLayerData;
              drawToCanvas(activeStrokeFrames.current, currentFrame);
            }
          }
        }
        raf = requestAnimationFrame(update);
      };
      raf = requestAnimationFrame(update);
      return () => cancelAnimationFrame(raf);
    }
  }, [currentTool, currentShape, ropeState.phase, ropeState.start, currentFrame, currentLayer, brushSize, currentColor]);



  useEffect(() => {
    if (!textDragAction) return;

    const handleMove = (e: PointerEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      const x = Math.floor((e.clientX - rect.left) * scaleX);
      const y = Math.floor((e.clientY - rect.top) * scaleY);

      setTextPos({
        x: x - textDragOffset.current.x,
        y: y - textDragOffset.current.y,
      });
    };

    const handleUp = () => {
      setTextDragAction(false);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [textDragAction]);

  useEffect(() => {
    if (!textResizeAction) return;

    const handleMove = (e: PointerEvent) => {
      const dx = ((e.clientX - textResizeAction.x) / zoom) * 0.5;
      const newSize = Math.max(
        1,
        Math.min(500, textResizeAction.initialSize + Math.floor(dx))
      );
      setTextSize(newSize);
    };

    const handleUp = () => {
      setTextResizeAction(null);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [textResizeAction, zoom]);

  useEffect(() => {
    if (showTextInput && hiddenInputRef.current) {
      hiddenInputRef.current.focus();
    }
  }, [showTextInput]);

  const handleUndoRef = useRef<() => void>(() => {});
  const handleRedoRef = useRef<() => void>(() => {});
  const saveProjectRef = useRef<() => void>(() => {});
  const clearCurrentLayerRef = useRef<() => void>(() => {});
  const copySelectionRef = useRef<() => void>(() => {});
  const cutSelectionRef = useRef<() => void>(() => {});
  const handlePasteRef = useRef<() => void>(() => {});
  const commitSelectionRef = useRef<() => void>(() => {});
  const selectionRef = useRef<any>(null);

  useEffect(() => {
    handleUndoRef.current = handleUndo;
    handleRedoRef.current = handleRedo;
    saveProjectRef.current = saveProject;
    clearCurrentLayerRef.current = clearCurrentLayer;
    copySelectionRef.current = copySelection;
    cutSelectionRef.current = cutSelection;
    handlePasteRef.current = handlePaste;
    commitSelectionRef.current = commitSelection;
    selectionRef.current = selection;
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tagName = document.activeElement?.tagName.toLowerCase();
      const isInput =
        tagName === "input" || tagName === "textarea" || showTextInput;

      if (shortcutConfigMode) {
        e.preventDefault();
        e.stopPropagation();

        if (e.key === "Escape") {
          setShortcutConfigMode(null);
          return;
        }

        const newKey = e.key.toLowerCase();
        if (["shift", "control", "alt", "meta"].includes(newKey)) return;

        // Build composite key for ctrl/meta combos
        const compositeKey = e.ctrlKey || e.metaKey ? `ctrl+${newKey}` : newKey;

        setShortcuts((prev) => {
          const updated = { ...prev, [shortcutConfigMode]: compositeKey };
          localStorage.setItem("pixel_shortcuts", JSON.stringify(updated));
          return updated;
        });
        setShortcutConfigMode(null);
        return;
      }

      if (isInput) return;

      // Space for hand/pan tool
      if (e.code === "Space" && !e.repeat) {
        e.preventDefault();
        isSpacePressed.current = true;
        setIsSpaceDown(true);
      }

      const key = e.key.toLowerCase();
      const hasCtrl = e.ctrlKey || e.metaKey;
      const compositeKey = hasCtrl ? `ctrl+${key}` : key;
      let handled = false;

      // Ctrl/Meta combos (Desfazer / Refazer / Salvar)
      if (hasCtrl) {
        if (e.code === "KeyZ" || key === "z" || compositeKey === shortcuts.undo || key === shortcuts.undo) {
          e.preventDefault();
          if (e.shiftKey) {
            handleRedoRef.current();
          } else {
            handleUndoRef.current();
          }
          handled = true;
        } else if (e.code === "KeyY" || key === "y" || compositeKey === shortcuts.redo || key === shortcuts.redo) {
          e.preventDefault();
          handleRedoRef.current();
          handled = true;
        } else if (
          e.code === "KeyS" ||
          key === "s" ||
          compositeKey === shortcuts.save ||
          compositeKey === "ctrl+s"
        ) {
          e.preventDefault();
          saveProjectRef.current();
          setToolIndicator({ tool: "Salvo" as any, timestamp: Date.now() });
          handled = true;
        } else if (e.code === "KeyC" || key === "c") {
          e.preventDefault();
          copySelectionRef.current();
          handled = true;
        } else if (e.code === "KeyV" || key === "v") {
          e.preventDefault();
          handlePasteRef.current();
          handled = true;
        } else if (e.code === "KeyX" || key === "x") {
          e.preventDefault();
          cutSelectionRef.current();
          handled = true;
        } else if (e.code === "KeyD" || key === "d") {
          e.preventDefault();
          if (selectionRef.current) commitSelectionRef.current();
          setSelection(null);
          setSelectionMask(null);
          setSelectionAction(null);
          handled = true;
        }
      }

      // Simple key shortcuts (no ctrl)
      if (!handled && !hasCtrl) {
        if (key === shortcuts.pencil) {
          e.preventDefault();
          selectTool("pencil");
          closePanelsExceptFrames();
        } else if (key === shortcuts.eraser) {
          e.preventDefault();
          selectTool("eraser");
          closePanelsExceptFrames();
        } else if (key === shortcuts.fill) {
          e.preventDefault();
          selectTool("fill");
          closePanelsExceptFrames();
        } else if (key === shortcuts.picker) {
          e.preventDefault();
          selectTool("picker");
          closePanelsExceptFrames();
        } else if (key === shortcuts.shape) {
          e.preventDefault();
          selectTool("shape");
          closePanelsExceptFrames();
        } else if (key === shortcuts.select) {
          e.preventDefault();
          selectTool("select");
          closePanelsExceptFrames();
        } else if (key === shortcuts.hand && e.code !== "Space") {
          e.preventDefault();
          selectTool("hand");
          closePanelsExceptFrames();
        } else if (key === shortcuts.text) {
          e.preventDefault();
          selectTool("text");
          closePanelsExceptFrames();
        } else if (key === shortcuts.grid) {
          e.preventDefault();
          setShowGrid((prev) => !prev);
          setToolIndicator({ tool: "Malha" as any, timestamp: Date.now() });
        } else if (key === shortcuts.play && e.code !== "Space") {
          e.preventDefault();
          setIsPlaying((prev) => !prev);
        } else if (key === shortcuts.clear || e.code === "Delete" || e.code === "Backspace") {
          e.preventDefault();
          clearCurrentLayerRef.current();
          closePanelsExceptFrames();
          setToolIndicator({ tool: "Limpar" as any, timestamp: Date.now() });
        } else if (key === shortcuts.sound) {
          e.preventDefault();
          toggleSound();
          setToolIndicator({ tool: "Som" as any, timestamp: Date.now() });
        } else if (key === (shortcuts.rotate || "y")) {
          e.preventDefault();
          isRotateKeyPressed.current = true;
          setIsRotateKeyDown(true);
        } else if (key === shortcuts.zoomIn || key === "+") {
          e.preventDefault();
          handleZoomIn();
          setToolIndicator({ tool: "Zoom +" as any, timestamp: Date.now() });
        } else if (key === shortcuts.zoomOut) {
          e.preventDefault();
          handleZoomOut();
          setToolIndicator({ tool: "Zoom -" as any, timestamp: Date.now() });
        } else if (key === shortcuts.resetView) {
          e.preventDefault();
          handleResetView();
          setToolIndicator({ tool: "Reset" as any, timestamp: Date.now() });
        } else if (key === shortcuts.newFrame) {
          e.preventDefault();
          addFrame();
          setToolIndicator({ tool: "Frame +" as any, timestamp: Date.now() });
        }
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        isSpacePressed.current = false;
        setIsSpaceDown(false);
      }
      const key = e.key.toLowerCase();
      if (key === (shortcuts.rotate || "y")) {
        isRotateKeyPressed.current = false;
        setIsRotateKeyDown(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [showTextInput, shortcutConfigMode, shortcuts]);

  const handleAddText = () => {
    if (!textPos || !textInput) return;

    const newText: TextObject = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      text: textInput,
      x: textPos.x,
      y: textPos.y,
      color: currentColor,
      font: textFont,
      size: textSize,
      bold: isBold,
      italic: isItalic,
    };

    const newFrames = [...frames];
    const currentFrameObj = { ...newFrames[currentFrame] };
    currentFrameObj.texts = [...(currentFrameObj.texts || []), newText];
    newFrames[currentFrame] = currentFrameObj;

    setFrames(newFrames);
    saveToHistory(currentFrameObj.layers, currentFrameObj.texts);

    setShowTextInput(false);
    setTextInput("");
    setTextPos(null);
    hiddenInputRef.current?.blur();
  };

  const closePanelsExceptFrames = () => {
    setActivePanel((prev) => (prev === "frames" ? "frames" : null));
    setShowQuickPalette(false);
  };

  const [referenceImages, setReferenceImages] = useState<({
    id: string;
    url: string;
    x: number;
    y: number;
    width: number;
    height: number;
    opacity: number;
    visible: boolean;
    selected?: boolean;
    locked?: boolean;
    flipX?: boolean;
    flipY?: boolean;
    aboveCanvas?: boolean;
  })[]>([]);
  const [refAction, setRefAction] = useState<
    "move" | "scale" | "stretchX" | "stretchY" | null
  >(null);
  const [refStart, setRefStart] = useState<{
    x: number;
    y: number;
    refX: number;
    refY: number;
    refW: number;
    refH: number;
  } | null>(null);

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.5, 10));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.5, 0.5));
  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setRotation(0);
    setRotationX(50);
    setRotationY(-30);
    setIs3D(false);
  };

  // Touch/Mouse Pan logic
  const lastPanPoint = useRef({ x: 0, y: 0 });
  const activePointers = useRef<Map<number, { x: number; y: number }>>(
    new Map()
  );
  const initialPinchDist = useRef<number | null>(null);
  const initialPinchZoom = useRef<number | null>(null);
  const isDraggingZoomRef = useRef(false);

  const handlePanStart = (e: React.PointerEvent) => {
    const now = Date.now();
    if (
      now - lastOneFingerTapTime.current < 250 &&
      activePointers.current.size === 1
    ) {
      // Check if target is NOT canvas
      const target = e.target as HTMLElement;
      if (!target.closest("canvas")) {
        handleUndo();
        sound.playClick();
        if (window.navigator.vibrate) window.navigator.vibrate(50);
        lastOneFingerTapTime.current = 0;
        return;
      }
    }
    lastOneFingerTapTime.current = now;

    const isHand = currentTool === "hand" || isSpacePressed.current;
    if (
      e.target instanceof HTMLCanvasElement &&
      activePointers.current.size < 2 &&
      !isHand
    )
      return;

    // Track max fingers in this gesture
    if (activePointers.current.size > maxFingersInGesture.current) {
      maxFingersInGesture.current = activePointers.current.size;
    }

    if (activePointers.current.size >= 2) {
      if (isDrawing.current && strokeStartData.current) {
        isDrawing.current = false;
        updateCurrentLayer(strokeStartData.current, false);
      }
      if (selectionAction) {
        setSelectionAction(null);
        selectionActionRef.current = null;
        setSelectionStart(null);
      }
      if (longPressToolTimer.current) {
        clearTimeout(longPressToolTimer.current);
        longPressToolTimer.current = null;
        longPressStartPos.current = null;
      }
      setShowFloatingToolSwitcher(false);
      setIsDraggingPan(true);

      if (activePointers.current.size === 2) {
        const pts = Array.from(activePointers.current.values()) as { x: number; y: number }[];
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        initialPinchDist.current = dist;
        initialPinchZoom.current = zoom;

        const angle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
        initialPinchAngle.current = angle;
        initialRotation.current = rotation;
        pinchRotateUnlockedRef.current = Math.abs(rotation) >= 1;

        const cx = (pts[0].x + pts[1].x) / 2;
        const cy = (pts[0].y + pts[1].y) / 2;
        lastPanPoint.current = { x: cx, y: cy };
        twoFingerHasMoved.current = false;
      }

      if (activePointers.current.size === 3) {
        threeFingerHasMoved.current = false;
      }
    } else if (
      e.ctrlKey ||
      e.button === 1 ||
      e.altKey ||
      isHand ||
      !(e.target instanceof HTMLCanvasElement)
    ) {
      e.preventDefault();
      if (e.ctrlKey) {
        isDraggingZoomRef.current = true;
      } else {
        setIsDraggingPan(true);
      }
      lastPanPoint.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handlePanMove = (e: React.PointerEvent) => {
    if (activePointers.current.has(e.pointerId)) {
      activePointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Mark 3-finger gesture as moved if any movement detected
    if (activePointers.current.size >= 3) {
      threeFingerHasMoved.current = true;
    }

    if (activePointers.current.size === 2) {
      const pts = Array.from(activePointers.current.values()) as {
        x: number;
        y: number;
      }[];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      let currentZoom = zoom;
      if (initialPinchDist.current && initialPinchZoom.current) {
        const scale = dist / initialPinchDist.current;
        if (Math.abs(scale - 1) > 0.05) twoFingerHasMoved.current = true;
        currentZoom = Math.min(
          Math.max(initialPinchZoom.current * scale, 0.5),
          10
        );
        pendingZoom.current = currentZoom;
        scheduleGestureFlush();
      }

      if (initialPinchAngle.current !== null) {
        const currentAngle = Math.atan2(
          pts[1].y - pts[0].y,
          pts[1].x - pts[0].x
        );
        let angleDiff =
          (currentAngle - initialPinchAngle.current) * (180 / Math.PI);

        while (angleDiff > 180) angleDiff -= 360;
        while (angleDiff < -180) angleDiff += 360;

        // Require intentional twist (> 10deg) before unlocking rotation from 0°, so two-finger zoom/pan doesn't rotate by accident
        if (!pinchRotateUnlockedRef.current) {
          if (Math.abs(angleDiff) > 10) {
            pinchRotateUnlockedRef.current = true;
            twoFingerHasMoved.current = true;
            const snappedDiff = angleDiff > 0 ? angleDiff - 10 : angleDiff + 10;
            pendingRotation.current = (pendingRotation.current ?? rotation) + snappedDiff;
            scheduleGestureFlush();
            initialPinchAngle.current = currentAngle;
          }
        } else if (Math.abs(angleDiff) > 0.4) {
          twoFingerHasMoved.current = true;
          const nextRot = (pendingRotation.current ?? rotation) + angleDiff;
          pendingRotation.current = Math.abs(nextRot % 360) < 2 ? 0 : nextRot;
          scheduleGestureFlush();
          initialPinchAngle.current = currentAngle;
        }
      }

      const cx = (pts[0].x + pts[1].x) / 2;
      const cy = (pts[0].y + pts[1].y) / 2;
      const dx = (cx - lastPanPoint.current.x) / currentZoom;
      const dy = (cy - lastPanPoint.current.y) / currentZoom;

      if (Math.abs(dx) > 2 || Math.abs(dy) > 2)
        twoFingerHasMoved.current = true;

      pendingPanDelta.current.x += dx;
      pendingPanDelta.current.y += dy;
      scheduleGestureFlush();
      lastPanPoint.current = { x: cx, y: cy };
    } else if (isDraggingZoomRef.current && activePointers.current.size < 2) {
      const dx = (e.clientX - lastPanPoint.current.x) * 0.02;
      const dy = (lastPanPoint.current.y - e.clientY) * 0.02; // Drag up or right to zoom in
      const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      setZoom((z) => Math.min(Math.max(z + delta, 0.1), 100)); // allow deep zoom
      lastPanPoint.current = { x: e.clientX, y: e.clientY };
    } else if (isDraggingPan && activePointers.current.size < 2) {
      if (is3D) {
        // Orbit in 3D
        const dx = (e.clientX - lastPanPoint.current.x) * 0.5;
        const dy = (e.clientY - lastPanPoint.current.y) * 0.5;
        setRotationY((p) => p + dx);
        setRotationX((p) => Math.min(Math.max(p - dy, -180), 180));
        lastPanPoint.current = { x: e.clientX, y: e.clientY };
      } else {
        // Pan
        const dx = (e.clientX - lastPanPoint.current.x) / zoom;
        const dy = (e.clientY - lastPanPoint.current.y) / zoom;
        pendingPanDelta.current.x += dx;
        pendingPanDelta.current.y += dy;
        scheduleGestureFlush();
        lastPanPoint.current = { x: e.clientX, y: e.clientY };
      }
    }
  };

  const handlePanEnd = (e: React.PointerEvent) => {
    activePointers.current.delete(e.pointerId);

    // Teleport fix: If we still have one finger down, reset lastPanPoint to it
    if (activePointers.current.size === 1) {
      const remaining = Array.from(activePointers.current.values())[0] as {
        x: number;
        y: number;
      };
      lastPanPoint.current = { x: remaining.x, y: remaining.y };
    }

    if (activePointers.current.size < 2) {
      initialPinchDist.current = null;
      initialPinchZoom.current = null;
      initialPinchAngle.current = null;
    }
    if (activePointers.current.size === 0) {
      // Multi-finger tap gestures: 2 fingers = undo, 3 fingers = redo
      if (maxFingersInGesture.current === 3 && !threeFingerHasMoved.current) {
        handleRedo();
        sound.playClick();
        if (window.navigator.vibrate) window.navigator.vibrate([30, 30, 30]);
      } else if (maxFingersInGesture.current === 2 && !twoFingerHasMoved.current) {
        handleUndo();
        sound.playClick();
        if (window.navigator.vibrate) window.navigator.vibrate(50);
      }
      maxFingersInGesture.current = 0;
      setIsDraggingPan(false);
      isDraggingZoomRef.current = false;
    }
  };

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault();
        setZoom((z) => Math.min(Math.max(z - e.deltaY * 0.01, 0.5), 10));
      }
    };

    const container = document.getElementById("canvas-container");
    if (container) {
      container.addEventListener("wheel", handleWheel, { passive: false });
      return () => container.removeEventListener("wheel", handleWheel);
    }
  }, []);

  useEffect(() => {
    const selectedRef = referenceImages.find(r => r.selected);
    if (!refAction || !refStart || !selectedRef) return;

    const handleMove = (e: PointerEvent) => {
      const dx = (e.clientX - refStart.x) / zoom;
      const dy = (e.clientY - refStart.y) / zoom;

      if (refAction === "move") {
        setReferenceImages(prev => prev.map(r => r.id === selectedRef.id ? {
          ...r,
          x: refStart.refX + dx,
          y: refStart.refY + dy,
        } : r));
      } else if (refAction === "scale") {
        const ratio = refStart.refW / refStart.refH;
        const dist = Math.max(dx, dy);
        const newW = Math.max(10, refStart.refW + dist);
        const newH = newW / ratio;
        setReferenceImages(prev => prev.map(r => r.id === selectedRef.id ? {
          ...r,
          width: newW,
          height: newH,
        } : r));
      } else if (refAction === "stretchX") {
        setReferenceImages(prev => prev.map(r => r.id === selectedRef.id ? {
          ...r,
          width: Math.max(10, refStart.refW + dx),
        } : r));
      } else if (refAction === "stretchY") {
        setReferenceImages(prev => prev.map(r => r.id === selectedRef.id ? {
          ...r,
          height: Math.max(10, refStart.refH + dy),
        } : r));
      }
    };

    const handleUp = () => {
      setRefAction(null);
      setRefStart(null);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [refAction, refStart, referenceImages, zoom]);

  // Robust pixel-level thumbnail generator
  const generateProjectThumbnail = useCallback(() => {
    try {
      const thumbCanvas = document.createElement("canvas");
      thumbCanvas.width = width;
      thumbCanvas.height = height;
      const thumbCtx = thumbCanvas.getContext("2d");
      if (!thumbCtx) return "";

      thumbCtx.imageSmoothingEnabled = false;

      // Draw background
      if (!transparentBackground) {
        thumbCtx.fillStyle = canvasBackgroundColor;
        thumbCtx.fillRect(0, 0, width, height);
      }

      // Draw main active canvas if available
      if (canvasRef.current) {
        thumbCtx.drawImage(canvasRef.current, 0, 0);
      } else {
        // Fallback pixel composite across all visible layers
        const currentLayers = frames[currentFrame]?.layers || [];
        currentLayers.forEach(layer => {
          if (!layer.visible) return;
          const layerCanvas = document.createElement("canvas");
          layerCanvas.width = width;
          layerCanvas.height = height;
          const lCtx = layerCanvas.getContext("2d");
          if (!lCtx) return;
          const imgData = lCtx.createImageData(width, height);
          for (let i = 0; i < layer.data.length; i++) {
            const hex = layer.data[i];
            if (!hex) continue;
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            const a = hex.length === 9 ? parseInt(hex.slice(7, 9), 16) : 255;
            imgData.data[i * 4] = r;
            imgData.data[i * 4 + 1] = g;
            imgData.data[i * 4 + 2] = b;
            imgData.data[i * 4 + 3] = a;
          }
          lCtx.putImageData(imgData, 0, 0);
          thumbCtx.globalAlpha = layer.opacity !== undefined ? layer.opacity : 1;
          thumbCtx.drawImage(layerCanvas, 0, 0);
        });
      }

      // Scale thumbnail to 256x256
      const scaledCanvas = document.createElement("canvas");
      scaledCanvas.width = 256;
      scaledCanvas.height = 256;
      const sCtx = scaledCanvas.getContext("2d");
      if (!sCtx) return thumbCanvas.toDataURL("image/png");
      sCtx.imageSmoothingEnabled = false;
      sCtx.drawImage(thumbCanvas, 0, 0, 256, 256);
      return scaledCanvas.toDataURL("image/png");
    } catch (e) {
      console.error("Error generating thumbnail:", e);
      return "";
    }
  }, [width, height, transparentBackground, canvasBackgroundColor, frames, currentFrame]);

  useEffect(() => {
    setSaveStatus('saving');
    const timeout = setTimeout(() => {
      const doSave = () => {
        try {
          const thumb = generateProjectThumbnail();
          const now = Date.now();
          const recoveryPayload: ProjectConfig = {
            ...config,
            frames,
            audioClips,
            fps,
            width,
            height,
            thumbnail: thumb || config.thumbnail || "",
            updatedAt: now,
          };
          try {
            localStorage.setItem("pixel_project_recovery", JSON.stringify(recoveryPayload));
          } catch (_) {}

          const projectsStr = localStorage.getItem("pixel_projects");
          let projects: ProjectConfig[] = [];
          if (projectsStr) {
            try {
              projects = JSON.parse(projectsStr);
            } catch (e) {}
          }
          const existingIdx = projects.findIndex((p) => p.id === config.id);
          const existingProject = existingIdx >= 0 ? projects[existingIdx] : undefined;
          const updatedProject: ProjectConfig = {
            ...config,
            name: existingProject?.name || config.name,
            frames,
            audioClips,
            fps,
            width,
            height,
            thumbnail: thumb || existingProject?.thumbnail || config.thumbnail || "",
            updatedAt: now,
          };

          if (existingIdx >= 0) {
            projects[existingIdx] = updatedProject;
          } else {
            projects.unshift(updatedProject);
          }

          localStorage.setItem("pixel_projects", JSON.stringify(projects));
          localStorage.removeItem("pixel_project_recovery");
          setSaveStatus('saved');
        } catch (e) {
          console.error("Storage quota exceeded", e);
          setSaveStatus('unsaved');
        }
      };

      doSave();
    }, 1200);
    return () => clearTimeout(timeout);
  }, [frames, audioClips, fps, config, width, height, generateProjectThumbnail]);

  const saveProject = useCallback(() => {
    try {
      const projectsStr = localStorage.getItem("pixel_projects");
      let projects: ProjectConfig[] = [];
      if (projectsStr) {
        try {
          projects = JSON.parse(projectsStr);
        } catch (e) {}
      }
      
      const thumb = generateProjectThumbnail();
      const updatedProject: ProjectConfig = {
        ...config,
        frames,
        audioClips,
        fps,
        width,
        height,
        thumbnail: thumb || config.thumbnail || "",
        updatedAt: Date.now()
      };

      const existingIdx = projects.findIndex((p) => p.id === config.id);
      if (existingIdx >= 0) {
        projects[existingIdx] = updatedProject;
      } else {
        projects.unshift(updatedProject);
      }
      
      try {
        localStorage.setItem("pixel_projects", JSON.stringify(projects));
      } catch (e) {
        console.warn("Storage quota exceeded, storing slim list", e);
        // Fallback for full storage quota
        try {
          const slimmed = projects.slice(0, 15).map(p => ({
            ...p,
            frames: p.id === config.id ? p.frames : p.frames.slice(0, 1)
          }));
          localStorage.setItem("pixel_projects", JSON.stringify(slimmed));
        } catch (innerErr) {}
      }

      localStorage.removeItem("pixel_project_recovery");
      setSaveStatus('saved');
      sound.playAction();
      setSaveToast({ message: "Projeto Salvo com Sucesso!", visible: true });
      setTimeout(() => setSaveToast({ message: "", visible: false }), 2000);
      return true;
    } catch (e) {
      console.error("Save failed", e);
      return false;
    }
  }, [frames, config, width, height, generateProjectThumbnail]);

  const [customPalettes, setCustomPalettes] = useState<ColorPalette[]>(() => {
    const saved = localStorage.getItem("pixel_custom_palettes");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        /* fallback */
      }
    }
    return [{ id: "default", name: "Dawnbringer 32", colors: DEFAULT_PALETTE }];
  });
  const [activePaletteId, setActivePaletteId] = useState<string>(() => {
    return localStorage.getItem("pixel_active_palette_id") || "default";
  });

  useEffect(() => {
    localStorage.setItem(
      "pixel_custom_palettes",
      JSON.stringify(customPalettes)
    );
  }, [customPalettes]);

  useEffect(() => {
    localStorage.setItem("pixel_active_palette_id", activePaletteId);
  }, [activePaletteId]);

  // History stores the layers and texts of the current frame

  const isDrawing = useRef(false);
  const strokePixels = useRef<{ x: number; y: number }[]>([]);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const startPos = useRef<{ x: number; y: number } | null>(null);
  const strokeStartData = useRef<string[] | null>(null);

  // clearCurrentLayer
  const clearCurrentLayer = () => {
    const currentLayerData = frames[currentFrame].layers[currentLayer];
    if (!currentLayerData) return;

    setDeletedHistory((prev) => [
      {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        type: "clear",
        name: `Limpeza: ${currentLayerData.name || "Camada"}`,
        data: [...currentLayerData.data],
        timestamp: Date.now(),
      },
      ...prev,
    ]);

    let newLayerData;
    let newTexts = frames[currentFrame].texts;

    if (selectionMask) {
      newLayerData = [...currentLayerData.data];
      for (let i = 0; i < width * height; i++) {
        if (selectionMask[i]) newLayerData[i] = "";
      }
    } else {
      newLayerData = new Array(width * height).fill("");
      newTexts = [];
    }

    updateCurrentLayer(newLayerData, true, newTexts);
    sound.playClick();
    if (window.navigator.vibrate) window.navigator.vibrate(50);
  };

  // Cache for loaded reference image elements to sample pixel colors efficiently
  const refImageElements = useRef<Map<string, HTMLImageElement>>(new Map());

  const getReferenceImageColor = (coords: { x: number; y: number }): string => {
    if (!referenceImages || referenceImages.length === 0) return "";

    // Sort reference images: top-most (aboveCanvas: true) first, then background (aboveCanvas: false)
    const sortedRefs = [...referenceImages].sort((a, b) => {
      const aAbove = a.aboveCanvas !== false ? 1 : 0;
      const bAbove = b.aboveCanvas !== false ? 1 : 0;
      return bAbove - aAbove;
    });

    for (const ref of sortedRefs) {
      if (!ref.visible) continue;
      // Check if coords land inside ref box
      if (
        coords.x >= ref.x &&
        coords.x < ref.x + ref.width &&
        coords.y >= ref.y &&
        coords.y < ref.y + ref.height
      ) {
        let relX = (coords.x - ref.x) / ref.width;
        let relY = (coords.y - ref.y) / ref.height;

        if (ref.flipX) relX = 1 - relX;
        if (ref.flipY) relY = 1 - relY;

        let img = refImageElements.current.get(ref.url);
        if (!img) {
          img = new Image();
          img.crossOrigin = "anonymous";
          img.src = ref.url;
          refImageElements.current.set(ref.url, img);
        }

        if (img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
          const sampleCanvas = (window as any)._refSampleCanvas || document.createElement("canvas");
          (window as any)._refSampleCanvas = sampleCanvas;
          const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });

          if (sampleCtx) {
            if (sampleCanvas._cachedUrl !== ref.url || sampleCanvas.width !== img.naturalWidth || sampleCanvas.height !== img.naturalHeight) {
              sampleCanvas.width = img.naturalWidth;
              sampleCanvas.height = img.naturalHeight;
              sampleCtx.clearRect(0, 0, img.naturalWidth, img.naturalHeight);
              sampleCtx.drawImage(img, 0, 0);
              sampleCanvas._cachedUrl = ref.url;
            }

            const imgX = Math.max(0, Math.min(img.naturalWidth - 1, Math.floor(relX * img.naturalWidth)));
            const imgY = Math.max(0, Math.min(img.naturalHeight - 1, Math.floor(relY * img.naturalHeight)));

            const p = sampleCtx.getImageData(imgX, imgY, 1, 1).data;
            if (p[3] > 10) {
              const toHex = (n: number) => n.toString(16).padStart(2, "0");
              return `#${toHex(p[0])}${toHex(p[1])}${toHex(p[2])}`;
            }
          }
        }
      }
    }
    return "";
  };

  // pickColor
  const pickColor = (
    coords: { x: number; y: number },
    clientX: number,
    clientY: number
  ) => {
    const frame = frames[currentFrame];
    let pickedColor = "";
    // 1. Check drawing layers from top to bottom
    for (let i = frame.layers.length - 1; i >= 0; i--) {
      const layer = frame.layers[i];
      if (layer.visible) {
        const color = layer.data[coords.y * width + coords.x];
        if (color && color !== "transparent") {
          pickedColor = color;
          break;
        }
      }
    }

    // 2. If drawing layers have no color at pixel, sample reference images (both top and background)
    if (!pickedColor) {
      pickedColor = getReferenceImageColor(coords);
    }

    if (pickedColor) {
      selectColor(pickedColor, false);
      setPickerPreviewState({ color: pickedColor, x: clientX, y: clientY });
    } else {
      setPickerPreviewState({ color: "transparent", x: clientX, y: clientY });
    }
  };

  // Fast hex char to number lookup (avoids parseInt overhead in hot loop)
  const hexCharToNum = (c: number): number => {
    // c is charCode: '0'-'9' = 48-57, 'a'-'f' = 97-102, 'A'-'F' = 65-70
    if (c >= 48 && c <= 57) return c - 48;
    if (c >= 97 && c <= 102) return c - 87;
    if (c >= 65 && c <= 70) return c - 55;
    return 0;
  };

  // Offscreen layer bitmap cache & rAF draw coalescing for lag-free strokes
  const layerBitmapCacheRef = useRef<Map<string[], { canvas: HTMLCanvasElement; width: number; height: number }>>(new Map());
  const rafDrawIdRef = useRef<number | null>(null);
  const pendingDrawRef = useRef<{ frames: Frame[]; idx: number } | null>(null);
  const lastMovePixelRef = useRef<{ x: number; y: number } | null>(null);

  // Draw to canvas
  const drawToCanvas = useCallback(
    (frameData: Frame[], frameIdx: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const render = (
        c: HTMLCanvasElement,
        context: CanvasRenderingContext2D,
        s: number,
        isRecorder: boolean = false
      ) => {
        context.clearRect(0, 0, c.width, c.height);
        
        // Always draw a background for the recorder to avoid transparency (black screen)
        if (isRecorder || !transparentBackground) {
          context.fillStyle = isRecorder ? "#FFFFFF" : canvasBackgroundColor;
          context.fillRect(0, 0, c.width, c.height);
        }
        // Background color is rendered by the z-5 div layer,
        // keeping canvas transparent so the grid shows through.

        // Use a single persistent offscreen canvas to avoid memory leaks
        let tempCanvas = (window as any)._editorTempCanvas;
        if (!tempCanvas) {
          tempCanvas = document.createElement("canvas");
          (window as any)._editorTempCanvas = tempCanvas;
        }
        if (tempCanvas.width !== width || tempCanvas.height !== height) {
          tempCanvas.width = width;
          tempCanvas.height = height;
        }
        const tempCtx = tempCanvas.getContext("2d", {
          willReadFrequently: true,
        });

        // Reusable ImageData pool — avoids GC pressure from repeated createImageData
        let pooledImgData = (window as any)._editorPooledImgData;
        if (!pooledImgData || pooledImgData.width !== width || pooledImgData.height !== height) {
          pooledImgData = tempCtx!.createImageData(width, height);
          (window as any)._editorPooledImgData = pooledImgData;
        }

        const drawLayer = (l: Layer, alpha: number, bypassCache: boolean = false) => {
          if (!l.visible || !tempCtx) return;

          const cache = layerBitmapCacheRef.current;
          const canCache = !bypassCache && l.id !== flashingLayerId;

          if (canCache) {
            const cached = cache.get(l.data);
            if (cached && cached.width === width && cached.height === height) {
              cache.delete(l.data);
              cache.set(l.data, cached);
              context.imageSmoothingEnabled = false;
              context.globalAlpha = alpha;
              context.drawImage(cached.canvas, 0, 0, width * s, height * s);
              context.globalAlpha = 1.0;
              return;
            }
          }

          const data = pooledImgData.data as Uint8ClampedArray;
          // Zero the buffer efficiently
          data.fill(0);
          const layerPixels = l.data;
          const len = layerPixels.length;
          for (let i = 0; i < len; i++) {
            const color = layerPixels[i];
            if (color !== "" && color !== "transparent") {
              // Fast hex parsing using charCode — avoids parseInt/slice overhead
              const idx = i << 2; // i * 4
              data[idx]     = (hexCharToNum(color.charCodeAt(1)) << 4) | hexCharToNum(color.charCodeAt(2));
              data[idx + 1] = (hexCharToNum(color.charCodeAt(3)) << 4) | hexCharToNum(color.charCodeAt(4));
              data[idx + 2] = (hexCharToNum(color.charCodeAt(5)) << 4) | hexCharToNum(color.charCodeAt(6));
              data[idx + 3] = color.length === 9
                ? (hexCharToNum(color.charCodeAt(7)) << 4) | hexCharToNum(color.charCodeAt(8))
                : 255;
            }
          }

          tempCtx.putImageData(pooledImgData, 0, 0);

          if (canCache) {
            const offCanvas = document.createElement("canvas");
            offCanvas.width = width;
            offCanvas.height = height;
            const offCtx = offCanvas.getContext("2d");
            if (offCtx) {
              offCtx.drawImage(tempCanvas, 0, 0);
              if (cache.size >= 24) {
                const oldestKey = cache.keys().next().value;
                if (oldestKey) {
                  const oldEntry = cache.get(oldestKey);
                  if (oldEntry) {
                    oldEntry.canvas.width = 0;
                    oldEntry.canvas.height = 0;
                  }
                  cache.delete(oldestKey);
                }
              }
              cache.set(l.data, { canvas: offCanvas, width, height });
            }
          }

          context.imageSmoothingEnabled = false;
          context.globalAlpha = alpha;
          context.drawImage(tempCanvas, 0, 0, width * s, height * s);
          
          if (l.id === flashingLayerId) {
            context.save();
            context.globalCompositeOperation = 'source-atop';
            context.fillStyle = 'rgba(16, 185, 129, 0.5)'; // Soft green flash
            context.fillRect(0, 0, width * s, height * s);
            context.restore();
          }
          
          context.globalAlpha = 1.0;
        };

        if (onionSkin) {
          // Onion skin now works during both editing AND playback
          // During playback: creates a professional motion trail effect
          const baseAlpha = isPlaying ? 0.18 : 0.3;
          
          // Past frames - tinted with cyan for motion trail
          for (let i = onionSkinPast; i > 0; i--) {
            const pIdx = isPlaying 
              ? ((frameIdx - i) % frameData.length + frameData.length) % frameData.length
              : frameIdx - i;
            if (pIdx >= 0 && pIdx < frameData.length && pIdx !== frameIdx) {
              const alpha = baseAlpha / i;
              frameData[pIdx].layers.forEach((l) => drawLayer(l, alpha));
              
              // Apply tint overlay for past frames
              if (isPlaying) {
                context.save();
                context.globalCompositeOperation = 'source-atop';
                context.globalAlpha = 0.15 / i;
                context.fillStyle = '#00d4ff'; // Cyan tint for past
                context.fillRect(0, 0, c.width, c.height);
                context.restore();
                context.globalAlpha = 1.0;
              }
            }
          }
          
          // Future frames - tinted with magenta for motion trail
          for (let i = onionSkinFuture; i > 0; i--) {
            const fIdx = isPlaying
              ? (frameIdx + i) % frameData.length
              : frameIdx + i;
            if (fIdx >= 0 && fIdx < frameData.length && fIdx !== frameIdx) {
              const alpha = baseAlpha / i;
              frameData[fIdx].layers.forEach((l) => drawLayer(l, alpha));
              
              // Apply tint overlay for future frames
              if (isPlaying) {
                context.save();
                context.globalCompositeOperation = 'source-atop';
                context.globalAlpha = 0.15 / i;
                context.fillStyle = '#ff00d4'; // Magenta tint for future
                context.fillRect(0, 0, c.width, c.height);
                context.restore();
                context.globalAlpha = 1.0;
              }
            }
          }
        }

        const currFrame = frameData[frameIdx];
        if (currFrame) {
          const activeLayerObj = currFrame.layers[currentLayer];
          currFrame.layers.forEach((l) => {
            const isActivelyMutated = Boolean(isDrawing.current && activeLayerObj && l.id === activeLayerObj.id);
            drawLayer(l, l.opacity ?? 1, isActivelyMutated);
          });
        }

        // Draw Grid
        // JS Canvas grid drawing removed in favor of SVG overlay
      };

      render(canvas, ctx, 1, false);

      if (isActuallyRecording.current && recorderCanvasRef.current) {
        const rCanvas = recorderCanvasRef.current;
        const rCtx = rCanvas.getContext("2d");
        if (rCtx) {
          const s = Math.max(1, rCanvas.width / width);
          render(rCanvas, rCtx, s, true);

          // Draw Feedback on Recorder Canvas
          if (recordingFeedback) {
            const now = Date.now();
            const elapsed = now - recordingFeedback.timestamp;
            const duration = 1500;
            if (elapsed < duration) {
              const alpha = Math.min(1, (duration - elapsed) / 300);
              rCtx.save();
              rCtx.globalAlpha = alpha;

              const centerX = rCanvas.width / 2;
              const centerY = rCanvas.height - 40 * s;

              // Draw Bubble
              rCtx.fillStyle = "rgba(0, 0, 0, 0.8)";
              rCtx.strokeStyle = "rgba(255, 255, 255, 0.2)";
              rCtx.lineWidth = 1 * s;

              const bubbleW = 120 * s;
              const bubbleH = 32 * s;

              rCtx.beginPath();
              rCtx.roundRect(
                centerX - bubbleW / 2,
                centerY - bubbleH / 2,
                bubbleW,
                bubbleH,
                10 * s
              );
              rCtx.fill();
              rCtx.stroke();

              rCtx.textAlign = "center";
              rCtx.textBaseline = "middle";

              if (recordingFeedback.type === "color") {
                // Drawing color preview
                rCtx.fillStyle = recordingFeedback.value;
                rCtx.beginPath();
                rCtx.arc(centerX - 40 * s, centerY, 8 * s, 0, Math.PI * 2);
                rCtx.fill();
                rCtx.strokeStyle = "white";
                rCtx.stroke();

                rCtx.font = `bold ${10 * s}px monospace`;
                rCtx.fillStyle = "white";
                rCtx.fillText(
                  recordingFeedback.value.toUpperCase(),
                  centerX + 10 * s,
                  centerY
                );
              } else {
                const labels: Record<string, string> = {
                  pencil: "✏️ LÁPIS",
                  eraser: "🧽 BORRACHA",
                  fill: "🪣 BALDE",
                  "erase-fill": "🗑️ LIMPAR",
                  picker: "🧪 COLETAR",
                  shape: "📐 FORMA",
                  select: "✂️ SELECIONAR",
                  hand: "✋ MÃO",
                  text: "🔠 TEXTO",
                  lighten: "☀️ DIA",
                  darken: "🌙 NOITE",
                  none: "🚫 NORMAL",
                  intensity: "⚡ INTENSIDADE",
                };
                const text =
                  labels[recordingFeedback.value] ||
                  recordingFeedback.value.toUpperCase();
                rCtx.font = `bold ${12 * s}px sans-serif`;
                rCtx.fillStyle = "white";
                rCtx.fillText(text, centerX, centerY);
              }
              rCtx.restore();
            }
          }
        }
      }
    },
    [
      width,
      height,
      transparentBackground,
      canvasBackgroundColor,
      onionSkin,
      isPlaying,
      selectionMask,
      onionSkinPast,
      onionSkinFuture,
      isActuallyRecording,
      recordingResolution,
      getExportScale,
      recordingFeedback,
      currentLayer,
    ]
  );

  const flushScheduledDraw = useCallback(() => {
    if (rafDrawIdRef.current !== null) {
      cancelAnimationFrame(rafDrawIdRef.current);
      rafDrawIdRef.current = null;
    }
    if (pendingDrawRef.current) {
      const { frames: f, idx } = pendingDrawRef.current;
      pendingDrawRef.current = null;
      drawToCanvas(f, idx);
    }
  }, [drawToCanvas]);

  const scheduleDrawToCanvas = useCallback(
    (frameData: Frame[], frameIdx: number) => {
      pendingDrawRef.current = { frames: frameData, idx: frameIdx };
      if (rafDrawIdRef.current === null) {
        rafDrawIdRef.current = requestAnimationFrame(() => {
          rafDrawIdRef.current = null;
          if (pendingDrawRef.current) {
            const { frames: f, idx } = pendingDrawRef.current;
            pendingDrawRef.current = null;
            drawToCanvas(f, idx);
          }
        });
      }
    },
    [drawToCanvas]
  );

  useEffect(() => {
    return () => {
      if (rafDrawIdRef.current !== null) {
        cancelAnimationFrame(rafDrawIdRef.current);
        rafDrawIdRef.current = null;
      }
      layerBitmapCacheRef.current.forEach((entry) => {
        entry.canvas.width = 0;
        entry.canvas.height = 0;
      });
      layerBitmapCacheRef.current.clear();
    };
  }, []);

  // Feedback redraw loop removed to prevent flashing. drawToCanvas is already triggered by state changes.

  useEffect(() => {
    drawToCanvas(frames, currentFrame);
  }, [currentFrame, frames, drawToCanvas]);

  useEffect(() => {
    setHistory([
      {
        layers: frames[currentFrame].layers,
        texts: frames[currentFrame].texts || [],
      },
    ]);
    setHistoryIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentFrame]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      animationAudio.unlock();
      interval = setInterval(() => {
        setCurrentFrame((prev) => (prev + 1) % frames.length);
      }, 1000 / fps);
    } else {
      animationAudio.stopAllMusic();
    }
    return () => clearInterval(interval);
  }, [isPlaying, fps, frames.length]);

  useEffect(() => {
    if (audioClips.length > 0) {
      animationAudio.preloadAll(audioClips);
    }
  }, [audioClips]);

  useEffect(() => {
    if (!isPlaying) {
      animationAudio.stopAllMusic();
      return;
    }
    const frameSfx = audioClips.filter(
      (c) => c.kind === 'sfx' && !c.muted && c.frameIndex === currentFrame
    );
    frameSfx.forEach((clip) => {
      animationAudio.triggerSfx(clip.url, clip.volume);
    });
    animationAudio.syncMusicPlayback(isPlaying, currentFrame, fps, audioClips);
  }, [isPlaying, currentFrame, fps, audioClips]);

  const getTransformedCoords = (clientX: number, clientY: number) => {
    const container = document.getElementById("canvas-container");
    if (!container) return null;
    const rect = container.getBoundingClientRect();

    // Position relative to center of the viewport/container
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    // 1. Un-translate (Pan is in screen pixels at zoom 1, so pan.x * zoom is current screen offset)
    let x = clientX - cx - pan.x * zoom;
    let y = clientY - cy - pan.y * zoom;

    // 2. Un-scale
    x /= zoom;
    y /= zoom;

    // 3. Un-rotate (Rotation happens around the center of the element)
    if (rotation !== 0) {
      const rad = -rotation * (Math.PI / 180);
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const rx = x * cos - y * sin;
      const ry = x * sin + y * cos;
      x = rx;
      y = ry;
    }

    // Map from screen units at zoom 1 to canvas pixels
    const baseDimension = Math.min(
      window.innerWidth * 0.85,
      window.innerHeight * 0.55
    );
    const vWidth =
      width >= height ? baseDimension : baseDimension * (width / height);
    const screenToCanvas = width / vWidth;

    x = x * screenToCanvas + width / 2;
    y = y * screenToCanvas + height / 2;

    return { x, y };
  };

  const getUnclampedPixelCoords = (
    e: React.PointerEvent | React.MouseEvent | PointerEvent | Touch
  ) => {
    let clientX, clientY;
    if ("touches" in e) {
      clientX = (e as any).touches[0].clientX;
      clientY = (e as any).touches[0].clientY;
    } else {
      clientX = (e as any).clientX;
      clientY = (e as any).clientY;
    }

    const coords = getTransformedCoords(clientX, clientY);
    if (!coords) return null;
    return { x: Math.floor(coords.x), y: Math.floor(coords.y) };
  };

  const getPixelCoords = (
    e: React.PointerEvent<HTMLCanvasElement> | PointerEvent | Touch
  ) => {
    let clientX, clientY;
    if ("touches" in e) {
      clientX = (e as any).touches[0].clientX;
      clientY = (e as any).touches[0].clientY;
    } else {
      clientX = (e as any).clientX;
      clientY = (e as any).clientY;
    }

    const coords = getTransformedCoords(clientX, clientY);
    if (!coords) return null;
    const x = Math.floor(coords.x);
    const y = Math.floor(coords.y);
    if (x < 0 || x >= width || y < 0 || y >= height) return null;
    return { x, y };
  };

  const getClampedPixelCoords = (
    e: React.PointerEvent<HTMLCanvasElement> | PointerEvent | Touch
  ) => {
    let clientX, clientY;
    if ("touches" in e) {
      clientX = (e as any).touches[0].clientX;
      clientY = (e as any).touches[0].clientY;
    } else {
      clientX = (e as any).clientX;
      clientY = (e as any).clientY;
    }

    const coords = getTransformedCoords(clientX, clientY);
    if (!coords) return null;
    const x = Math.max(0, Math.min(width - 1, Math.floor(coords.x)));
    const y = Math.max(0, Math.min(height - 1, Math.floor(coords.y)));
    return { x, y };
  };

  const adjustBrightness = (hex: string, amount: number) => {
    if (!hex || hex === "transparent" || hex === "") return hex;
    let cleanHex = hex.startsWith("#") ? hex.slice(1) : hex;
    let r = parseInt(cleanHex.slice(0, 2), 16);
    let g = parseInt(cleanHex.slice(2, 4), 16);
    let b = parseInt(cleanHex.slice(4, 6), 16);
    let a = cleanHex.length > 6 ? cleanHex.slice(6, 8) : "";
    r = Math.max(0, Math.min(255, r + amount));
    g = Math.max(0, Math.min(255, g + amount));
    b = Math.max(0, Math.min(255, b + amount));
    const toHex = (n: number) => n.toString(16).padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}${a}`;
  };

  const drawPixel = (
    cx: number,
    cy: number,
    color: string,
    size: number,
    layerData: string[],
    prevPos?: { x: number, y: number }
  ) => {
    // Mutate directly for performance

    const drawSinglePixel = (px: number, py: number, data: string[]) => {
      const rawPressure = penHoverCoords?.pressure || 0.5;
      const pressure = Math.max(0.05, Math.min(1, rawPressure * penSensitivity));
      const effectiveSize = sizePressureEnabled && pressure > 0 ? Math.max(1, Math.round(size * (pressure * 1.5))) : size;
      const effectiveOpacity = opacityPressureEnabled && pressure > 0 ? Math.max(0.05, brushOpacity * pressure) : brushOpacity;

      const offset = Math.floor(effectiveSize / 2);
      const startX = effectiveSize % 2 === 0 ? px - offset + 1 : px - offset;
      const startY = effectiveSize % 2 === 0 ? py - offset + 1 : py - offset;

      // Helper to apply opacity to hex color
      const applyOpacity = (hex: string, op: number) => {
        if (!hex || hex === "transparent") return hex;
        if (op >= 1) return hex;
        const baseHex = hex.length > 7 ? hex.slice(0, 7) : hex;
        const alpha = Math.round(op * 255)
          .toString(16)
          .padStart(2, "0");
        return `${baseHex}${alpha}`;
      };

      const finalColor = applyOpacity(color, effectiveOpacity);
      const isAlphaLocked =
        frames[currentFrame]?.layers[currentLayer]?.alphaLock;

      for (let y = startY; y < startY + effectiveSize; y++) {
        for (let x = startX; x < startX + effectiveSize; x++) {
          if (x >= 0 && x < width && y >= 0 && y < height) {
            if (selectionMask && !selectionMask[y * width + x]) continue;
            if (isAlphaLocked && !data[y * width + x]) continue;
            let shouldDraw = true;
            const dx = x - px;
            const dy = y - py;

            if (brushType === "solid-circle") {
              const r = effectiveSize / 2;
              if (dx * dx + dy * dy > r * r) shouldDraw = false;
            } else if (brushType === "soft") {
              const r = effectiveSize / 2;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist > r) shouldDraw = false;
              else {
                const falloff = 1 - dist / r;
                const softColor = applyOpacity(color, brushOpacity * falloff);
                if (shouldDraw) {
                  const pixelIdx = y * width + x;
                  if (lightingEffect === "none") {
                    data[pixelIdx] = softColor;
                  } else {
                    const existingColor = data[pixelIdx];
                    if (existingColor && existingColor !== "transparent") {
                      data[pixelIdx] = adjustBrightness(
                        existingColor,
                        lightingEffect === "lighten"
                          ? lightingIntensity
                          : -lightingIntensity
                      );
                    } else {
                      data[pixelIdx] = softColor;
                    }
                  }
                }
                continue;
              }
            } else if (brushType === "spray") {
              if (Math.random() > 0.2) shouldDraw = false;
            } else if (brushType === "dither") {
              if ((x + y) % 2 !== 0) shouldDraw = false;
            } else if (brushType === "cross") {
              if (x !== px && y !== py) shouldDraw = false;
            } else if (brushType === "diagonal") {
              if (dx !== dy) shouldDraw = false;
            } else if (brushType === "horizontal") {
              if (y !== py) shouldDraw = false;
            } else if (brushType === "vertical") {
              if (x !== px) shouldDraw = false;
            } else if (brushType === "noise") {
              if (Math.random() > 0.5) {
                const noiseOp = brushOpacity * (0.5 + Math.random() * 0.5);
                const noiseColor = applyOpacity(color, noiseOp);
                const pixelIdx = y * width + x;
                if (lightingEffect === "none") {
                  data[pixelIdx] = noiseColor;
                } else {
                  const existingColor = data[pixelIdx];
                  if (existingColor && existingColor !== "transparent") {
                    data[pixelIdx] = adjustBrightness(
                      existingColor,
                      lightingEffect === "lighten"
                        ? lightingIntensity
                        : -lightingIntensity
                    );
                  } else {
                    data[pixelIdx] = noiseColor;
                  }
                }
                continue;
              }
            } else if (brushType === "gradient") {
              const r = size / 2;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist > r) shouldDraw = false;
              else {
                const falloff = 1 - dist / r;
                const gradColor = applyOpacity(color, brushOpacity * falloff);
                if (shouldDraw) {
                  const pixelIdx = y * width + x;
                  if (lightingEffect === "none") {
                    data[pixelIdx] = gradColor;
                  } else {
                    const existingColor = data[pixelIdx];
                    if (existingColor && existingColor !== "transparent") {
                      data[pixelIdx] = adjustBrightness(
                        existingColor,
                        lightingEffect === "lighten"
                          ? lightingIntensity
                          : -lightingIntensity
                      );
                    } else {
                      data[pixelIdx] = gradColor;
                    }
                  }
                }
                continue;
              }
            } else if (brushType === "hatch-right") {
              if ((x - y) % 4 !== 0) shouldDraw = false;
            } else if (brushType === "hatch-left") {
              if ((x + y) % 4 !== 0) shouldDraw = false;
            } else if (brushType === "hatch-cross") {
              if ((x - y) % 4 !== 0 && (x + y) % 4 !== 0) shouldDraw = false;
            } else if (brushType === "dots-dense") {
              if (x % 2 !== 0 || y % 2 !== 0) shouldDraw = false;
            } else if (brushType === "dots-sparse") {
              if (x % 4 !== 0 || y % 4 !== 0) shouldDraw = false;
            } else if (brushType === "checker") {
              if ((Math.floor(x / 2) + Math.floor(y / 2)) % 2 !== 0)
                shouldDraw = false;
            } else if (brushType === "zigzag") {
              if ((x + (y % 4 < 2 ? y % 4 : 4 - (y % 4))) % 4 !== 0)
                shouldDraw = false;
            } else if (brushType === "weave") {
              const wx = x % 4;
              const wy = y % 4;
              if (wx === wy || wx + wy === 3) shouldDraw = false;
            } else if (brushType === "bricks") {
              const bx = x % 8;
              const by = y % 4;
              if (!(by === 0 || bx === (by < 2 ? 0 : 4))) shouldDraw = false;
            } else if (brushType === "stars") {
              const sx = x % 5;
              const sy = y % 5;
              if (
                !(
                  (sx === 2 && sy === 2) ||
                  (sx === 2 && sy === 1) ||
                  (sx === 2 && sy === 3) ||
                  (sx === 1 && sy === 2) ||
                  (sx === 3 && sy === 2)
                )
              )
                shouldDraw = false;
            } else if (brushType === "diamond") {
              if (Math.abs(dx) + Math.abs(dy) > size / 2) shouldDraw = false;
            } else if (brushType === "star") {
              if (Math.abs(dx) * Math.abs(dy) > size / 4) shouldDraw = false;
            } else if (brushType === "heart") {
              const r = size / 2;
              const hx = dx / (r || 1);
              const hy = -dy / (r || 1); // Invert y for standard math coordinates
              if (hx * hx + Math.pow(hy - Math.sqrt(Math.abs(hx)), 2) > 1)
                shouldDraw = false;
            } else if (brushType === "hexagon") {
              if (
                Math.abs(dx) + Math.abs(dy) / 2 > size / 2 ||
                Math.abs(dy) > size / 2
              )
                shouldDraw = false;
            } else if (brushType === "triangle") {
              if (dy > size / 2 || dy < -size / 2 + Math.abs(dx) * 2)
                shouldDraw = false;
            } else if (brushType === "cross-thick") {
              if (Math.abs(dx) > size / 4 && Math.abs(dy) > size / 4)
                shouldDraw = false;
            } else if (brushType === "ring") {
              const r = size / 2;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist > r || dist < r - Math.max(1, size / 4))
                shouldDraw = false;
            } else if (brushType === "dots-random") {
              if (Math.random() > 0.1) shouldDraw = false;
            } else if (brushType === "splatter") {
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (
                dist > size / 2 ||
                Math.random() > Math.pow(1 - dist / (size / 2), 2)
              )
                shouldDraw = false;
            } else if (brushType === "marker") {
              if (Math.abs(dx) > size / 4 || Math.abs(dy) > size / 2)
                shouldDraw = false;
            } else if (brushType === "grid") {
              if (x % 4 !== 0 && y % 4 !== 0) shouldDraw = false;
            } else if (brushType === "grid-diagonal") {
              if ((x + y) % 4 !== 0 && (x - y) % 4 !== 0) shouldDraw = false;
            } else if (brushType === "waves") {
              if (y % 4 !== Math.floor(Math.sin(x / 2) * 2)) shouldDraw = false;
            } else if (brushType === "scales") {
              const sx = x % 8;
              const sy = y % 4;
              if (sy === Math.floor(Math.sin((sx * Math.PI) / 4) * 2))
                shouldDraw = false;
            } else if (brushType === "wood") {
              if (Math.sin(x * 0.1 + Math.sin(y * 0.1) * 5) > 0.8)
                shouldDraw = false;
            } else if (brushType === "marble") {
              if (Math.sin(x * 0.05 + Math.sin(y * 0.05) * 10) > 0.5)
                shouldDraw = false;
            } else if (brushType === "clouds") {
              if (
                Math.random() >
                0.3 + Math.sin(x * 0.1) * 0.2 + Math.cos(y * 0.1) * 0.2
              )
                shouldDraw = false;
            } else if (brushType === "leaves") {
              if (Math.random() > 0.1 || Math.abs(dx) + Math.abs(dy) > size / 2)
                shouldDraw = false;
            } else if (brushType === "hatch-diagonal-right") {
              if ((x - y) % 2 !== 0) shouldDraw = false;
            } else if (brushType === "hatch-diagonal-left") {
              if ((x + y) % 2 !== 0) shouldDraw = false;
            }

            if (shouldDraw) {
              const pixelIdx = y * width + x;
              
              if (currentTool === "blur") {
                // Professional Blur Logic: Fast 3x3 average
                let r = 0, g = 0, b = 0, a = 0, count = 0;
                for (let ny = -1; ny <= 1; ny++) {
                  for (let nx = -1; nx <= 1; nx++) {
                    const ix = x + nx;
                    const iy = y + ny;
                    if (ix >= 0 && ix < width && iy >= 0 && iy < height) {
                      const c = data[iy * width + ix];
                      if (c && c !== "transparent") {
                        const hex = c.startsWith("#") ? c.slice(1) : c;
                        r += parseInt(hex.slice(0, 2), 16);
                        g += parseInt(hex.slice(2, 4), 16);
                        b += parseInt(hex.slice(4, 6), 16);
                        a += hex.length > 6 ? parseInt(hex.slice(6, 8), 16) : 255;
                        count++;
                      }
                    }
                  }
                }
                if (count > 0) {
                  const toHex = (n: number) => Math.round(n).toString(16).padStart(2, "0");
                  data[pixelIdx] = `#${toHex(r/count)}${toHex(g/count)}${toHex(b/count)}${toHex(a/count)}`;
                }
              } else if (currentTool === "smudge" && prevPos) {
                // Professional Smudge/Blend Logic: Pull pixels along the brush stroke
                const stepX = cx - prevPos.x;
                const stepY = cy - prevPos.y;
                const sx = Math.max(0, Math.min(width - 1, x - stepX));
                const sy = Math.max(0, Math.min(height - 1, y - stepY));
                
                const srcIdx = sy * width + sx;
                const srcColor = data[srcIdx];
                const destColor = data[pixelIdx];
                
                if (srcColor && srcColor !== "transparent") {
                  const sHex = srcColor.startsWith("#") ? srcColor.slice(1) : srcColor;
                  const dHex = (destColor && destColor !== "transparent") ? (destColor.startsWith("#") ? destColor.slice(1) : destColor) : "00000000";
                  
                  const sr = parseInt(sHex.slice(0, 2), 16);
                  const sg = parseInt(sHex.slice(2, 4), 16);
                  const sb = parseInt(sHex.slice(4, 6), 16);
                  const sa = sHex.length > 6 ? parseInt(sHex.slice(6, 8), 16) : 255;
                  
                  const dr = parseInt(dHex.slice(0, 2), 16);
                  const dg = parseInt(dHex.slice(2, 4), 16);
                  const db = parseInt(dHex.slice(4, 6), 16);
                  const da = dHex.length > 6 ? parseInt(dHex.slice(6, 8), 16) : 0;
                  
                  // Blend factor (pull strength)
                  const f = 0.6;
                  const toHex = (n: number) => Math.round(n).toString(16).padStart(2, "0");
                  data[pixelIdx] = `#${toHex(dr*(1-f) + sr*f)}${toHex(dg*(1-f) + sg*f)}${toHex(db*(1-f) + sb*f)}${toHex(da*(1-f) + sa*f)}`;
                }
              } else if (currentTool === "airbrush") {
                // Professional Airbrush Logic: Soft radial build-up
                const r = size / 2;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist <= r) {
                  const falloff = Math.pow(1 - dist / r, 2);
                  const opacity = 0.15 * falloff * brushOpacity; 
                  
                  const existingColor = data[pixelIdx];
                  const brushHex = color.startsWith("#") ? color.slice(1) : color;
                  const br = parseInt(brushHex.slice(0, 2), 16);
                  const bg = parseInt(brushHex.slice(2, 4), 16);
                  const bb = parseInt(brushHex.slice(4, 6), 16);
                  
                  if (existingColor && existingColor !== "transparent") {
                    const eHex = existingColor.startsWith("#") ? existingColor.slice(1) : existingColor;
                    const er = parseInt(eHex.slice(0, 2), 16);
                    const eg = parseInt(eHex.slice(2, 4), 16);
                    const eb = parseInt(eHex.slice(4, 6), 16);
                    const ea = eHex.length > 6 ? parseInt(eHex.slice(6, 8), 16) : 255;
                    
                    const toHex = (n: number) => Math.round(n).toString(16).padStart(2, "0");
                    const outA = Math.min(255, ea + Math.round(opacity * 255));
                    data[pixelIdx] = `#${toHex(er*(1-opacity) + br*opacity)}${toHex(eg*(1-opacity) + bg*opacity)}${toHex(eb*(1-opacity) + bb*opacity)}${toHex(outA)}`;
                  } else {
                    data[pixelIdx] = applyOpacity(color, opacity);
                  }
                }
              } else if (lightingEffect === "none") {
                data[pixelIdx] = finalColor;
              } else {
                const existingColor = data[pixelIdx];
                  if (existingColor && existingColor !== "transparent") {
                    data[pixelIdx] = adjustBrightness(
                      existingColor,
                      lightingEffect === "lighten"
                        ? lightingIntensity
                        : -lightingIntensity
                    );
                  } else {
                    data[pixelIdx] = finalColor;
                  }
                }
              }
            }
          }
        }
        return data;
      };

    drawSinglePixel(cx, cy, layerData);

    if (symmetryX) {
      drawSinglePixel(width - 1 - cx, cy, layerData);
    }
    if (symmetryY) {
      drawSinglePixel(cx, height - 1 - cy, layerData);
    }
    if (symmetryX && symmetryY) {
      drawSinglePixel(width - 1 - cx, height - 1 - cy, layerData);
    }
    if (symmetryDiag1) {
      drawSinglePixel(cy, cx, layerData);
      if (symmetryX)
        drawSinglePixel(width - 1 - cy, cx, layerData);
      if (symmetryY)
        drawSinglePixel(cy, height - 1 - cx, layerData);
      if (symmetryX && symmetryY)
        drawSinglePixel(
          width - 1 - cy,
          height - 1 - cx,
          layerData
        );
    }
    if (symmetryDiag2) {
      drawSinglePixel(
        height - 1 - cy,
        width - 1 - cx,
        layerData
      );
      if (symmetryX)
        drawSinglePixel(
          width - 1 - (height - 1 - cy),
          width - 1 - cx,
          layerData
        );
      if (symmetryY)
        drawSinglePixel(
          height - 1 - cy,
          height - 1 - (width - 1 - cx),
          layerData
        );
      if (symmetryX && symmetryY)
        drawSinglePixel(
          width - 1 - (height - 1 - cy),
          height - 1 - (width - 1 - cx),
          layerData
        );
    }

    return layerData;
  };

  const getLinePixels = (x0: number, y0: number, x1: number, y1: number) => {
    const pixels: { x: number; y: number }[] = [];
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let currX = x0;
    let currY = y0;
    while (true) {
      pixels.push({ x: currX, y: currY });
      if (currX === x1 && currY === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        currX += sx;
      }
      if (e2 < dx) {
        err += dx;
        currY += sy;
      }
    }
    return pixels;
  };

  const drawLine = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    color: string,
    size: number,
    layerData: string[],
    prevPos?: { x: number; y: number }
  ) => {
    // Mutates layerData directly
    let lastPixelPos = prevPos || { x: x0, y: y0 };
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let currX = x0;
    let currY = y0;
    let dist = 0;
    while (true) {
      if (dist % brushSpacing === 0) {
        drawPixel(currX, currY, color, size, layerData, lastPixelPos);
        lastPixelPos = { x: currX, y: currY };
      }
      if (currX === x1 && currY === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        currX += sx;
      }
      if (e2 < dx) {
        err += dx;
        currY += sy;
      }
      dist++;
    }
    return layerData;
  };

  const drawRect = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    color: string,
    size: number,
    layerData: string[]
  ) => {
    let newLayerData = [...layerData];
    const minX = Math.min(x0, x1);
    const maxX = Math.max(x0, x1);
    const minY = Math.min(y0, y1);
    const maxY = Math.max(y0, y1);

    newLayerData = drawLine(minX, minY, maxX, minY, color, size, newLayerData);
    newLayerData = drawLine(maxX, minY, maxX, maxY, color, size, newLayerData);
    newLayerData = drawLine(maxX, maxY, minX, maxY, color, size, newLayerData);
    newLayerData = drawLine(minX, maxY, minX, minY, color, size, newLayerData);

    return newLayerData;
  };

  const drawCircle = (
    xc: number,
    yc: number,
    r: number,
    color: string,
    size: number,
    layerData: string[]
  ) => {
    let newLayerData = [...layerData];
    let x = 0;
    let y = r;
    let d = 3 - 2 * r;

    const drawCirclePoints = (xc: number, yc: number, x: number, y: number) => {
      newLayerData = drawPixel(xc + x, yc + y, color, size, newLayerData);
      newLayerData = drawPixel(xc - x, yc + y, color, size, newLayerData);
      newLayerData = drawPixel(xc + x, yc - y, color, size, newLayerData);
      newLayerData = drawPixel(xc - x, yc - y, color, size, newLayerData);
      newLayerData = drawPixel(xc + y, yc + x, color, size, newLayerData);
      newLayerData = drawPixel(xc - y, yc + x, color, size, newLayerData);
      newLayerData = drawPixel(xc + y, yc - x, color, size, newLayerData);
      newLayerData = drawPixel(xc - y, yc - x, color, size, newLayerData);
    };

    if (r === 0) {
      return drawPixel(xc, yc, color, size, newLayerData);
    }

    drawCirclePoints(xc, yc, x, y);
    while (y >= x) {
      x++;
      if (d > 0) {
        y--;
        d = d + 4 * (x - y) + 10;
      } else {
        d = d + 4 * x + 6;
      }
      drawCirclePoints(xc, yc, x, y);
    }
    return newLayerData;
  };

  const bayer4x4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const drawDitherGradient = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    color: string,
    size: number,
    layerData: string[]
  ) => {
    const newLayerData = [...layerData];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);

    const ux = len > 0.1 ? dx / len : 1;
    const uy = len > 0.1 ? dy / len : 0;
    const gradientDist = Math.max(4, len);

    for (let py = 0; py < height; py++) {
      for (let px = 0; px < width; px++) {
        const proj = (px - x0) * ux + (py - y0) * uy;
        
        let intensity = 0;
        if (proj <= 0) {
          intensity = 1.0;
        } else if (proj < gradientDist) {
          intensity = 1.0 - (proj / gradientDist);
        } else {
          intensity = 0.0;
        }

        if (intensity > 0) {
          const bayerVal = bayer4x4[((py % 4) + 4) % 4][((px % 4) + 4) % 4] / 16;
          if (intensity >= bayerVal) {
            newLayerData[py * width + px] = color;
          }
        }
      }
    }
    return newLayerData;
  };

  const drawContourFill = (
    pts: { x: number; y: number }[],
    color: string,
    size: number,
    layerData: string[]
  ) => {
    let newLayerData = [...layerData];
    if (pts.length < 2) return newLayerData;

    for (let i = 0; i < pts.length - 1; i++) {
      newLayerData = drawLine(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y, color, size, newLayerData);
    }
    newLayerData = drawLine(pts[pts.length - 1].x, pts[pts.length - 1].y, pts[0].x, pts[0].y, color, size, newLayerData);

    let minY = height, maxY = 0;
    pts.forEach(p => {
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });

    minY = Math.max(0, Math.floor(minY));
    maxY = Math.min(height - 1, Math.ceil(maxY));

    for (let scanY = minY; scanY <= maxY; scanY++) {
      const nodeX: number[] = [];
      let j = pts.length - 1;
      for (let i = 0; i < pts.length; i++) {
        if ((pts[i].y < scanY && pts[j].y >= scanY) || (pts[j].y < scanY && pts[i].y >= scanY)) {
          const intersectX = pts[i].x + (scanY - pts[i].y) / (pts[j].y - pts[i].y) * (pts[j].x - pts[i].x);
          nodeX.push(intersectX);
        }
        j = i;
      }
      nodeX.sort((a, b) => a - b);
      for (let k = 0; k < nodeX.length; k += 2) {
        if (k + 1 < nodeX.length) {
          const xStart = Math.max(0, Math.ceil(nodeX[k]));
          const xEnd = Math.min(width - 1, Math.floor(nodeX[k + 1]));
          for (let fillX = xStart; fillX <= xEnd; fillX++) {
            newLayerData[scanY * width + fillX] = color;
          }
        }
      }
    }

    return newLayerData;
  };

  const scaleSelection = (
    data: string[],
    oldW: number,
    oldH: number,
    newW: number,
    newH: number
  ) => {
    if (newW === 0 || newH === 0) return [];
    const newData = new Array(newW * newH).fill("");
    for (let y = 0; y < newH; y++) {
      for (let x = 0; x < newW; x++) {
        const srcX = Math.floor((x * oldW) / newW);
        const srcY = Math.floor((y * oldH) / newH);
        newData[y * newW + x] = data[srcY * oldW + srcX];
      }
    }
    return newData;
  };

  const rotateSelectionData = (
    data: string[],
    w: number,
    h: number,
    angle: number
  ) => {
    let newW = w;
    let newH = h;
    const newData = new Array(w * h).fill("");
    
    if (angle === 90) {
      newW = h;
      newH = w;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          newData[x * newW + (newW - 1 - y)] = data[y * w + x];
        }
      }
    } else if (angle === 180) {
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          newData[(h - 1 - y) * w + (w - 1 - x)] = data[y * w + x];
        }
      }
    } else if (angle === 270 || angle === -90) {
      newW = h;
      newH = w;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          newData[(newH - 1 - x) * newW + y] = data[y * w + x];
        }
      }
    }
    
    return { data: newData, w: newW, h: newH };
  };

  const handleRotateSelection = () => {
    sound.playClick();
    let targetSel = selection;
    if (!targetSel && selectionMask) {
      targetSel = liftSelectionFromMask(selectionMask);
    }
    if (!targetSel) return;

    const currentData =
      targetSel.w !== targetSel.originalW || targetSel.h !== targetSel.originalH
        ? scaleSelection(targetSel.data, targetSel.originalW, targetSel.originalH, targetSel.w, targetSel.h)
        : targetSel.data;

    const { data, w, h } = rotateSelectionData(currentData, targetSel.w, targetSel.h, 90);
    
    const cx = targetSel.x + targetSel.w / 2;
    const cy = targetSel.y + targetSel.h / 2;
    const newX = Math.round(cx - w / 2);
    const newY = Math.round(cy - h / 2);

    setSelection({
      ...targetSel,
      data,
      w,
      h,
      originalW: w,
      originalH: h,
      x: newX,
      y: newY,
    });
  };

  const commitSelection = useCallback(() => {
    if (!selection) return;
    const layer = frames[currentFrame].layers[currentLayer];
    if (layer.locked || !layer.visible) {
      setSelection(null);
      return;
    }
    const newLayerData = [...layer.data];
    const scaledData = scaleSelection(
      selection.data,
      selection.originalW,
      selection.originalH,
      selection.w,
      selection.h
    );

    if (selection.angle) {
      const rad = (selection.angle * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);

      const cx = selection.w / 2;
      const cy = selection.h / 2;

      // Find bounding box of rotated selection
      const corners = [
        [-cx, -cy], [cx, -cy], [-cx, cy], [cx, cy]
      ];
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      corners.forEach(([x, y]) => {
        const nx = x * cos - y * sin;
        const ny = x * sin + y * cos;
        if (nx < minX) minX = nx;
        if (nx > maxX) maxX = nx;
        if (ny < minY) minY = ny;
        if (ny > maxY) maxY = ny;
      });

      const newW = Math.ceil(maxX - minX);
      const newH = Math.ceil(maxY - minY);
      
      const ncx = newW / 2;
      const ncy = newH / 2;

      for (let y = 0; y < newH; y++) {
        for (let x = 0; x < newW; x++) {
          const dx = x - ncx;
          const dy = y - ncy;

          // un-rotate (backward mapping)
          const rx = dx * cos + dy * sin;
          const ry = -dx * sin + dy * cos;

          const sx = Math.floor(rx + cx);
          const sy = Math.floor(ry + cy);

          if (sx >= 0 && sx < selection.w && sy >= 0 && sy < selection.h) {
            const color = scaledData[sy * selection.w + sx];
            if (color) {
              const px = Math.floor(selection.x + cx - ncx + x);
              const py = Math.floor(selection.y + cy - ncy + y);
              
              if (px >= 0 && px < width && py >= 0 && py < height) {
                newLayerData[py * width + px] = color;
              }
            }
          }
        }
      }
    } else {
      for (let sy = 0; sy < selection.h; sy++) {
        for (let sx = 0; sx < selection.w; sx++) {
          const color = scaledData[sy * selection.w + sx];
          if (color) {
            const px = selection.x + sx;
            const py = selection.y + sy;
            if (px >= 0 && px < width && py >= 0 && py < height) {
              newLayerData[py * width + px] = color;
            }
          }
        }
      }
    }
    updateCurrentLayer(newLayerData, true);
    setSelection(null);
  }, [selection, frames, currentFrame, currentLayer, width, height]);

  // Commit selection when changing tool or layer/frame
  useEffect(() => {
    if (currentTool !== "select" && selection) {
      commitSelection();
      setPasteCount(0);
    }
  }, [currentTool]);

  useEffect(() => {
    if (selection) {
      commitSelection();
      setPasteCount(0);
    }
  }, [currentLayer, currentFrame]);

  const floodFill = (
    startX: number,
    startY: number,
    targetColor: string,
    replacementColor: string,
    layerData: string[]
  ) => {
    if (targetColor === replacementColor) return layerData;
    const startIndex = startY * width + startX;
    if (layerData[startIndex] !== targetColor) return layerData;
    if (selectionMask && !selectionMask[startIndex]) return layerData;
    const newLayerData = [...layerData];
    const queue = [{ x: startX, y: startY }];

    // Use a simple array for visited to avoid pushing the same pixel multiple times
    const visited = new Uint8Array(width * height);
    visited[startIndex] = 1;

    let head = 0;
    while (head < queue.length) {
      const { x, y } = queue[head++];
      const idx = y * width + x;

      if (newLayerData[idx] === targetColor) {
        if (selectionMask && !selectionMask[idx]) continue;
        newLayerData[idx] = replacementColor;

        if (
          x > 0 &&
          newLayerData[idx - 1] === targetColor &&
          !visited[idx - 1]
        ) {
          if (!selectionMask || selectionMask[idx - 1]) {
            visited[idx - 1] = 1;
            queue.push({ x: x - 1, y });
          }
        }
        if (
          x < width - 1 &&
          newLayerData[idx + 1] === targetColor &&
          !visited[idx + 1]
        ) {
          if (!selectionMask || selectionMask[idx + 1]) {
            visited[idx + 1] = 1;
            queue.push({ x: x + 1, y });
          }
        }
        if (
          y > 0 &&
          newLayerData[idx - width] === targetColor &&
          !visited[idx - width]
        ) {
          if (!selectionMask || selectionMask[idx - width]) {
            visited[idx - width] = 1;
            queue.push({ x, y: y - 1 });
          }
        }
        if (
          y < height - 1 &&
          newLayerData[idx + width] === targetColor &&
          !visited[idx + width]
        ) {
          if (!selectionMask || selectionMask[idx + width]) {
            visited[idx + width] = 1;
            queue.push({ x, y: y + 1 });
          }
        }
      }
    }
    return newLayerData;
  };

  const liftSelectionFromMask = (maskToLift?: boolean[]): SelectionState | null => {
    const activeMask = maskToLift || selectionMask;
    if (!activeMask) return selection;
    const bounds = getMaskBounds(activeMask);
    if (!bounds) {
      setSelectionMask(null);
      return null;
    }
    const layer = frames[currentFrame].layers[currentLayer];
    if (layer.locked || !layer.visible) return null;

    const extractedData = new Array(bounds.w * bounds.h).fill("");
    const newLayerData = [...layer.data];
    let hasExtractedPixels = false;

    for (let sy = 0; sy < bounds.h; sy++) {
      for (let sx = 0; sx < bounds.w; sx++) {
        const pIdx = (bounds.y + sy) * width + (bounds.x + sx);
        if (activeMask[pIdx]) {
          extractedData[sy * bounds.w + sx] = layer.data[pIdx];
          if (layer.data[pIdx]) {
            newLayerData[pIdx] = "";
            hasExtractedPixels = true;
          }
        }
      }
    }

    const lifted: SelectionState = {
      x: bounds.x,
      y: bounds.y,
      w: bounds.w,
      h: bounds.h,
      data: extractedData,
      originalW: bounds.w,
      originalH: bounds.h,
    };

    if (hasExtractedPixels) {
      updateCurrentLayer(newLayerData, true);
    }
    setSelection(lifted);
    setSelectionMask(null);
    return lifted;
  };

  const selectAllMask = () => {
    sound.playClick();
    if (selection) {
      commitSelection();
    }
    setSelection(null);
    setSelectionMask(new Array(width * height).fill(true));
    if (currentTool !== "select") {
      selectTool("select");
    }
  };

  const deselectAll = () => {
    sound.playClick();
    if (selection) {
      commitSelection();
    }
    setSelection(null);
    setSelectionMask(null);
    setSelectionAction(null);
    selectionActionRef.current = null;
    setLassoPoints([]);
  };

  const flipSelection = (horizontal: boolean) => {
    sound.playClick();
    let targetSel = selection;
    if (!targetSel && selectionMask) {
      targetSel = liftSelectionFromMask(selectionMask);
    }
    if (!targetSel) return;

    const w = targetSel.w;
    const h = targetSel.h;
    const currentData =
      w !== targetSel.originalW || h !== targetSel.originalH
        ? scaleSelection(targetSel.data, targetSel.originalW, targetSel.originalH, w, h)
        : targetSel.data;

    const newData = new Array(w * h).fill("");
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dstX = horizontal ? w - 1 - x : x;
        const dstY = horizontal ? y : h - 1 - y;
        newData[dstY * w + dstX] = currentData[y * w + x];
      }
    }

    setSelection({
      ...targetSel,
      data: newData,
      originalW: w,
      originalH: h,
    });
  };

  const invertSelectionMask = () => {
    sound.playClick();
    if (selectionMask) {
      const newMask = selectionMask.map((v) => !v);
      setSelectionMask(newMask.some(Boolean) ? newMask : null);
    } else if (selection) {
      const box = { x: selection.x, y: selection.y, w: selection.w, h: selection.h };
      commitSelection();
      const newMask = new Array(width * height).fill(true);
      for (let sy = 0; sy < box.h; sy++) {
        for (let sx = 0; sx < box.w; sx++) {
          const px = box.x + sx;
          const py = box.y + sy;
          if (px >= 0 && px < width && py >= 0 && py < height) {
            newMask[py * width + px] = false;
          }
        }
      }
      setSelection(null);
      setSelectionMask(newMask.some(Boolean) ? newMask : null);
    }
  };

  const clearSelectionMask = () => {
    sound.playClick();
    if (selection) {
      setSelection(null);
      setSelectionAction(null);
      selectionActionRef.current = null;
      return;
    }
    if (!selectionMask) return;
    const layer = frames[currentFrame].layers[currentLayer];
    if (layer.locked || !layer.visible) return;

    const newLayerData = [...layer.data];
    let changed = false;
    for (let i = 0; i < width * height; i++) {
      if (selectionMask[i] && newLayerData[i]) {
        newLayerData[i] = "";
        changed = true;
      }
    }
    if (changed) {
      updateCurrentLayer(newLayerData, true);
      if (window.navigator.vibrate) window.navigator.vibrate(50);
    }
    setSelectionMask(null);
  };

  const fillSelectionMask = () => {
    sound.playClick();
    if (selection) {
      const filledData = selection.data.map(() => currentColor);
      setSelection({
        ...selection,
        data: filledData,
      });
      return;
    }
    if (!selectionMask) return;
    const layer = frames[currentFrame].layers[currentLayer];
    if (layer.locked || !layer.visible) return;

    const newLayerData = [...layer.data];
    let changed = false;
    for (let i = 0; i < width * height; i++) {
      if (selectionMask[i] && newLayerData[i] !== currentColor) {
        newLayerData[i] = currentColor;
        changed = true;
      }
    }
    if (changed) {
      updateCurrentLayer(newLayerData, true);
    }
  };

  const copySelection = () => {
    if (selection) {
      const copiedItem = {
        ...selection,
        data: [...selection.data],
      };
      setClipboard(copiedItem);
      commitSelection();
      
      const newSelection = {
        ...copiedItem,
        x: Math.min(width - 2, copiedItem.x + 2),
        y: Math.min(height - 2, copiedItem.y + 2),
      };
      setSelection(newSelection);
      sound.playClick();
      if (window.navigator.vibrate) window.navigator.vibrate(20);
      Toast.show({ text: "Duplicado! Arraste a cópia para posicionar." });
    } else if (selectionMask) {
      const bounds = getMaskBounds(selectionMask);
      if (!bounds) return;
      const layer = frames[currentFrame].layers[currentLayer];
      const data = new Array(bounds.w * bounds.h).fill("");
      for (let sy = 0; sy < bounds.h; sy++) {
        for (let sx = 0; sx < bounds.w; sx++) {
          const idx = (bounds.y + sy) * width + (bounds.x + sx);
          if (selectionMask[idx]) {
            data[sy * bounds.w + sx] = layer.data[idx];
          }
        }
      }
      const copiedItem = {
        x: bounds.x,
        y: bounds.y,
        w: bounds.w,
        h: bounds.h,
        data,
        originalW: bounds.w,
        originalH: bounds.h,
      };
      setClipboard(copiedItem);
      setSelection(copiedItem);
      setSelectionMask(null);
      sound.playClick();
      if (window.navigator.vibrate) window.navigator.vibrate(20);
      Toast.show({ text: "Copiado! Pode arrastar o trecho agora." });
    }
  };

  const cutSelection = () => {
    if (selection) {
      setClipboard({ ...selection });
      setSelection(null);
      sound.playClick();
    } else if (selectionMask) {
      copySelection();
      clearSelectionMask();
    }
  };

  const getMaskBounds = (mask: boolean[]) => {
    let minX = width,
      minY = height,
      maxX = -1,
      maxY = -1;
    let hasPixels = false;
    for (let i = 0; i < width * height; i++) {
      if (mask[i]) {
        hasPixels = true;
        const x = i % width;
        const y = Math.floor(i / width);
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
    if (!hasPixels) return null;
    return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
  };

  const handlePaste = () => {
    if (!clipboard) return;

    // FIX 1: Se já existe uma seleção flutuante sendo arrastada, nós a carimbamos na tela primeiro!
    // Isso evita que "a outra parte suma".
    if (selection) {
      commitSelection();
    }

    // FIX 2: Colar usando a posição original do clipboard com um pequeno offset (+2)
    // Isso evita o "teletransporte" para o centro da tela.
    let targetX = clipboard.x + 2;
    let targetY = clipboard.y + 2;

    // Se houver uma máscara de seleção ativa, podemos usar a posição dela
    if (selectionMask) {
      let maskMinX = width, maskMinY = height;
      for (let i = 0; i < width * height; i++) {
        if (selectionMask[i]) {
          maskMinX = Math.min(maskMinX, i % width);
          maskMinY = Math.min(maskMinY, Math.floor(i / width));
        }
      }
      targetX = maskMinX + 2;
      targetY = maskMinY + 2;
      setSelectionMask(null);
    }

    // Garante que pelo menos um pedaço fique visível na tela
    targetX = Math.max(-clipboard.w + 2, Math.min(targetX, width - 2));
    targetY = Math.max(-clipboard.h + 2, Math.min(targetY, height - 2));

    // Contador de cópias empilhadas
    if (lastPastePos.current && lastPastePos.current.x === targetX && lastPastePos.current.y === targetY) {
      setPasteCount(prev => prev + 1);
    } else {
      setPasteCount(1);
    }
    lastPastePos.current = { x: targetX, y: targetY };

    setSelection({
      x: targetX,
      y: targetY,
      w: clipboard.w,
      h: clipboard.h,
      data: [...clipboard.data],
      originalW: clipboard.w,
      originalH: clipboard.h,
    });

    if (currentTool !== "select") {
      selectTool("select");
    }

    sound.playClick();
    if (window.navigator.vibrate) window.navigator.vibrate(20);
    Toast.show({ text: "Desenho colado!" });
  };



  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button === 1 || e.altKey || activePointers.current.size > 1) {
      return; // Handled by pan
    }
    if (activePanel && activePanel !== "frames") {
      setActivePanel(null);
      return;
    }
    if (isPlaying) return;

    // Start long press timer for quick tool switcher or handle right click
    if (e.button === 2) {
      e.preventDefault();
      setFloatingToolSwitcherPos({ x: e.clientX, y: e.clientY });
      setShowFloatingToolSwitcher(true);
      setHoveredQuickTool(null);
      sound.playClick();
      return;
    }

    if (
      currentTool === "pencil" ||
      currentTool === "eraser" ||
      currentTool === "picker"
    ) {
      longPressStartPos.current = { x: e.clientX, y: e.clientY };
      longPressToolTimer.current = setTimeout(() => {
        setFloatingToolSwitcherPos({ x: e.clientX, y: e.clientY });
        setShowFloatingToolSwitcher(true);
        setHoveredQuickTool(null);
        sound.playClick();
        if (window.navigator.vibrate) window.navigator.vibrate(50);
      }, 500);
    }

    if (currentTool === "text") {
      const unclampedCoords = getUnclampedPixelCoords(e);
      if (unclampedCoords) {
        const frame = frames[currentFrame];
        const texts = frame.texts || [];

        // Check if we clicked on an existing text to edit it
        if (!showTextInput) {
          const hitTextIndex = texts.findIndex((t) => {
            const metrics = getTextMetrics(
              t.text,
              t.font,
              t.size,
              t.bold,
              t.italic
            );
            return (
              unclampedCoords.x >= t.x &&
              unclampedCoords.x <= t.x + metrics.width &&
              unclampedCoords.y >= t.y &&
              unclampedCoords.y <= t.y + metrics.height
            );
          });

          if (hitTextIndex !== -1) {
            const t = texts[hitTextIndex];
            setTextInput(t.text);
            setTextPos({ x: t.x, y: t.y });
            setCurrentColor(t.color);
            setTextFont(t.font);
            setTextSize(t.size);
            setIsBold(t.bold);
            setIsItalic(t.italic);

            // Remove from frame
            const newFrames = [...frames];
            const currentFrameObj = { ...newFrames[currentFrame] };
            currentFrameObj.texts = texts.filter((_, i) => i !== hitTextIndex);
            newFrames[currentFrame] = currentFrameObj;
            setFrames(newFrames);

            textDragOffset.current = {
              x: unclampedCoords.x - t.x,
              y: unclampedCoords.y - t.y,
            };
            setShowTextInput(true);
            setTimeout(() => hiddenInputRef.current?.focus(), 0);
            isDraggingText.current = true;
            setTextDragAction(true);
            return;
          }
        }

        // Check if we clicked on the currently active text
        if (showTextInput && textPos) {
          const metrics = getTextMetrics(
            textInput || " ",
            textFont,
            textSize,
            isBold,
            isItalic
          );
          if (
            unclampedCoords.x >= textPos.x &&
            unclampedCoords.x <= textPos.x + metrics.width &&
            unclampedCoords.y >= textPos.y &&
            unclampedCoords.y <= textPos.y + metrics.height
          ) {
            textDragOffset.current = {
              x: unclampedCoords.x - textPos.x,
              y: unclampedCoords.y - textPos.y,
            };
            isDraggingText.current = true;
            setTextDragAction(true);
            return;
          }
        }

        // Otherwise, start new text
        setTextPos(unclampedCoords);
        textDragOffset.current = { x: 0, y: 0 };
      }
      isDraggingText.current = true;
      setTextDragAction(true);
      if (!showTextInput) {
        setShowTextInput(true);
        // Focus hidden input immediately to open keyboard on mobile
        setTimeout(() => hiddenInputRef.current?.focus(), 0);
      }
      return;
    }

    const coords = getPixelCoords(e);
    if (!coords) return;

    if (currentTool === "picker") {
      pickColor(coords, e.clientX, e.clientY);
      return;
    }

    if (currentTool === "hand" || isSpacePressed.current) return;

      if (currentTool === "select") {
      // Capture pointer for selection so events continue even when outside canvas
      try { (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId); } catch {}

      // Auto-select layer if clicking on a pixel (from top to bottom)
      const pxIdx = coords.y * width + coords.x;
      const f = frames[currentFrame];
      for (let i = f.layers.length - 1; i >= 0; i--) {
        const l = f.layers[i];
        if (l.visible && !l.locked && l.data[pxIdx] && l.data[pxIdx] !== "transparent") {
          if (currentLayer !== i) {
            setCurrentLayer(i);
            triggerLayerFlash(l.id);
            showAutoSelectBadge(l.name || `Camada ${i + 1}`, coords.x, coords.y);
          }
          break;
        }
      }

      if (selectType === "rect" || selectType === "lasso") {
        if (selection) {
          // Check if clicking inside floating selection -> Move it!
          if (
            coords.x >= selection.x &&
            coords.x < selection.x + selection.w &&
            coords.y >= selection.y &&
            coords.y < selection.y + selection.h
          ) {
            setSelectionAction("move");
            selectionActionRef.current = "move";
            setSelectionStart({ x: coords.x, y: coords.y });
            return;
          } else {
            commitSelection();
            setSelection(null);
            setSelectionAction(null);
            selectionActionRef.current = null;
          }
        } else if (selectionMask) {
          const idx = coords.y * width + coords.x;
          if (selectMode === "replace" && selectionMask[idx]) {
            // Clicked INSIDE active selection mask in replace mode -> Lift & move immediately!
            const lifted = liftSelectionFromMask(selectionMask);
            if (lifted) {
              setSelectionAction("move");
              selectionActionRef.current = "move";
              setSelectionStart({ x: coords.x, y: coords.y });
              return;
            }
          } else if (selectMode === "replace") {
            prevSelectionMaskRef.current = null;
            setSelectionMask(null);
          } else {
            // In 'add' or 'subtract' mode, preserve existing mask for combination
            prevSelectionMaskRef.current = [...selectionMask];
          }
        } else {
          prevSelectionMaskRef.current = null;
        }

        if (selectType === "rect") {
          setSelectionStart({ x: coords.x, y: coords.y });
          setSelectionAction("create");
          selectionActionRef.current = "create";
          setPasteCount(0);
          // Immediately select the clicked pixel so single-click or drag starts visibly
          const initialMask = new Array(width * height).fill(false);
          initialMask[coords.y * width + coords.x] = true;
          const base = prevSelectionMaskRef.current;
          if (base && selectMode === "add") {
            setSelectionMask(base.map((v, i) => v || initialMask[i]));
          } else if (base && selectMode === "subtract") {
            setSelectionMask(base.map((v, i) => v && !initialMask[i]));
          } else {
            setSelectionMask(initialMask);
          }
        } else if (selectType === "lasso") {
          setLassoPoints([{ x: coords.x, y: coords.y }]);
          setSelectionStart({ x: coords.x, y: coords.y });
          setSelectionAction("create");
          selectionActionRef.current = "create";
        }
      } else if (selectType === "magic-wand") {
        if (selection) {
          if (
            coords.x >= selection.x &&
            coords.x < selection.x + selection.w &&
            coords.y >= selection.y &&
            coords.y < selection.y + selection.h
          ) {
            setSelectionAction("move");
            selectionActionRef.current = "move";
            setSelectionStart({ x: coords.x, y: coords.y });
            return;
          } else {
            commitSelection();
            setSelection(null);
            setSelectionAction(null);
            selectionActionRef.current = null;
          }
        }
        const frame = frames[currentFrame];
        const layer = frame.layers[currentLayer];
        if (!layer.visible || layer.locked) return;

        // Analisa o ambiente completo (todas as camadas visíveis) para a Varinha Mágica
        const composite = new Array(width * height).fill("");
        for (const l of frame.layers) {
          if (!l.visible) continue;
          for (let i = 0; i < width * height; i++) {
            if (l.data[i]) composite[i] = l.data[i];
          }
        }

        const targetColor = composite[coords.y * width + coords.x] || "";

        const getRGB = (hex: string) => {
          if (!hex || hex === "transparent") return null;
          const r = parseInt(hex.slice(1, 3), 16);
          const g = parseInt(hex.slice(3, 5), 16);
          const b = parseInt(hex.slice(5, 7), 16);
          return { r, g, b };
        };

        const targetRGB = getRGB(targetColor);
        const newMask = new Array(width * height).fill(false);
        let hasSelection = false;

        if (wandContiguous) {
          const stack = [[coords.x, coords.y]];
          const visited = new Uint8Array(width * height);
          visited[coords.y * width + coords.x] = 1;

          while (stack.length > 0) {
            const [x, y] = stack.pop()!;
            const idx = y * width + x;

            const color = composite[idx] || "";
            let match = false;

            if (color === targetColor) {
              match = true;
            } else if (selectionTolerance > 0 && targetRGB) {
              const currentRGB = getRGB(color);
              if (currentRGB) {
                const distance = Math.sqrt(
                  Math.pow(targetRGB.r - currentRGB.r, 2) +
                    Math.pow(targetRGB.g - currentRGB.g, 2) +
                    Math.pow(targetRGB.b - currentRGB.b, 2)
                );
                if (distance <= selectionTolerance) match = true;
              } else if (targetColor === "" && selectionTolerance > 100) {
                match = true;
              }
            }

            if (match) {
              newMask[idx] = true;
              hasSelection = true;
              if (x > 0 && !visited[idx - 1]) {
                visited[idx - 1] = 1;
                stack.push([x - 1, y]);
              }
              if (x < width - 1 && !visited[idx + 1]) {
                visited[idx + 1] = 1;
                stack.push([x + 1, y]);
              }
              if (y > 0 && !visited[idx - width]) {
                visited[idx - width] = 1;
                stack.push([x, y - 1]);
              }
              if (y < height - 1 && !visited[idx + width]) {
                visited[idx + width] = 1;
                stack.push([x, y + 1]);
              }
            }
          }
        } else {
          // GLOBAL WAND: Select all matching pixels in the whole canvas
          for (let i = 0; i < width * height; i++) {
            const color = composite[i] || "";
            let match = false;
            if (color === targetColor) match = true;
            else if (selectionTolerance > 0 && targetRGB) {
              const currentRGB = getRGB(color);
              if (currentRGB) {
                const distance = Math.sqrt(
                  Math.pow(targetRGB.r - currentRGB.r, 2) +
                    Math.pow(targetRGB.g - currentRGB.g, 2) +
                    Math.pow(targetRGB.b - currentRGB.b, 2)
                );
                if (distance <= selectionTolerance) match = true;
              }
            }
            if (match) {
              newMask[i] = true;
              hasSelection = true;
            }
          }
        }

        if (hasSelection) {
          let finalMask = newMask;
          if (selectMode === "add" && selectionMask) {
            finalMask = selectionMask.map((v, i) => v || newMask[i]);
          } else if (selectMode === "subtract" && selectionMask) {
            finalMask = selectionMask.map((v, i) => v && !newMask[i]);
          }
          setSelectionMask(finalMask.some(Boolean) ? finalMask : null);
          sound.playClick();
        } else {
          if (selectMode === "replace") setSelectionMask(null);
        }
      }
      return;
    }

    const frame = frames[currentFrame];
    const layer = frame.layers[currentLayer];
    if (!layer.visible || layer.locked) return;

    // Start recording if enabled and not already recording
    if (isProcessRecording && !isActuallyRecording.current) {
      startProcessRecording();
    }

    (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);

    isDrawing.current = true;
    lastPos.current = coords;
    lastMovePixelRef.current = coords;
    startPos.current = coords;
    strokeStartData.current = [...layer.data];
    strokePixels.current = [{ x: coords.x, y: coords.y }];

    // Clone frames array; only deep-clone current frame's current layer for stroke editing
    const newFrames = [...frames];
    const newLayers = [...newFrames[currentFrame].layers];
    newLayers[currentLayer] = {
      ...newLayers[currentLayer],
      data: [...layer.data],
    };
    newFrames[currentFrame] = { ...newFrames[currentFrame], layers: newLayers };
    activeStrokeFrames.current = newFrames;
    strokePixels.current = [{ x: coords.x, y: coords.y }];

    let newLayerData = [...layer.data];
    const sizeToUse = currentTool === "eraser" || currentTool === "erase-fill" ? eraserSize : brushSize;
    const colorToUse =
      currentTool === "eraser" || currentTool === "erase-fill"
        ? ""
        : currentColor;

    if (currentTool === "fill" || currentTool === "erase-fill") {
      const targetColor = newLayerData[coords.y * width + coords.x] || "";
      newLayerData = floodFill(
        coords.x,
        coords.y,
        targetColor,
        colorToUse,
        newLayerData
      );
      if (activeStrokeFrames.current) {
        activeStrokeFrames.current[currentFrame].layers[currentLayer].data =
          newLayerData;
      }
      updateCurrentLayer(newLayerData, true);
      // Fill is instant - reset drawing state immediately
      isDrawing.current = false;
      activeStrokeFrames.current = null;
      lastPos.current = null;
      startPos.current = null;
      strokeStartData.current = null;
      const params = getSoundParams();
      sound.playColorSound();
    } else if (currentTool === "shape" && currentShape === "rope") {
      lazyPos.current = { x: coords.x, y: coords.y };
      targetLazyPos.current = { x: coords.x, y: coords.y };
      setRopeState({ phase: "drawing", start: coords, end: coords, control: null });
      ropeTimer.current = setTimeout(() => {
        setRopeState(prev => {
          // Snap end to current target when switching to curving
          const finalEnd = targetLazyPos.current || prev.end || prev.start;
          return { ...prev, phase: "curving", end: finalEnd };
        });
        if (window.navigator.vibrate) window.navigator.vibrate(50);
      }, 600);
    } else if (currentTool === "pencil" || currentTool === "eraser") {
      newLayerData = drawPixel(
        coords.x,
        coords.y,
        colorToUse,
        sizeToUse,
        newLayerData
      );
      if (activeStrokeFrames.current) {
        activeStrokeFrames.current[currentFrame].layers[currentLayer].data =
          newLayerData;
        drawToCanvas(activeStrokeFrames.current, currentFrame);
      }
      if (currentTool === "eraser") {
        const params = getSoundParams();
        sound.playErase(params.muffle, params.speed);
      } else {
        const params = getSoundParams();
        sound.playDraw(params.muffle, params.speed);
      }
    } else if (currentTool === "gradient" || currentTool === "contour-fill") {
      strokePixels.current = [{ x: coords.x, y: coords.y }];
      startPos.current = coords;
      lastPos.current = coords;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    // Handle floating tool switcher logic
    if (showFloatingToolSwitcher) {
      const dx = e.clientX - floatingToolSwitcherPos.x;
      const dy = e.clientY - floatingToolSwitcherPos.y;

      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > 25) {
        if (dx < -35) {
          if (hoveredQuickTool !== "pencil") {
            setHoveredQuickTool("pencil");
            sound.playClick();
          }
        } else if (dx > 35) {
          if (hoveredQuickTool !== "picker") {
            setHoveredQuickTool("picker");
            sound.playClick();
          }
        } else if (Math.abs(dx) < 25) {
          if (hoveredQuickTool !== "eraser") {
            setHoveredQuickTool("eraser");
            sound.playClick();
          }
        } else {
          setHoveredQuickTool(null);
        }

        // Auto-commit if moving far away from the switcher
        if (dist > 120 && hoveredQuickTool) {
          selectTool(hoveredQuickTool);
          setShowFloatingToolSwitcher(false);
          setHoveredQuickTool(null);
          // Don't return, allow the rest of the move event to process for the new tool
        } else {
          return;
        }
      } else {
        setHoveredQuickTool(null);
        return;
      }
    }

    // Cancel long press if moved significantly from start position
    if (longPressToolTimer.current && longPressStartPos.current) {
      const dx = e.clientX - longPressStartPos.current.x;
      const dy = e.clientY - longPressStartPos.current.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      // If moved more than 5 pixels (screen pixels) total, it's a drag/draw, not a long press
      if (dist > 5) {
        clearTimeout(longPressToolTimer.current);
        longPressToolTimer.current = null;
        longPressStartPos.current = null;
      }
    }

    if (currentTool === "text" && isDraggingText.current) {
      const coords = getUnclampedPixelCoords(e);
      if (coords) {
        setTextPos({
          x: coords.x - textDragOffset.current.x,
          y: coords.y - textDragOffset.current.y,
        });
      }
      return;
    }

    if (currentTool === "picker") {
      const coords = getPixelCoords(e);
      if (coords) pickColor(coords, e.clientX, e.clientY);
      return;
    }

    if (
      currentTool === "select" &&
      (selectionAction || selectionActionRef.current) &&
      selectionStart
    ) {
      const activeAction = selectionAction || selectionActionRef.current;
      const coords = getClampedPixelCoords(e);

      if (activeAction === "move" && selection && coords) {
        const dx = coords.x - selectionStart.x;
        const dy = coords.y - selectionStart.y;
        if (dx !== 0 || dy !== 0) {
          setPasteCount(0);
          setSelection({
            ...selection,
            x: selection.x + dx,
            y: selection.y + dy,
          });
          setSelectionStart(coords);
        }
        return;
      } else if (activeAction === "scale" && selection && coords) {
        const w = Math.max(1, coords.x - selection.x + 1);
        const h = Math.max(1, coords.y - selection.y + 1);
        setSelection({
          ...selection,
          w,
          h,
        });
        return;
      } else if (activeAction === "rotate" && selection && selectionStart) {
        const unclamped = getUnclampedPixelCoords(e);
        if (unclamped) {
          const cx = selection.x + selection.w / 2;
          const cy = selection.y + selection.h / 2;
          const currentAngle = Math.atan2(unclamped.y - cy, unclamped.x - cx) * (180 / Math.PI);
          setSelection({
            ...selection,
            angle: currentAngle - (selectionStart.angleOffset || 0),
          });
        }
        return;
      }

      if (selectType === "rect" && activeAction === "create" && coords) {
        const x = Math.min(selectionStart.x, coords.x);
        const y = Math.min(selectionStart.y, coords.y);
        const w = Math.abs(coords.x - selectionStart.x) + 1;
        const h = Math.abs(coords.y - selectionStart.y) + 1;

        const newMask = new Array(width * height).fill(false);
        for (let sy = 0; sy < h; sy++) {
          for (let sx = 0; sx < w; sx++) {
            const px = x + sx;
            const py = y + sy;
            if (px >= 0 && px < width && py >= 0 && py < height) {
              newMask[py * width + px] = true;
            }
          }
        }
        const base = prevSelectionMaskRef.current;
        if (base && selectMode === "add") {
          setSelectionMask(base.map((v, i) => v || newMask[i]));
        } else if (base && selectMode === "subtract") {
          setSelectionMask(base.map((v, i) => v && !newMask[i]));
        } else {
          setSelectionMask(newMask);
        }
      } else if (selectType === "lasso" && activeAction === "create" && coords) {
        setLassoPoints((prev) => {
          const last = prev[prev.length - 1];
          if (!last || last.x !== coords.x || last.y !== coords.y) {
            return [...prev, { x: coords.x, y: coords.y }];
          }
          return prev;
        });
      }
      return;
    }

    if (
      !isDrawing.current ||
      isPlaying ||
      currentTool === "fill" ||
      currentTool === "erase-fill"
    )
      return;
    const coords = getClampedPixelCoords(e);
    if (
      !coords ||
      !lastPos.current ||
      !startPos.current ||
      !strokeStartData.current
    )
      return;

    const layer = frames[currentFrame].layers[currentLayer];
    if (!layer.visible || layer.locked) return;

    if (
      !(currentTool === "shape" && currentShape === "rope") &&
      lastMovePixelRef.current &&
      lastMovePixelRef.current.x === coords.x &&
      lastMovePixelRef.current.y === coords.y
    ) {
      return;
    }
    lastMovePixelRef.current = coords;

    const sizeToUse = currentTool === "eraser" || currentTool === "erase-fill" ? eraserSize : brushSize;
    const colorToUse =
      currentTool === "eraser" || currentTool === "erase-fill"
        ? ""
        : currentColor;

    if (currentTool === "pencil" || currentTool === "eraser" || currentTool === "blur" || currentTool === "smudge" || currentTool === "airbrush") {
      if (activeStrokeFrames.current && lastPos.current && strokeStartData.current) {
        if (precisionMode) {
          // Precision mode draws from start point to current point on a copy of start data
          const newLayerData = drawLine(
            startPos.current.x,
            startPos.current.y,
            coords.x,
            coords.y,
            colorToUse,
            sizeToUse,
            [...strokeStartData.current],
            lastPos.current
          );
          activeStrokeFrames.current[currentFrame].layers[currentLayer].data = newLayerData;
        } else {
          // Normal mode mutates the active stroke data incrementally
          const data = activeStrokeFrames.current[currentFrame].layers[currentLayer].data;
          drawLine(
            lastPos.current.x,
            lastPos.current.y,
            coords.x,
            coords.y,
            colorToUse,
            sizeToUse,
            data,
            lastPos.current
          );
          lastPos.current = coords;
        }
        scheduleDrawToCanvas(activeStrokeFrames.current, currentFrame);
        
        // Collect points for perfect stroke analysis
        strokePixels.current.push({ x: coords.x, y: coords.y });
      }
      
      if (Math.random() > 0.8) {
        const params = getSoundParams();
        if (currentTool === "eraser")
          sound.playErase(params.muffle, params.speed);
        else {
          sound.playDraw(params.muffle, params.speed);
        }
      }
    } else if (currentTool === "shape") {
      if (activeStrokeFrames.current && startPos.current && strokeStartData.current) {
        let newLayerData;
        if (currentShape === "line") {
          newLayerData = drawLine(
            startPos.current.x,
            startPos.current.y,
            coords.x,
            coords.y,
            colorToUse,
            sizeToUse,
            [...strokeStartData.current]
          );
        } else if (currentShape === "rect") {
          newLayerData = drawRect(
            startPos.current.x,
            startPos.current.y,
            coords.x,
            coords.y,
            colorToUse,
            sizeToUse,
            [...strokeStartData.current]
          );
        } else if (currentShape === "circle") {
          const r = Math.round(
            Math.sqrt(
              Math.pow(coords.x - startPos.current.x, 2) +
                Math.pow(coords.y - startPos.current.y, 2)
            )
          );
          newLayerData = drawCircle(
            startPos.current.x,
            startPos.current.y,
            r,
            colorToUse,
            sizeToUse,
            [...strokeStartData.current]
          );
        } else if (currentShape === "rope") {
          targetLazyPos.current = coords;
          
          if (ropeState.phase === "curving") {
            setRopeState(prev => ({ ...prev, control: coords }));
            newLayerData = drawRope(
              ropeState.start!.x,
              ropeState.start!.y,
              coords.x,
              coords.y,
              ropeState.end!.x,
              ropeState.end!.y,
              colorToUse,
              sizeToUse,
              [...strokeStartData.current!]
            );
          }
        }
        if (newLayerData) {
          activeStrokeFrames.current[currentFrame].layers[currentLayer].data = newLayerData;
          scheduleDrawToCanvas(activeStrokeFrames.current, currentFrame);
        }
      }
    } else if (currentTool === "gradient") {
      if (activeStrokeFrames.current && startPos.current && strokeStartData.current) {
        lastPos.current = coords;
        const newLayerData = drawDitherGradient(
          startPos.current.x,
          startPos.current.y,
          coords.x,
          coords.y,
          colorToUse,
          sizeToUse,
          [...strokeStartData.current]
        );
        activeStrokeFrames.current[currentFrame].layers[currentLayer].data = newLayerData;
        scheduleDrawToCanvas(activeStrokeFrames.current, currentFrame);
      }
    } else if (currentTool === "contour-fill") {
      if (activeStrokeFrames.current && strokeStartData.current) {
        strokePixels.current.push({ x: coords.x, y: coords.y });
        const newLayerData = drawContourFill(
          strokePixels.current,
          colorToUse,
          sizeToUse,
          [...strokeStartData.current]
        );
        activeStrokeFrames.current[currentFrame].layers[currentLayer].data = newLayerData;
        scheduleDrawToCanvas(activeStrokeFrames.current, currentFrame);
      }
    }
  };

  const handlePointerUp = () => {
    if (longPressToolTimer.current) {
      clearTimeout(longPressToolTimer.current);
      longPressToolTimer.current = null;
      longPressStartPos.current = null;
    }
    if (showFloatingToolSwitcher) {
      if (hoveredQuickTool && hoveredQuickTool !== currentTool) {
        selectTool(hoveredQuickTool);
      }
      setShowFloatingToolSwitcher(false);
      setHoveredQuickTool(null);
      return;
    }

    if (ropeTimer.current) {
      clearTimeout(ropeTimer.current);
      ropeTimer.current = null;
    }
    setRopeState({ phase: "idle", start: null, end: null, control: null });

    if (currentTool === "text") {
      isDraggingText.current = false;
    }
    if (currentTool === "picker") {
      if (pickerPreviewState) {
        selectTool("pencil");
      }
      setPickerPreviewState(null);
    }
    if (currentTool === "select" && (selectionAction || selectionActionRef.current)) {
      const activeAction = selectionAction || selectionActionRef.current;
      if (activeAction === "create" && selectType === "lasso") {
        if (lassoPoints.length > 2) {
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          if (ctx) {
            ctx.fillStyle = "black";
            ctx.fillRect(0, 0, width, height);
            ctx.fillStyle = "white";
            ctx.beginPath();
            ctx.moveTo(lassoPoints[0].x + 0.5, lassoPoints[0].y + 0.5);
            for (let i = 1; i < lassoPoints.length; i++) {
              ctx.lineTo(lassoPoints[i].x + 0.5, lassoPoints[i].y + 0.5);
            }
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "white";
            ctx.lineWidth = 1;
            ctx.stroke();

            const imgData = ctx.getImageData(0, 0, width, height).data;
            const newMask = new Array(width * height).fill(false);
            for (let i = 0; i < width * height; i++) {
              if (imgData[i * 4] > 64) {
                newMask[i] = true;
              }
            }

            const base = prevSelectionMaskRef.current;
            let finalMask = newMask;
            if (base && selectMode === "add") {
              finalMask = base.map((v, i) => v || newMask[i]);
            } else if (base && selectMode === "subtract") {
              finalMask = base.map((v, i) => v && !newMask[i]);
            }
            setSelectionMask(finalMask.some(Boolean) ? finalMask : null);
          }
        }
        setLassoPoints([]);
      } else if (activeAction === "create" && selectType === "rect") {
        if (selectionMask && !selectionMask.some(Boolean)) {
          setSelectionMask(null);
        }
      }

      prevSelectionMaskRef.current = null;
      setSelectionAction(null);
      selectionActionRef.current = null;
      setSelectionStart(null);
      return;
    }

    if (!isDrawing.current) return;
    flushScheduledDraw();
    lastMovePixelRef.current = null;
    isDrawing.current = false;

    // Release pointer capture
    try { (document.querySelector('#main-drawing-canvas') as HTMLElement)?.releasePointerCapture?.(0); } catch {}

    // Commit only the current frame's current layer (not ALL frames)
    // Fill/erase-fill already committed in handlePointerDown via updateCurrentLayer
    if (activeStrokeFrames.current && currentTool !== "fill" && currentTool !== "erase-fill") {
      let finalLayerData = activeStrokeFrames.current[currentFrame]?.layers?.[currentLayer]?.data;

      // AI Perfect Stroke Analysis
      if (perfectStrokeEnabled && currentTool === "pencil" && strokePixels.current.length > 10 && strokeStartData.current) {
        const points = strokePixels.current;
        const x0 = points[0].x, y0 = points[0].y;
        const xn = points[points.length-1].x, yn = points[points.length-1].y;
        
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        let totalPathLength = 0;
        for (let i = 0; i < points.length; i++) {
          const p = points[i];
          if (p.x < minX) minX = p.x;
          if (p.x > maxX) maxX = p.x;
          if (p.y < minY) minY = p.y;
          if (p.y > maxY) maxY = p.y;
          if (i > 0) {
            totalPathLength += Math.hypot(p.x - points[i-1].x, p.y - points[i-1].y);
          }
        }
        
        const width = maxX - minX;
        const height = maxY - minY;
        const diag = Math.max(Math.hypot(width, height), 1);
        
        const distStartEnd = Math.hypot(xn - x0, yn - y0);
        // A shape is closed if start and end are close relative to bounding box size or just very close in pixels
        const isClosed = distStartEnd < diag * 0.3 || distStartEnd < 20;

        let bestShape = "none";
        let lowestError = Infinity;
        let shapeData: any = {};

        // 1. Line Check (must not be a closed shape)
        if (!isClosed && distStartEnd > diag * 0.5) {
          let lineError = 0;
          for (const p of points) {
            const d = Math.abs((yn-y0)*p.x - (xn-x0)*p.y + xn*y0 - yn*x0) / distStartEnd;
            lineError += d;
          }
          lineError /= points.length;
          const relativeLineError = lineError / diag;
          
          if (relativeLineError < 0.1) {
            lowestError = relativeLineError;
            bestShape = "line";
          }
        }

        // 2. Circle/Ellipse Check
        if (isClosed && width > 10 && height > 10) {
          const cx = minX + width / 2;
          const cy = minY + height / 2;
          const rx = width / 2;
          const ry = height / 2;
          
          let circleError = 0;
          for (const p of points) {
             const nx = (p.x - cx) / rx;
             const ny = (p.y - cy) / ry;
             const dist = Math.hypot(nx, ny);
             circleError += Math.abs(dist - 1.0) * ((rx + ry) / 2);
          }
          circleError /= points.length;
          const relativeCircleError = circleError / diag;
          
          if (relativeCircleError < 0.12 && relativeCircleError < lowestError) {
            lowestError = relativeCircleError;
            bestShape = "circle";
            shapeData = { cx, cy, rx, ry };
          }
        }

        // 3. Rectangle Check
        if (isClosed && width > 10 && height > 10) {
          let rectError = 0;
          for (const p of points) {
            const dLeft = Math.abs(p.x - minX);
            const dRight = Math.abs(p.x - maxX);
            const dTop = Math.abs(p.y - minY);
            const dBottom = Math.abs(p.y - maxY);
            rectError += Math.min(dLeft, dRight, dTop, dBottom);
          }
          rectError /= points.length;
          const relativeRectError = rectError / diag;
          
          if (relativeRectError < 0.12 && relativeRectError < lowestError) {
            lowestError = relativeRectError;
            bestShape = "rect";
          }
        }

        // 4. Triangle Check
        if (isClosed && width > 10 && height > 10) {
           let A = points[0];
           let B = points[0];
           let maxDistSq = 0;
           for (const p of points) {
              const distSq = (p.x - A.x)**2 + (p.y - A.y)**2;
              if (distSq > maxDistSq) { maxDistSq = distSq; B = p; }
           }
           let C = points[0];
           let maxLineDist = 0;
           const distAB = Math.hypot(B.x - A.x, B.y - A.y);
           if (distAB > 0) {
              for (const p of points) {
                 const d = Math.abs((B.y - A.y)*p.x - (B.x - A.x)*p.y + B.x*A.y - B.y*A.x) / distAB;
                 if (d > maxLineDist) { maxLineDist = d; C = p; }
              }
           }
           
           const distToSegment = (p1: {x:number,y:number}, p2: {x:number,y:number}, p: {x:number,y:number}) => {
              const l2 = (p1.x - p2.x)**2 + (p1.y - p2.y)**2;
              if (l2 === 0) return Math.hypot(p.x - p1.x, p.y - p1.y);
              let t = ((p.x - p1.x) * (p2.x - p1.x) + (p.y - p1.y) * (p2.y - p1.y)) / l2;
              t = Math.max(0, Math.min(1, t));
              return Math.hypot(p.x - (p1.x + t * (p2.x - p1.x)), p.y - (p1.y + t * (p2.y - p1.y)));
           };
           
           let triangleError = 0;
           for (const p of points) {
              const d1 = distToSegment(A, B, p);
              const d2 = distToSegment(B, C, p);
              const d3 = distToSegment(C, A, p);
              triangleError += Math.min(d1, d2, d3);
           }
           triangleError /= points.length;
           const relativeTriangleError = triangleError / diag;
           
           if (relativeTriangleError < 0.12 && relativeTriangleError < lowestError) {
              lowestError = relativeTriangleError;
              bestShape = "triangle";
              shapeData = { A, B, C };
           }
        }

        if (bestShape === "line") {
          let finalXn = xn;
          let finalYn = yn;
          const angle = Math.atan2(yn - y0, xn - x0) * (180 / Math.PI);
          const snappedAngle = Math.round(angle / 45) * 45;
          if (Math.abs(angle - snappedAngle) < 15) {
             const rad = snappedAngle * (Math.PI / 180);
             finalXn = Math.round(x0 + distStartEnd * Math.cos(rad));
             finalYn = Math.round(y0 + distStartEnd * Math.sin(rad));
          }
          finalLayerData = drawLine(x0, y0, finalXn, finalYn, currentColor, brushSize, [...strokeStartData.current]);
          if (window.navigator.vibrate) window.navigator.vibrate([10, 50, 10]);
        } else if (bestShape === "circle") {
          const { cx, cy, rx, ry } = shapeData;
          if (Math.abs(rx - ry) < Math.max(rx, ry) * 0.25) {
             const r = Math.round((rx + ry) / 2);
             finalLayerData = drawCircle(Math.round(cx), Math.round(cy), r, currentColor, brushSize, [...strokeStartData.current]);
          } else {
             const numSegments = 60;
             let temp = [...strokeStartData.current];
             let lastEx = cx + rx;
             let lastEy = cy;
             for (let i = 1; i <= numSegments; i++) {
                const angle = (i / numSegments) * Math.PI * 2;
                const ex = cx + rx * Math.cos(angle);
                const ey = cy + ry * Math.sin(angle);
                temp = drawLine(Math.round(lastEx), Math.round(lastEy), Math.round(ex), Math.round(ey), currentColor, brushSize, temp);
                lastEx = ex;
                lastEy = ey;
             }
             finalLayerData = temp;
          }
          if (window.navigator.vibrate) window.navigator.vibrate([10, 50, 10]);
        } else if (bestShape === "rect") {
          let finalMaxX = maxX;
          let finalMaxY = maxY;
          let finalMinX = minX;
          let finalMinY = minY;
          if (Math.abs(width - height) < Math.max(width, height) * 0.2) {
             const size = Math.max(width, height);
             const cx = minX + width / 2;
             const cy = minY + height / 2;
             finalMinX = cx - size / 2;
             finalMaxX = cx + size / 2;
             finalMinY = cy - size / 2;
             finalMaxY = cy + size / 2;
          }
          let temp = drawLine(Math.round(finalMinX), Math.round(finalMinY), Math.round(finalMaxX), Math.round(finalMinY), currentColor, brushSize, [...strokeStartData.current]);
          temp = drawLine(Math.round(finalMaxX), Math.round(finalMinY), Math.round(finalMaxX), Math.round(finalMaxY), currentColor, brushSize, temp);
          temp = drawLine(Math.round(finalMaxX), Math.round(finalMaxY), Math.round(finalMinX), Math.round(finalMaxY), currentColor, brushSize, temp);
          finalLayerData = drawLine(Math.round(finalMinX), Math.round(finalMaxY), Math.round(finalMinX), Math.round(finalMinY), currentColor, brushSize, temp);
          if (window.navigator.vibrate) window.navigator.vibrate([10, 50, 10]);
        } else if (bestShape === "triangle") {
          const { A, B, C } = shapeData;
          let temp = drawLine(Math.round(A.x), Math.round(A.y), Math.round(B.x), Math.round(B.y), currentColor, brushSize, [...strokeStartData.current]);
          temp = drawLine(Math.round(B.x), Math.round(B.y), Math.round(C.x), Math.round(C.y), currentColor, brushSize, temp);
          finalLayerData = drawLine(Math.round(C.x), Math.round(C.y), Math.round(A.x), Math.round(A.y), currentColor, brushSize, temp);
          if (window.navigator.vibrate) window.navigator.vibrate([10, 50, 10]);
        } else {
          // Fallback: Smooth the freeform curve (like an 'S' shape)
          if (points.length > 5) {
             const smoothedPoints = [];
             const windowSize = 4;
             for (let i = 0; i < points.length; i++) {
                let sumX = 0, sumY = 0, count = 0;
                for (let j = Math.max(0, i - windowSize); j <= Math.min(points.length - 1, i + windowSize); j++) {
                   sumX += points[j].x;
                   sumY += points[j].y;
                   count++;
                }
                smoothedPoints.push({ x: Math.round(sumX / count), y: Math.round(sumY / count) });
             }
             
             // Keep exact start and end to avoid shortening
             smoothedPoints[0] = points[0];
             smoothedPoints[smoothedPoints.length - 1] = points[points.length - 1];
             
             let temp = [...strokeStartData.current];
             for (let i = 1; i < smoothedPoints.length; i++) {
                temp = drawLine(smoothedPoints[i-1].x, smoothedPoints[i-1].y, smoothedPoints[i].x, smoothedPoints[i].y, currentColor, brushSize, temp);
             }
             finalLayerData = temp;
          }
        }
      }

      if (finalLayerData) {
        updateCurrentLayer(finalLayerData, true);
      }
    }

    isDrawing.current = false;
    activeStrokeFrames.current = null;
    lastPos.current = null;
    startPos.current = null;
    strokeStartData.current = null;
    strokePixels.current = [];
  };

  const restoreDeletedItem = (item: {
    id: string;
    type: "clear" | "layer" | "frame" | "undo";
    name: string;
    data: any;
    timestamp: number;
  }) => {
    saveToHistory(frames[currentFrame].layers);
    if (item.type === "clear") {
      const newFrames = [...frames];
      newFrames[currentFrame].layers[currentLayer].data = [...item.data];
      setFrames(newFrames);
    } else if (item.type === "undo") {
      const newFrames = [...frames];
      newFrames[currentFrame] = {
        ...newFrames[currentFrame],
        layers: (item.data?.layers || []).map((l: any) => ({ ...l, data: [...l.data] })),
        texts: item.data?.texts ? [...item.data.texts] : [],
      };
      setFrames(newFrames);
    } else if (item.type === "layer") {
      const newFrames = [...frames];
      newFrames[currentFrame].layers.push({
        ...item.data,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      });
      setFrames(newFrames);
      setCurrentLayer(newFrames[currentFrame].layers.length - 1);
    } else if (item.type === "frame") {
      const newFrames = [...frames];
      newFrames.push({
        ...item.data,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      });
      setFrames(newFrames);
      setCurrentFrame(newFrames.length - 1);
    }
    setDeletedHistory((prev) => prev.filter((i) => i.id !== item.id));
    setShowDeletedHistory(false);
  };

  const applyEffectToLayer = (newData: string[]) => {
    saveToHistory(frames[currentFrame].layers);
    const newFrames = [...frames];
    const currentFrameObj = { ...newFrames[currentFrame] };
    const newLayers = [...currentFrameObj.layers];
    newLayers[currentLayer] = {
      ...newLayers[currentLayer],
      data: newData
    };
    currentFrameObj.layers = newLayers;
    newFrames[currentFrame] = currentFrameObj;
    setFrames(newFrames);
    sound.playClick();
  };

  // Layer Management
  const addLayer = () => {
    const newLayer: Layer = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name: `Layer ${frames[currentFrame].layers.length + 1}`,
      data: new Array(width * height).fill(""),
      visible: true,
      locked: false,
    };
    const newFrames = [...frames];
    const newLayers = [...newFrames[currentFrame].layers];
    newLayers.splice(currentLayer + 1, 0, newLayer);
    newFrames[currentFrame].layers = newLayers;
    setFrames(newFrames);
    setCurrentLayer(currentLayer + 1);
    saveToHistory(newLayers);
  };

  const deleteLayer = (idx: number) => {
    const layers = frames[currentFrame].layers;
    if (layers.length === 1) return;

    setDeletedHistory((prev) => [
      {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        type: "layer",
        name: `Camada: ${layers[idx].name}`,
        data: { ...layers[idx] },
        timestamp: Date.now(),
      },
      ...prev,
    ]);

    const newFrames = [...frames];
    const newLayers = layers.filter((_, i) => i !== idx);
    newFrames[currentFrame].layers = newLayers;
    setFrames(newFrames);
    if (currentLayer >= newLayers.length) {
      setCurrentLayer(newLayers.length - 1);
    } else if (currentLayer === idx && idx > 0) {
      setCurrentLayer(idx - 1);
    }
    saveToHistory(newLayers);
  };

  const toggleLayerVisibility = (idx: number) => {
    const newFrames = [...frames];
    const newLayers = [...newFrames[currentFrame].layers];
    newLayers[idx] = { ...newLayers[idx], visible: !newLayers[idx].visible };
    newFrames[currentFrame].layers = newLayers;
    setFrames(newFrames);
    saveToHistory(newLayers);
  };

  const toggleLayerLock = (idx: number) => {
    const newFrames = [...frames];
    const newLayers = [...newFrames[currentFrame].layers];
    newLayers[idx] = { ...newLayers[idx], locked: !newLayers[idx].locked };
    newFrames[currentFrame].layers = newLayers;
    setFrames(newFrames);
    saveToHistory(newLayers);
  };

  const toggleLayerAlphaLock = (idx: number) => {
    const newFrames = [...frames];
    const newLayers = [...newFrames[currentFrame].layers];
    newLayers[idx] = {
      ...newLayers[idx],
      alphaLock: !newLayers[idx].alphaLock,
    };
    newFrames[currentFrame].layers = newLayers;
    setFrames(newFrames);
    saveToHistory(newLayers);
  };

  const updateLayerOpacity = (idx: number, opacity: number) => {
    const newFrames = [...frames];
    const newLayers = [...newFrames[currentFrame].layers];
    newLayers[idx] = { ...newLayers[idx], opacity };
    newFrames[currentFrame].layers = newLayers;
    setFrames(newFrames);
    saveToHistory(newLayers);
  };

  const mergeLayerDown = (idx: number) => {
    if (idx === 0) return;
    const frame = frames[currentFrame];
    const topLayer = frame.layers[idx];
    const bottomLayer = frame.layers[idx - 1];

    const newData = [...bottomLayer.data];
    for (let i = 0; i < topLayer.data.length; i++) {
      if (topLayer.data[i]) {
        newData[i] = topLayer.data[i];
      }
    }

    const newLayers = [...frame.layers];
    newLayers[idx - 1] = { ...bottomLayer, data: newData };
    newLayers.splice(idx, 1);

    const newFrames = [...frames];
    newFrames[currentFrame] = { ...frame, layers: newLayers };
    setFrames(newFrames);

    if (currentLayer >= newLayers.length) {
      setCurrentLayer(newLayers.length - 1);
    } else if (currentLayer === idx) {
      setCurrentLayer(idx - 1);
    }
    saveToHistory(newLayers);
  };

  const duplicateLayer = (idx: number) => {
    const frame = frames[currentFrame];
    const layerToDuplicate = frame.layers[idx];
    const newLayer: Layer = {
      ...layerToDuplicate,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name: `${layerToDuplicate.name} (Cópia)`,
      data: [...layerToDuplicate.data],
    };

    const newLayers = [...frame.layers];
    newLayers.splice(idx + 1, 0, newLayer);

    const newFrames = [...frames];
    newFrames[currentFrame] = { ...frame, layers: newLayers };
    setFrames(newFrames);
    setCurrentLayer(idx + 1);
    triggerLayerFlash(newLayer.id);
    saveToHistory(newLayers);
    sound.playClick();
  };

  const renameLayer = (idx: number, newName: string) => {
    const newFrames = [...frames];
    const newLayers = [...newFrames[currentFrame].layers];
    newLayers[idx] = { ...newLayers[idx], name: newName };
    newFrames[currentFrame].layers = newLayers;
    setFrames(newFrames);
    saveToHistory(newLayers);
  };

  const handleRenameLayer = (idx: number) => {
    const layer = frames[currentFrame].layers[idx];
    const value = prompt("Nome da camada:", layer.name);
    if (value !== null) {
      renameLayer(idx, value.trim());
    }
  };

  const handleRenameSubmit = (idx: number, value: string) => {
    if (value.trim()) {
      renameLayer(idx, value.trim());
    }
    setRenamingLayerId(null);
    setRenamingValue("");
    sound.playClick();
  };

  const reorderLayers = (newLayers: Layer[]) => {
    const newFrames = [...frames];
    newFrames[currentFrame].layers = newLayers;
    setFrames(newFrames);

    // Find the new index of the currently selected layer
    const currentLayerId = frames[currentFrame].layers[currentLayer]?.id;
    if (!currentLayerId) {
      setCurrentLayer(0);
      saveToHistory(newLayers);
      return;
    }

    const newCurrentLayerIndex = newLayers.findIndex(
      (l) => l.id === currentLayerId
    );
    if (newCurrentLayerIndex !== -1) {
      setCurrentLayer(newCurrentLayerIndex);
    }

    saveToHistory(newLayers);
  };

  const moveLayer = (idx: number, direction: "up" | "down") => {
    const frame = frames[currentFrame];
    const newLayers = [...frame.layers];
    const targetIdx = direction === "up" ? idx + 1 : idx - 1;
    if (targetIdx < 0 || targetIdx >= newLayers.length) return;

    [newLayers[idx], newLayers[targetIdx]] = [
      newLayers[targetIdx],
      newLayers[idx],
    ];

    const newFrames = [...frames];
    newFrames[currentFrame] = { ...frame, layers: newLayers };
    setFrames(newFrames);
    setCurrentLayer(targetIdx);
    saveToHistory(newLayers);
    sound.playClick();
  };

  const moveToLimit = (idx: number, limit: "top" | "bottom") => {
    const frame = frames[currentFrame];
    const newLayers = [...frame.layers];
    const layer = newLayers.splice(idx, 1)[0];

    if (limit === "top") {
      newLayers.push(layer);
    } else {
      newLayers.unshift(layer);
    }

    const newFrames = [...frames];
    newFrames[currentFrame] = { ...frame, layers: newLayers };
    setFrames(newFrames);
    setCurrentLayer(limit === "top" ? newLayers.length - 1 : 0);
    saveToHistory(newLayers);
    sound.playClick();
  };

  const reorderFrames = (newOrder: Frame[]) => {
    const currentFrameId = frames[currentFrame].id;
    setFrames(newOrder);
    const newCurrentFrameIndex = newOrder.findIndex(
      (f) => f.id === currentFrameId
    );
    if (newCurrentFrameIndex !== -1) {
      setCurrentFrame(newCurrentFrameIndex);
    }
  };

  const moveLayerUp = (idx: number) => {
    const layers = frames[currentFrame].layers;
    if (idx === layers.length - 1) return;
    const newFrames = [...frames];
    const newLayers = [...layers];
    [newLayers[idx], newLayers[idx + 1]] = [newLayers[idx + 1], newLayers[idx]];
    newFrames[currentFrame].layers = newLayers;
    setFrames(newFrames);
    setCurrentLayer(idx + 1);
    saveToHistory(newLayers);
  };

  const moveLayerDown = (idx: number) => {
    if (idx === 0) return;
    const newFrames = [...frames];
    const newLayers = [...frames[currentFrame].layers];
    [newLayers[idx], newLayers[idx - 1]] = [newLayers[idx - 1], newLayers[idx]];
    newFrames[currentFrame].layers = newLayers;
    setFrames(newFrames);
    setCurrentLayer(idx - 1);
    saveToHistory(newLayers);
  };

  // Frame Management

  const duplicateFrame = () => {
    const currFrame = frames[currentFrame];
    const newFrame: Frame = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      layers: currFrame.layers.map((l) => ({
        ...l,
        data: [...l.data],
        id:
          Date.now().toString() +
          Math.random().toString(36).substr(2, 9) +
          Math.random(),
      })),
    };
    setFrames([...frames, newFrame]);
    setCurrentFrame(frames.length);
  };

  const deleteFrame = (idx: number) => {
    const frameToDelete = frames[idx];
    setDeletedHistory((prev) => [
      {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        type: "frame",
        name: `Quadro ${idx + 1}`,
        data: { ...frameToDelete },
        timestamp: Date.now(),
      },
      ...prev,
    ]);

    setDeletedFrame({ frame: frameToDelete, index: idx });
    setTimeout(() => setDeletedFrame(null), 5000);

    if (frames.length === 1) {
      const newFrame: Frame = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        layers: [
          {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            name: "Layer 1",
            data: new Array(width * height).fill(""),
            visible: true,
          },
        ],
      };
      setFrames([newFrame]);
      setCurrentFrame(0);
      setCurrentLayer(0);
      return;
    }
    const newFrames = frames.filter((_, i) => i !== idx);
    setFrames(newFrames);
    if (currentFrame >= newFrames.length) {
      setCurrentFrame(newFrames.length - 1);
    }
  };

  const restoreDeletedFrame = () => {
    if (!deletedFrame) return;
    const newFrames = [...frames];
    newFrames.splice(deletedFrame.index, 0, deletedFrame.frame);
    setFrames(newFrames);
    setCurrentFrame(deletedFrame.index);
    setDeletedFrame(null);
  };

  const moveFrameLeft = (idx: number) => {
    if (idx === 0) return;
    const newFrames = [...frames];
    [newFrames[idx], newFrames[idx - 1]] = [newFrames[idx - 1], newFrames[idx]];
    setFrames(newFrames);
    if (currentFrame === idx) setCurrentFrame(idx - 1);
    else if (currentFrame === idx - 1) setCurrentFrame(idx);
  };

  const moveFrameRight = (idx: number) => {
    if (idx === frames.length - 1) return;
    const newFrames = [...frames];
    [newFrames[idx], newFrames[idx + 1]] = [newFrames[idx + 1], newFrames[idx]];
    setFrames(newFrames);
    if (currentFrame === idx) setCurrentFrame(idx + 1);
    else if (currentFrame === idx + 1) setCurrentFrame(idx);
  };

  // Share
  const generateShareCanvas = (shouldWatermark = true): HTMLCanvasElement => {
    const scale = Math.max(10, Math.ceil(1080 / height));
    const canvas = document.createElement("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;

    if (!transparentBackground) {
      ctx.fillStyle = canvasBackgroundColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    const frame = frames[currentFrame];
    frame.layers.forEach((layer) => {
      if (!layer.visible) return;
      for (let y2 = 0; y2 < height; y2++) {
        for (let x2 = 0; x2 < width; x2++) {
          const color = layer.data[y2 * width + x2];
          if (color) {
            ctx.fillStyle = color;
            ctx.fillRect(x2 * scale, y2 * scale, scale, scale);
          }
        }
      }
    });

    frame.texts?.forEach((t) => {
      ctx.font = `${t.italic ? "italic " : ""}${t.bold ? "bold " : ""}${
        t.size * scale
      }px ${t.font}`;
      ctx.fillStyle = t.color;
      ctx.textBaseline = "top";
      ctx.fillText(t.text, t.x * scale, t.y * scale);
    });

    if (shouldWatermark) {
      // Small corner pill watermark
      const fontSize = Math.max(9, Math.floor(canvas.height * 0.018));
      const pad = fontSize * 0.5;
      const wmText = "DragonArt";
      ctx.save();
      ctx.font = `bold ${fontSize}px Inter, -apple-system, sans-serif`;
      const metrics = ctx.measureText(wmText);
      const rectW = metrics.width + pad * 2;
      const rectH = fontSize + pad;
      const margin = fontSize * 0.4;
      const rx = canvas.width - rectW - margin;
      const ry = canvas.height - rectH - margin;
      const r = Math.max(4, fontSize * 0.4);

      ctx.globalAlpha = 0.3;
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.moveTo(rx + r, ry);
      ctx.lineTo(rx + rectW - r, ry);
      ctx.quadraticCurveTo(rx + rectW, ry, rx + rectW, ry + r);
      ctx.lineTo(rx + rectW, ry + rectH - r);
      ctx.quadraticCurveTo(rx + rectW, ry + rectH, rx + rectW - r, ry + rectH);
      ctx.lineTo(rx + r, ry + rectH);
      ctx.quadraticCurveTo(rx, ry + rectH, rx, ry + rectH - r);
      ctx.lineTo(rx, ry + r);
      ctx.quadraticCurveTo(rx, ry, rx + r, ry);
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = 0.55;
      ctx.fillStyle = "#ffffff";
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillText(wmText, rx + pad, ry + rectH / 2);
      ctx.restore();
    }

    return canvas;
  };

  const exportSeamlessTexture = (multiplier: number = 3) => {
    sound.playClick();
    if (!canvasRef.current) return;

    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = width * multiplier;
    exportCanvas.height = height * multiplier;
    const ctx = exportCanvas.getContext("2d");
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;
    (ctx as any).webkitImageSmoothingEnabled = false;
    (ctx as any).mozImageSmoothingEnabled = false;
    (ctx as any).msImageSmoothingEnabled = false;

    if (!transparentBackground) {
      ctx.fillStyle = canvasBackgroundColor;
      ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    }

    for (let gx = 0; gx < multiplier; gx++) {
      for (let gy = 0; gy < multiplier; gy++) {
        ctx.drawImage(canvasRef.current, gx * width, gy * height, width, height);
      }
    }

    const link = document.createElement("a");
    link.download = `textura_continua_${multiplier}x${multiplier}_${exportCanvas.width}x${exportCanvas.height}.png`;
    link.href = exportCanvas.toDataURL("image/png");
    link.click();

    if (window.navigator.vibrate) window.navigator.vibrate(20);
    Toast.show({ text: `Textura ${multiplier}x${multiplier} exportada em alta qualidade!` });
  };

  const shareArt = async (method: "native" | "clipboard" | "download") => {
    setShareStatus("generating");
    const useJpeg = !transparentBackground;
    const mimeType = useJpeg ? "image/jpeg" : "image/png";
    const ext = useJpeg ? "jpg" : "png";
    try {
      const canvas = generateShareCanvas(true);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) =>
            b ? resolve(b) : reject(new Error("Failed to generate image")),
          mimeType,
          useJpeg ? 0.95 : undefined
        );
      });
      const file = new File([blob], `${config.name}.${ext}`, {
        type: mimeType,
      });

      if (method === "native" && navigator.share) {
        await navigator.share({
          title: `${config.name} - DragonArt`,
          text: "Olha minha pixel art feita no DragonArt! \uD83D\uDC09\uD83C\uDFA8",
          files: [file],
        });
        setShareStatus("success");
      } else if (method === "clipboard") {
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ [mimeType]: blob }),
          ]);
          setShareStatus("success");
        } catch {
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.download = `${config.name}.${ext}`;
          link.href = url;
          link.click();
          URL.revokeObjectURL(url);
          setShareStatus("success");
        }
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.download = `${config.name}.${ext}`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
        setShareStatus("success");
      }

      setTimeout(() => setShareStatus("idle"), 2500);
    } catch (e: any) {
      if (e?.name !== "AbortError") {
        setShareStatus("error");
        setTimeout(() => setShareStatus("idle"), 2500);
      } else {
        setShareStatus("idle");
      }
    }
  };

  // Export
  const exportImage = async () => {
    const canvas = document.createElement("canvas");
    const scale = getExportScale(exportResolution);
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    if (!transparentBackground) {
      ctx.fillStyle = canvasBackgroundColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    const frame = frames[currentFrame];
    frame.layers.forEach((layer) => {
      if (!layer.visible) return;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const color = layer.data[y * width + x];
          if (color) {
            ctx.fillStyle = color;
            ctx.fillRect(x * scale, y * scale, scale, scale);
          }
        }
      }
    });

    frame.texts?.forEach((t) => {
      const fontStyle = `${t.italic ? "italic " : ""}${t.bold ? "bold " : ""}${
        t.size * scale
      }px ${t.font}`;
      ctx.font = fontStyle;
      ctx.fillStyle = t.color;
      ctx.textBaseline = "top";
      ctx.fillText(t.text, t.x * scale, t.y * scale);
    });

    const useJpeg = !transparentBackground;
    const ext = useJpeg ? "jpg" : "png";
    const mimeType = useJpeg ? "image/jpeg" : "image/png";
    const fileName = `${config.name}-frame-${
      currentFrame + 1
    }-${exportResolution}.${ext}`;
    const dataUrl = canvas.toDataURL(mimeType, useJpeg ? 0.95 : undefined);

    if (Capacitor.isNativePlatform()) {
      await saveToNativeGallery(dataUrl.split(",")[1], fileName);
    } else {
      const link = document.createElement("a");
      link.download = fileName;
      link.href = dataUrl;
      link.click();
    }

    setShowExportModal(false);
    showSaveToast(`📸 Imagem salva como ${ext.toUpperCase()} na galeria Dragon Art!`);
  };

  const exportSpriteSheet = async () => {
    const canvas = document.createElement("canvas");
    const scale = getExportScale(exportResolution);
    canvas.width = width * scale * frames.length;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    if (!transparentBackground) {
      ctx.fillStyle = canvasBackgroundColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    frames.forEach((frame, index) => {
      const offsetX = index * width * scale;
      frame.layers.forEach((layer) => {
        if (!layer.visible) return;
        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            const color = layer.data[y * width + x];
            if (color) {
              ctx.fillStyle = color;
              ctx.fillRect(offsetX + x * scale, y * scale, scale, scale);
            }
          }
        }
      });

      frame.texts?.forEach((t) => {
        const fontStyle = `${t.italic ? "italic " : ""}${
          t.bold ? "bold " : ""
        }${t.size * scale}px ${t.font}`;
        ctx.font = fontStyle;
        ctx.fillStyle = t.color;
        ctx.textBaseline = "top";
        ctx.fillText(t.text, offsetX + t.x * scale, t.y * scale);
      });
    });

    const useJpeg = !transparentBackground;
    const ext = useJpeg ? "jpg" : "png";
    const mimeType = useJpeg ? "image/jpeg" : "image/png";
    const fileName = `${config.name}-spritesheet-${exportResolution}.${ext}`;
    const dataUrl = canvas.toDataURL(mimeType, useJpeg ? 0.95 : undefined);

    if (Capacitor.isNativePlatform()) {
      await saveToNativeGallery(dataUrl.split(",")[1], fileName);
    } else {
      const link = document.createElement("a");
      link.download = fileName;
      link.href = dataUrl;
      link.click();
    }

    setShowExportModal(false);
    showSaveToast(`🎞️ Sprite Sheet salva como ${ext.toUpperCase()} na galeria Dragon Art!`);
  };

  const exportGif = async () => {
    if (frames.length === 0) return;
    setIsExporting(true);
    
    try {
      const scale = getExportScale(exportResolution);
      const gif = new GIF({
        workers: 2,
        quality: 10,
        workerScript: 'gif.worker.js',
        width: width * scale,
        height: height * scale,
        transparent: transparentBackground ? "rgba(0,0,0,0)" : null,
        background: canvasBackgroundColor
      });

      const delay = 1000 / fps;

      // Only need to render 1 loop for a GIF, as GIFs loop infinitely by default
      for (let i = 0; i < frames.length; i++) {
        const canvas = document.createElement("canvas");
        canvas.width = width * scale;
        canvas.height = height * scale;
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;
        
        ctx.imageSmoothingEnabled = false;

        if (!transparentBackground) {
          ctx.fillStyle = canvasBackgroundColor;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
        
        const frame = frames[i];
        frame.layers.forEach((layer) => {
          if (!layer.visible) return;
          for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
              const color = layer.data[y * width + x];
              if (color) {
                ctx.fillStyle = color;
                ctx.fillRect(x * scale, y * scale, scale, scale);
              }
            }
          }
        });

        frame.texts?.forEach((t) => {
          const fontStyle = `${t.italic ? "italic " : ""}${
            t.bold ? "bold " : ""
          }${t.size * scale}px ${t.font}`;
          ctx.font = fontStyle;
          ctx.fillStyle = t.color;
          ctx.textBaseline = "top";
          ctx.fillText(t.text, t.x * scale, t.y * scale);
        });

        gif.addFrame(canvas, { delay: delay });
      }

      gif.on('finished', async (blob: Blob) => {
        const fileName = `${config.name}-animation-${exportResolution}.gif`;

        if (Capacitor.isNativePlatform()) {
          const base64 = await blobToBase64(blob);
          await saveToNativeGallery(base64, fileName, true);
        } else {
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = fileName;
          a.click();
          URL.revokeObjectURL(url);
        }

        setIsExporting(false);
        setShowExportModal(false);
        showSaveToast("🎬 GIF animado salvo na galeria!");
      });

      gif.render();
    } catch (err) {
      console.error("GIF export failed", err);
      setIsExporting(false);
      showSaveToast("❌ Erro ao exportar GIF.");
    }
  };

  const activePalette =
    customPalettes.find((p) => p.id === activePaletteId) || customPalettes[0];
  const createNewPalette = () => {
    const name = prompt("Enter palette name:");
    if (name) {
      const newPalette = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name,
        colors: [currentColor],
      };
      setCustomPalettes([...customPalettes, newPalette]);
      setActivePaletteId(newPalette.id);
    }
  };
  const addColorToPalette = () => {
    sound.playClick();
    setCustomPalettes(
      customPalettes.map((p) => {
        if (p.id === activePaletteId) {
          const customColors = p.customColors || [];
          if (
            !customColors.find(
              (c) => c.hex.toLowerCase() === currentColor.toLowerCase()
            )
          ) {
            return {
              ...p,
              customColors: [
                ...customColors,
                { hex: currentColor, name: currentColor.toUpperCase() },
              ],
            };
          }
        }
        return p;
      })
    );
  };

  const removeColorFromPalette = (colorHex: string) => {
    sound.playClick();
    setCustomPalettes(
      customPalettes.map((p) => {
        if (p.id === activePaletteId) {
          return {
            ...p,
            customColors: (p.customColors || []).filter(
              (c) => c.hex.toLowerCase() !== colorHex.toLowerCase()
            ),
          };
        }
        return p;
      })
    );
  };

  const [activeSizeSlider, setActiveSizeSlider] = useState<
    "pencil" | "eraser" | null
  >(null);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const isGridLongPress = useRef(false);
  const [activeBrushCategory, setActiveBrushCategory] = useState("Favoritos");
  const [favoriteBrushes, setFavoriteBrushes] = useState<BrushType[]>([
    "solid-square",
    "soft",
  ]);



  const convertPhotoUrlToCurrentLayer = (src: string) => {
    const img = new Image();
    img.onload = () => {
      const layer = frames[currentFrame]?.layers[currentLayer];
      if (!layer || layer.locked) return;
      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const ctx = off.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      const scaleFit = Math.min(width / img.width, height / img.height);
      const dw = Math.max(1, Math.round(img.width * scaleFit));
      const dh = Math.max(1, Math.round(img.height * scaleFit));
      const dx = Math.floor((width - dw) / 2);
      const dy = Math.floor((height - dh) / 2);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "medium";
      ctx.drawImage(img, dx, dy, dw, dh);
      const imgData = ctx.getImageData(0, 0, width, height).data;
      const nextData = [...layer.data];
      for (let i = 0; i < width * height; i++) {
        const a = imgData[i * 4 + 3];
        if (a >= 40) {
          const r = imgData[i * 4].toString(16).padStart(2, "0");
          const g = imgData[i * 4 + 1].toString(16).padStart(2, "0");
          const b = imgData[i * 4 + 2].toString(16).padStart(2, "0");
          nextData[i] = `#${r}${g}${b}`;
        }
      }
      updateCurrentLayer(nextData, true);
      sound.playAction();
      showSaveToast("🖼️ Foto aplicada na camada atual!");
    };
    img.src = src;
  };

  const handleImportPhotoToCanvas = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === "string") {
        convertPhotoUrlToCurrentLayer(event.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleImportReference = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === "string") {
        const img = new Image();
        img.onload = () => {
          // Optimize oversized photos while keeping crisp HD clarity
          let finalUrl = event.target!.result as string;
          const maxTex = 1024;
          if (img.width > maxTex || img.height > maxTex) {
            const ratioTex = Math.min(maxTex / img.width, maxTex / img.height);
            const tw = Math.max(1, Math.round(img.width * ratioTex));
            const th = Math.max(1, Math.round(img.height * ratioTex));
            const c = document.createElement("canvas");
            c.width = tw;
            c.height = th;
            const cctx = c.getContext("2d");
            if (cctx) {
              cctx.imageSmoothingEnabled = true;
              cctx.imageSmoothingQuality = "high";
              cctx.drawImage(img, 0, 0, tw, th);
              finalUrl = c.toDataURL("image/png");
            }
          }

          const parentRect = canvasRef.current?.parentElement?.getBoundingClientRect();
          const sheetW = parentRect ? parentRect.width / Math.max(0.2, zoom) : 240;
          const sheetH = parentRect ? parentRect.height / Math.max(0.2, zoom) : 240;
          const maxDim = Math.max(160, Math.min(sheetW, sheetH) * 0.85);

          let w = img.width;
          let h = img.height;
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);

          const newRef = {
            id: Date.now().toString(),
            url: finalUrl,
            x: Math.round((sheetW - w) / 2),
            y: Math.round((sheetH - h) / 2),
            width: w,
            height: h,
            opacity: 0.55,
            visible: true,
            selected: true,
            aboveCanvas: true,
          };

          setReferenceImages(prev => [
            ...prev.map(r => ({ ...r, selected: false })),
            newRef
          ]);
          sound.playClick();
        };
        img.src = event.target.result;
      }
    };
    reader.readAsDataURL(file);
  };

  if (!frames[currentFrame]) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black text-white font-bold z-[9999]">
        Carregando...
      </div>
    );
  }

  const mainEditorContent = (
    <>
      {/* Background image layer with blur/brightness */}
      {(appBackground.startsWith('/') || appBackground.startsWith('data:') || appBackground.startsWith('blob:') || appBackground.startsWith('http')) && (
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            backgroundImage: `url("${appBackground}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            filter: bgBlur > 0 ? `blur(${bgBlur}px) brightness(${bgBrightness})` : `brightness(${bgBrightness})`,
            transform: 'translateZ(0)'
          }}
        />
      )}

      {/* Top Bar Component */}
      {!isPreviewMode && !desktopMode ? (
        <TopBar
          shortcuts={shortcuts}
          activePanel={activePanel}
          togglePanel={togglePanel}
          handleUndo={handleUndo}
          handleRedo={handleRedo}
          uiVisible={uiVisible}
          setUiVisible={setUiVisible}
          showGrid={showGrid}
          setShowGrid={setShowGrid}
          showGridSettings={showGridSettings}
          setShowGridSettings={setShowGridSettings}
          gridSize={gridSize}
          setGridSize={setGridSize}
          gridOpacity={gridOpacity}
          setGridOpacity={setGridOpacity}
          isGridLongPress={isGridLongPress}
          longPressTimer={longPressTimer}
          handleToolPointerUp={handleToolPointerUp}
          setShowTutorials={setShowTutorials}
          referenceImages={referenceImages}
          setReferenceImages={setReferenceImages}
          handleImportReference={handleImportReference}
          onImportPhotoToCanvas={handleImportPhotoToCanvas}
          onConvertRefToCanvas={convertPhotoUrlToCurrentLayer}
          uiScale={uiScale}
          isPlaying={isPlaying}
          setIsPlaying={setIsPlaying}
          is3D={is3D}
          setIs3D={setIs3D}
          show3DSettings={show3DSettings}
          setShow3DSettings={setShow3DSettings}
          rotation={rotation}
          setRotation={setRotation}
          rotationX={rotationX}
          setRotationX={setRotationX}
          rotationY={rotationY}
          setRotationY={setRotationY}
          autoRotate3D={autoRotate3D}
          setAutoRotate3D={setAutoRotate3D}
          autoRotateSpeed={autoRotateSpeed}
          setAutoRotateSpeed={setAutoRotateSpeed}
          onBack={() => setShowSavePrompt(true)}
          showUiToggle={showUiToggle}
          gridMode={gridMode}
          setGridMode={setGridMode}
          gridOnlyOnZoom={gridOnlyOnZoom}
          setGridOnlyOnZoom={setGridOnlyOnZoom}
          sound={sound}
          guideLines={guideLines}
          setGuideLines={setGuideLines}
          showGuidePanel={showGuidePanel}
          setShowGuidePanel={setShowGuidePanel}
          guideLinesVisible={guideLinesVisible}
          setGuideLinesVisible={setGuideLinesVisible}
          guideColor={guideColor}
          setGuideColor={setGuideColor}
          guideOpacity={guideOpacity}
          setGuideOpacity={setGuideOpacity}
          guideGroups={guideGroups}
          setGuideGroups={setGuideGroups}
          deleteAllFrames={deleteAllFrames}
          showBatchActions={showBatchActions}
          setShowBatchActions={setShowBatchActions}
          toggleBatchActions={toggleBatchActions}
          onOpenAudioFx={() => setShowAudioFxModal(true)}
          audioClipsCount={audioClips.length}
          onOpenTrash={() => { sound.playClick(); setShowDeletedHistory(true); }}
          trashCount={deletedHistory.length}
          onOpenVoxel3D={() => { sound.playClick(); setShowVoxelStudioModal(true); }}
        />
      ) : isPreviewMode ? (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-black/80 backdrop-blur-md border border-white/10 rounded-full px-4 py-2 flex items-center gap-4 z-[10000] animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-white uppercase tracking-wider">Visualização PRO</span>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => { sound.playClick(); setShowUpgradeModal(true); }}
              className="px-4 py-1.5 bg-[var(--accent-color)] hover:bg-[var(--accent-hover)] text-white text-[10px] font-black rounded-full uppercase tracking-widest transition-all flex items-center gap-1 shadow-lg shadow-[var(--accent-color)]/20"
            >
              <Zap size={10} fill="currentColor" /> Comprar PRO
            </button>
            <button 
              onClick={() => { 
                sound.playClick(); 
                setIsPreviewMode(false); 
                setAppBackground(previousAppBackground);
                setCanvasBackgroundColor(previousCanvasColor);
              }}
              className="p-1.5 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white rounded-full transition-all"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ) : null}

      {/* Floating Controls Component */}
      {!isPreviewMode && !desktopMode && (
      <FloatingControls
        uiVisible={uiVisible}
        symmetryX={symmetryX}
        setSymmetryX={setSymmetryX}
        symmetryY={symmetryY}
        setSymmetryY={setSymmetryY}
        symmetryDiag1={symmetryDiag1}
        setSymmetryDiag1={setSymmetryDiag1}
        symmetryDiag2={symmetryDiag2}
        setSymmetryDiag2={setSymmetryDiag2}
        primarySymmetry={primarySymmetry}
        setPrimarySymmetry={setPrimarySymmetry}
        showSymmetryMenu={showSymmetryMenu}
        setShowSymmetryMenu={setShowSymmetryMenu}
        handleZoomIn={handleZoomIn}
        handleZoomOut={handleZoomOut}
        handleResetView={handleResetView}
        shortcuts={shortcuts}
        currentTool={currentTool}
        selectTool={selectTool}
        clearCurrentLayer={clearCurrentLayer}
        isTrashLongPress={isTrashLongPress}
        trashLongPressTimer={trashLongPressTimer}
        setShowDeletedHistory={setShowDeletedHistory}
        onToggleTimelapse={() => togglePanel("timelapse")}
        isRecordingProcess={isProcessRecording}
        seamlessMode={seamlessMode}
        setSeamlessMode={setSeamlessMode}
      />
      )}

      {/* Bottom Bar Component */}
      {!isPreviewMode && !desktopMode && (
      <BottomBar
        shortcuts={shortcuts}
        currentTool={currentTool}
        selectTool={selectTool}
        activePanel={activePanel}
        togglePanel={togglePanel}
        closePanelsExceptFrames={closePanelsExceptFrames}
        handleToolPointerDown={handleToolPointerDown}
        handleToolPointerUp={handleToolPointerUp}
        currentColor={currentColor}
        savedUserColors={savedUserColors}
        currentShape={currentShape}
        setCurrentShape={setCurrentShape}
        selectType={selectType}
        setSelectType={setSelectType}
        clearCurrentLayer={clearCurrentLayer}
        isTrashLongPress={isTrashLongPress}
        trashLongPressTimer={trashLongPressTimer}
        setShowDeletedHistory={setShowDeletedHistory}
        uiVisible={uiVisible}
        isToolLongPress={isToolLongPress}
        uiScale={uiScale}
        brushSize={currentTool === "eraser" ? eraserSize : brushSize}
        setBrushSize={(val) => {
          if (currentTool === "eraser") {
            setEraserSize(val);
          } else {
            setBrushSize(val);
          }
        }}
        lightingEffect={lightingEffect}
        selectEffect={selectEffect}
        lightingIntensity={lightingIntensity}
        selectIntensity={selectIntensity}
        showLightingMenu={showLightingMenu}
        setShowLightingMenu={setShowLightingMenu}
        lightingLongPress={lightingLongPress}
        toggleBatchActions={toggleBatchActions}
        isRecording={isProcessRecording}
        onToggleTimelapse={() => togglePanel("timelapse")}
        isPro={isPro}
        setShowUpgradeModal={setShowUpgradeModal}
        seamlessMode={seamlessMode}
        setSeamlessMode={setSeamlessMode}
        brushOpacity={brushOpacity}
        setBrushOpacity={setBrushOpacity}
        sizePressureEnabled={sizePressureEnabled}
        setSizePressureEnabled={setSizePressureEnabled}
        opacityPressureEnabled={opacityPressureEnabled}
        setOpacityPressureEnabled={setOpacityPressureEnabled}
        selectMode={selectMode}
        setSelectMode={setSelectMode}
        selectionTolerance={selectionTolerance}
        setSelectionTolerance={setSelectionTolerance}
        wandContiguous={wandContiguous}
        setWandContiguous={setWandContiguous}
        hasSelection={Boolean(selection || selectionMask)}
        onSelectAll={selectAllMask}
        onInvertSelection={invertSelectionMask}
        onClearSelection={clearSelectionMask}
        onDeselect={deselectAll}
        onCopySelection={copySelection}
        onCutSelection={cutSelection}
        onPasteSelection={handlePaste}
        onFlipSelectionH={() => flipSelection(true)}
        onFlipSelectionV={() => flipSelection(false)}
        onRotateSelection={handleRotateSelection}
        onFillSelection={fillSelectionMask}
        onLiftSelection={() => liftSelectionFromMask()}
      />
      )}



      {/* Canvas Container */}
      <div
        id="canvas-container"
        className={`absolute left-0 right-0 flex items-center justify-center pointer-events-auto overflow-hidden ${
          desktopMode
            ? "inset-0"
            : uiVisible
            ? "top-16 bottom-20 landscape:top-0 landscape:bottom-0 landscape:left-12 landscape:right-14"
            : "top-0 bottom-0 landscape:left-0 landscape:right-0"
        }`}
        style={{ 
          cursor: currentTool === "fill" ? `url("data:image/svg+xml,%3Csvg width='32' height='32' viewBox='0 0 32 32' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 4L12 28L15.5 17.5L26 14L4 4Z' fill='white' stroke='black' stroke-width='2'/%3E%3Cg transform='translate(14, 14) scale(0.6)'%3E%3Cpath d='M3 7H21V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V7Z' fill='%233b82f6' stroke='black' stroke-width='2'/%3E%3Cpath d='M3 7L5 4H19L21 7' stroke='black' stroke-width='2'/%3E%3Cpath d='M8 11V17' stroke='white' stroke-width='2' stroke-linecap='round'/%3E%3C/g%3E%3C/svg%3E") 4 4, auto` : "default"
        }}
        onClick={() => {
          if (activePanel && activePanel !== "frames") setActivePanel(null);
          if (showQuickPalette) setShowQuickPalette(false);
        }}
        onWheel={(e) => {
          if (isRotateKeyPressed.current) {
            e.preventDefault();
            e.stopPropagation();
            const delta = e.deltaY > 0 ? 5 : -5;
            setRotation((r) => (r + delta + 360) % 360);
          }
        }}
        onPointerDownCapture={(e) => {
          activePointers.current.set(e.pointerId, {
            x: e.clientX,
            y: e.clientY,
          });
        }}
        onPointerDown={handlePanStart}
        onPointerMove={handlePanMove}
        onPointerUp={handlePanEnd}
        onPointerLeave={handlePanEnd}
        onPointerCancel={handlePanEnd}
      >
        <div
          className="relative"
          style={{
            width:
              width >= height
                ? "min(85vw, 55vh)"
                : `calc(min(85vw, 55vh) * ${width / height})`,
            height:
              height >= width
                ? "min(85vw, 55vh)"
                : `calc(min(85vw, 55vh) * ${height / width})`,
            aspectRatio: `${width} / ${height}`,
            transform: `perspective(1000px) translate3d(${pan.x * zoom}px, ${
              pan.y * zoom
            }px, 0) scale(${zoom}) rotate(${rotation}deg) ${is3D ? `rotateX(${rotationX}deg) rotateY(${rotationY}deg)` : ""}`,
            transformStyle: "preserve-3d",
            transformOrigin: "center",
            willChange: "transform",
            transition: (isDraggingPan || autoRotate3D) ? "none" : "transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
            backgroundColor: "transparent",
          }}
        >
          {/* Soft Ambient Shadow (Sombra Suave) */}
          <div 
            className="absolute inset-2 pointer-events-none z-[1]" 
            style={{ 
              background: "rgba(0, 0, 0, 0.35)",
              filter: "blur(16px)",
              transform: "translateY(14px) scale(0.97)",
              borderRadius: "6px",
            }} 
          />

          {/* 1. Transparency Checkerboard (Under Everything) */}
          {transparentBackground && (
            <div 
              className="absolute inset-0 z-[4]" 
              style={{ 
                backgroundImage: "conic-gradient(#ccc 90deg, #fff 90deg 180deg, #ccc 180deg 270deg, #fff 270deg)",
                backgroundSize: "16px 16px"
              }} 
            />
          )}

          {/* Seamless Tilemap Mode Preview */}
          {seamlessMode && (
            <div 
              className="absolute inset-0 pointer-events-none z-[45]"
              style={{ opacity: seamlessOpacity }}
            >
              {(() => {
                let offsets: { dx: number; dy: number }[] = [];
                if (seamlessType === '5x5') {
                  for (let x = -200; x <= 200; x += 100) {
                    for (let y = -200; y <= 200; y += 100) {
                      if (x === 0 && y === 0) continue;
                      offsets.push({ dx: x, dy: y });
                    }
                  }
                } else if (seamlessType === 'horizontal') {
                  offsets = [{ dx: -200, dy: 0 }, { dx: -100, dy: 0 }, { dx: 100, dy: 0 }, { dx: 200, dy: 0 }];
                } else if (seamlessType === 'vertical') {
                  offsets = [{ dx: 0, dy: -200 }, { dx: 0, dy: -100 }, { dx: 0, dy: 100 }, { dx: 0, dy: 200 }];
                } else {
                  // 3x3 default
                  for (let x of [-100, 0, 100]) {
                    for (let y of [-100, 0, 100]) {
                      if (x === 0 && y === 0) continue;
                      offsets.push({ dx: x, dy: y });
                    }
                  }
                }

                return offsets.map(({ dx, dy }) => (
                  <div
                    key={`seamless-${dx}-${dy}`}
                    className={`absolute inset-0 overflow-hidden ${
                      seamlessBorders ? 'border border-amber-400/40' : ''
                    }`}
                    style={{
                      transform: `translate(${dx}%, ${dy}%)`,
                      backgroundColor: transparentBackground ? 'transparent' : canvasBackgroundColor,
                    }}
                  >
                    <canvas
                      ref={(el) => {
                        if (el && canvasRef.current) {
                          const ctx = el.getContext('2d');
                          if (ctx) {
                            el.width = width;
                            el.height = height;
                            ctx.imageSmoothingEnabled = false;
                            (ctx as any).webkitImageSmoothingEnabled = false;
                            (ctx as any).mozImageSmoothingEnabled = false;
                            (ctx as any).msImageSmoothingEnabled = false;
                            ctx.clearRect(0, 0, width, height);
                            ctx.drawImage(canvasRef.current, 0, 0);
                          }
                        }
                      }}
                      className="w-full h-full object-contain image-pixelated"
                      style={{ imageRendering: "pixelated" }}
                    />
                  </div>
                ));
              })()}
            </div>
          )}

          {/* 2. Base Background Layer - For solid colors (A FOLHA) */}
          {!transparentBackground && (
            <div 
              className="absolute inset-0 z-[5]" 
              style={{ backgroundColor: canvasBackgroundColor }} 
            />
          )}

          {/* 3. Reference Images - Atrás da Folha (z-[7]) */}
          {referenceImages.map(ref => ref.visible && ref.aboveCanvas === false && (
            <div
              key={`behind-${ref.id}`}
              className="absolute pointer-events-none z-[7]"
              style={{
                left: ref.x,
                top: ref.y,
                width: ref.width,
                height: ref.height,
                opacity: ref.opacity,
              }}
            >
              <img
                src={ref.url}
                alt="Reference Behind"
                className="w-full h-full object-contain"
                style={{ 
                  transform: `scale(${ref.flipX ? -1 : 1}, ${ref.flipY ? -1 : 1})`
                }}
              />
            </div>
          ))}

          {/* 4. Professional Grid Layer - OVER BACKGROUND, UNDER DRAWING (Moved to SVG layer at z-[11]) */}

          {/* 4.5 Symmetry Guidelines (z-[40] for top rendering over canvas) */}
          {(symmetryX || symmetryY || symmetryDiag1 || symmetryDiag2) && (
            <div className="absolute inset-0 pointer-events-none z-[40] overflow-hidden mix-blend-difference">
              {symmetryX && (
                <div className="absolute top-0 bottom-0 w-[2px] bg-white opacity-60 shadow-[0_0_6px_rgba(255,255,255,0.8)] border-x border-black/20" style={{ left: '50%', transform: 'translateX(-50%)' }} />
              )}
              {symmetryY && (
                <div className="absolute left-0 right-0 h-[2px] bg-white opacity-60 shadow-[0_0_6px_rgba(255,255,255,0.8)] border-y border-black/20" style={{ top: '50%', transform: 'translateY(-50%)' }} />
              )}
              {symmetryDiag1 && (
                <div className="absolute top-1/2 left-1/2 w-[200%] h-[2px] bg-white opacity-60 shadow-[0_0_6px_rgba(255,255,255,0.8)] border-y border-black/20" style={{ transform: 'translate(-50%, -50%) rotate(45deg)', transformOrigin: 'center' }} />
              )}
              {symmetryDiag2 && (
                <div className="absolute top-1/2 left-1/2 w-[200%] h-[2px] bg-white opacity-60 shadow-[0_0_6px_rgba(255,255,255,0.8)] border-y border-black/20" style={{ transform: 'translate(-50%, -50%) rotate(-45deg)', transformOrigin: 'center' }} />
              )}
            </div>
          )}

          {/* 4.6 Perspective Guide Lines (SVG Layer, z-[41] for top rendering over canvas) */}
          {guideLinesVisible && guideLines.length > 0 && (
            <svg 
              className="absolute inset-0 pointer-events-none z-[41] w-full h-full overflow-visible"
              viewBox={`0 0 ${width} ${height}`}
            >
              {guideLines.map(guide => {
                if (guide.type === 'horizontal') {
                  const y = (guide.position / 100) * height;
                  return <line key={guide.id} x1="0" y1={y} x2={width} y2={y} stroke={guide.color} strokeWidth={0.6/zoom} opacity={guideOpacity + 0.15} />;
                }
                if (guide.type === 'vertical') {
                  const x = (guide.position / 100) * width;
                  return <line key={guide.id} x1={x} y1="0" x2={x} y2={height} stroke={guide.color} strokeWidth={0.6/zoom} opacity={guideOpacity + 0.15} />;
                }
                if (guide.type === 'angle') {
                  const originX = ((guide.originX || 50) / 100) * width;
                  const originY = ((guide.originY || 50) / 100) * height;
                  const angleRad = (guide.position * Math.PI) / 180;
                  const length = Math.max(width, height) * 2;
                  const x2 = originX + Math.cos(angleRad) * length;
                  const y2 = originY + Math.sin(angleRad) * length;
                  const x1 = originX - Math.cos(angleRad) * length;
                  const y1 = originY - Math.sin(angleRad) * length;
                  return <line key={guide.id} x1={x1} y1={y1} x2={x2} y2={y2} stroke={guide.color} strokeWidth={0.6/zoom} opacity={guideOpacity + 0.15} />;
                }
                return null;
              })}
            </svg>
          )}

          {/* 4. Professional Grid Layer (SVG Vector Overlay, z-[42] ON TOP OF THE SHEET) */}
          {showGrid && (
            <svg
              className="absolute inset-0 pointer-events-none z-[42] w-full h-full"
              style={{ opacity: gridOpacity }}
              viewBox={`0 0 ${width} ${height}`}
              preserveAspectRatio="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                {gridMode === 'checkerboard' ? (
                  <pattern
                    id="grid-pattern"
                    width={Math.max(1, gridSize) * 2}
                    height={Math.max(1, gridSize) * 2}
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width={Math.max(1, gridSize)} height={Math.max(1, gridSize)} fill="rgba(140, 140, 140, 0.4)" />
                    <rect x={Math.max(1, gridSize)} width={Math.max(1, gridSize)} height={Math.max(1, gridSize)} fill="rgba(255, 255, 255, 0.2)" />
                    <rect y={Math.max(1, gridSize)} width={Math.max(1, gridSize)} height={Math.max(1, gridSize)} fill="rgba(255, 255, 255, 0.2)" />
                    <rect x={Math.max(1, gridSize)} y={Math.max(1, gridSize)} width={Math.max(1, gridSize)} height={Math.max(1, gridSize)} fill="rgba(140, 140, 140, 0.4)" />
                    <rect width={Math.max(1, gridSize) * 2} height={Math.max(1, gridSize) * 2} fill="none" stroke="rgba(100, 100, 100, 0.5)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                  </pattern>
                ) : gridMode === 'dots' ? (
                  <pattern
                    id="grid-pattern"
                    width={Math.max(1, gridSize)}
                    height={Math.max(1, gridSize)}
                    patternUnits="userSpaceOnUse"
                  >
                    <rect x={Math.max(1, gridSize)/2 - 0.5} y={Math.max(1, gridSize)/2 - 0.5} width="1" height="1" fill="rgba(60, 60, 60, 0.9)" />
                  </pattern>
                ) : (
                  <pattern
                    id="grid-pattern"
                    width={Math.max(1, gridSize)}
                    height={Math.max(1, gridSize)}
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width={Math.max(1, gridSize)} height={Math.max(1, gridSize)} fill="none" stroke="rgba(80, 80, 80, 0.8)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                  </pattern>
                )}
              </defs>
              <rect width={width} height={height} fill="url(#grid-pattern)" />
            </svg>
          )}

          {/* 5. Main Drawing Canvas */}
          <canvas
            id="main-drawing-canvas"
            ref={canvasRef}
            width={width}
            height={height}
            className="absolute inset-0 w-full h-full pixelated touch-none z-10"
            style={{
              cursor:
                currentTool === "hand" || isSpaceDown
                  ? isDraggingPan
                    ? "grabbing"
                    : "grab"
                  : currentTool === "pencil"
                  ? `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='white' stroke='black' stroke-width='2' stroke-linecap='square' stroke-linejoin='miter'><path d='M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z'/><path d='m15 5 4 4'/></svg>") 0 24, crosshair`
                  : currentTool === "eraser" || currentTool === "erase-fill"
                  ? `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='pink' stroke='black' stroke-width='2' stroke-linecap='square' stroke-linejoin='miter'><path d='m7 21-4.3-4.3-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21'/><path d='M22 21H7'/><path d='m5 11 9 9'/></svg>") 4 18, crosshair`
                  : currentTool === "fill"
                  ? `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='white' stroke='black' stroke-width='2' stroke-linecap='square' stroke-linejoin='miter'><path d='m19 11-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2c.8.8 2 .8 2.8 0L19 11Z'/><path d='m5 2 5 5'/><path d='M2 13h15'/><path d='M22 20a2 2 0 1 1-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4Z'/></svg>") 3 19, crosshair`
                  : currentTool === "picker"
                  ? `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='white' stroke='black' stroke-width='2' stroke-linecap='square' stroke-linejoin='miter'><path d='m2 22 1-1h3l9-9'/><path d='M3 21v-3l9-9'/><path d='m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z'/></svg>") 3 22, crosshair`
                  : "crosshair",
              willChange: "auto",
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={(e) => {
              if (e.pointerType === 'pen' || (e as any).pressure > 0) {
                const coords = getPixelCoords(e);
                if (coords) setPenHoverCoords({ x: coords.x, y: coords.y, pressure: e.pressure || 0.5 });
              } else {
                setPenHoverCoords(null);
              }
              handlePointerMove(e);
            }}
            onPointerUp={(e) => {
              setPenHoverCoords(null);
              handlePointerUp();
            }}
            onPointerLeave={(e) => {
              setPenHoverCoords(null);
              if (!selectionActionRef.current && currentTool !== "select") {
                handlePointerUp();
              }
            }}
            onPointerCancel={(e) => {
              setPenHoverCoords(null);
              handlePointerUp();
            }}
            onDoubleClick={handleRedo}
            onContextMenu={(e) => e.preventDefault()}
          />

          {/* Reference Images - POR CIMA DA FOLHA (z-[200]) para desenhar por baixo sem sumir */}
          {referenceImages.map(ref => ref.visible && ref.aboveCanvas !== false && (
            <div
              key={`above-${ref.id}`}
              className="absolute pointer-events-none z-[200]"
              style={{
                left: ref.x,
                top: ref.y,
                width: ref.width,
                height: ref.height,
                opacity: ref.opacity,
              }}
            >
              <img
                src={ref.url}
                alt="Reference Above"
                className="w-full h-full object-contain"
                style={{ 
                  transform: `scale(${ref.flipX ? -1 : 1}, ${ref.flipY ? -1 : 1})`
                }}
              />
            </div>
          ))}

          {/* Indicador / Ponta do Lápis sobre a folha (diminui dinamicamente ao dar zoom para não tapar os pixels) */}
          {penHoverCoords && (() => {
            const screenTipScale = zoom <= 1 ? 1 : Math.max(0.4, 1 / Math.pow(zoom, 0.35));
            const canvasCompensatedScale = screenTipScale / Math.max(0.25, zoom);
            return (
              <div
                className="absolute pointer-events-none z-[100]"
                style={{
                  left: `${((penHoverCoords.x + 0.5) / width) * 100}%`,
                  top: `${((penHoverCoords.y + 0.5) / height) * 100}%`,
                  transform: `translate(-50%, -50%) scale(${canvasCompensatedScale})`,
                  transformOrigin: 'center center',
                }}
              >
                <div className="w-3.5 h-3.5 rounded-[3px] border-[1.5px] border-[#f0c46c] bg-[#1b120c]/55 shadow-[0_1px_2px_rgba(0,0,0,0.85)] flex items-center justify-center">
                  <div className="w-1 h-1 rounded-none bg-[#ffe29a]" />
                </div>
              </div>
            );
          })()}

          {/* Auto-select Layer Badge Overlay */}
          <AnimatePresence>
            {layerBadge && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.8 }}
                animate={{ opacity: 1, y: -20, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                className="absolute pointer-events-none z-[1000] bg-black/80 backdrop-blur-md border border-white/20 px-3 py-1.5 rounded-full shadow-2xl"
                style={{ 
                  left: `calc(50% + ${(layerBadge.x - width/2) * zoom}px)`, 
                  top: `calc(50% + ${(layerBadge.y - height/2) * zoom}px)`,
                  transform: 'translate(-50%, -100%)'
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-[var(--accent-color)] rounded-full animate-pulse" />
                  <span className="text-[10px] font-black text-white uppercase tracking-widest whitespace-nowrap">
                    {layerBadge.text}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Brush Size Indicator Overlay */}
          <AnimatePresence>
            {showBrushSizeIndicator && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                className="absolute inset-0 pointer-events-none z-50 flex items-center justify-center"
              >
                <div className="relative flex items-center justify-center w-full h-full">
                   <motion.div
                     animate={{ 
                       borderColor: ['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.7)', 'rgba(255,255,255,0.3)']
                     }}
                     transition={{ repeat: Infinity, duration: 2 }}
                     className="rounded-full border-2 shadow-[0_0_30px_rgba(0,0,0,0.5)] bg-white/5 backdrop-blur-[1px]"
                     style={{
                       width: `${(brushSize / width) * 100}%`,
                       height: `${(brushSize / height) * 100}%`,
                       maxWidth: '90%',
                       maxHeight: '90%'
                     }}
                   />
                   <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mt-12 bg-black/80 backdrop-blur-xl px-4 py-1.5 rounded-2xl border border-white/10 shadow-2xl">
                     <span className="text-white text-[10px] font-black tracking-[0.2em] uppercase">
                       {brushSize}px
                     </span>
                   </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Texts Overlay */}
          {frames[currentFrame].texts &&
            frames[currentFrame].texts.length > 0 && (
              <TextLayerOverlay
                width={width}
                height={height}
                texts={frames[currentFrame].texts}
                onTextClick={(index) => {
                  const t = frames[currentFrame].texts![index];
                  selectTool("text");
                  setActivePanel("text");
                  setTextInput(t.text);
                  setTextPos({ x: t.x, y: t.y });
                  selectColor(t.color);
                  setTextFont(t.font);
                  setTextSize(t.size);
                  setIsBold(t.bold);
                  setIsItalic(t.italic);

                  const newFrames = [...frames];
                  const currentFrameObj = { ...newFrames[currentFrame] };
                  currentFrameObj.texts = currentFrameObj.texts!.filter(
                    (_, i) => i !== index
                  );
                  newFrames[currentFrame] = currentFrameObj;
                  setFrames(newFrames);

                  setShowTextInput(true);
                  setTimeout(() => hiddenInputRef.current?.focus(), 0);
                }}
              />
            )}

          {/* Text Preview Overlay */}
          {showTextInput && textPos && (
            <div className="absolute inset-0 z-30 pointer-events-none">
              <TextPreviewCanvas
                width={width}
                height={height}
                text={textInput}
                x={textPos.x}
                y={textPos.y}
                color={currentColor}
                font={textFont}
                size={textSize}
                bold={isBold}
                italic={isItalic}
              />

              <div
                className="absolute border-2 border-dashed border-[var(--accent-color)] pointer-events-none"
                style={{
                  left: `${(textPos.x / width) * 100}%`,
                  top: `${(textPos.y / height) * 100}%`,
                  width: `${
                    (getTextMetrics(
                      textInput || " ",
                      textFont,
                      textSize,
                      isBold,
                      isItalic
                    ).width /
                      width) *
                    100
                  }%`,
                  height: `${(textSize / height) * 100}%`,
                }}
              >
                <div
                  className="absolute w-6 h-6 bg-[var(--accent-color)] rounded-full flex items-center justify-center cursor-move pointer-events-auto shadow-lg border-2 border-white"
                  style={{
                    top: -32 / zoom,
                    left: '50%',
                    transform: `translate(-50%, 0) scale(${1 / zoom})`,
                    transformOrigin: 'center bottom'
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    isDraggingText.current = true;
                    setTextDragAction(true);
                    const coords = getUnclampedPixelCoords(e);
                    if (coords) {
                      textDragOffset.current = {
                        x: coords.x - textPos.x,
                        y: coords.y - textPos.y,
                      };
                    }
                  }}
                >
                  <Move size={14} />
                </div>

                {/* Botão Confirmar Texto (Verde ✓ no canto superior esquerdo) */}
                <div
                  className="absolute w-7 h-7 bg-emerald-500 rounded-full flex items-center justify-center cursor-pointer pointer-events-auto shadow-lg border-2 border-white hover:bg-emerald-400 active:scale-95 transition-transform"
                  style={{
                    top: -14 / zoom,
                    left: -14 / zoom,
                    transform: `scale(${1 / zoom})`,
                    transformOrigin: 'top left'
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    handleAddText();
                  }}
                  title="Confirmar Texto (Enter)"
                >
                  <Check size={16} color="white" strokeWidth={3} />
                </div>

                {/* Botão Cancelar/Excluir Texto (Vermelho ✕ no canto superior direito) */}
                <div
                  className="absolute w-7 h-7 bg-red-500 rounded-full flex items-center justify-center cursor-pointer pointer-events-auto shadow-lg border-2 border-white hover:bg-red-600 active:scale-95 transition-transform"
                  style={{
                    top: -14 / zoom,
                    right: -14 / zoom,
                    transform: `scale(${1 / zoom})`,
                    transformOrigin: 'top right'
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setShowTextInput(false);
                    setTextInput("");
                    setTextPos(null);
                    hiddenInputRef.current?.blur();
                  }}
                  title="Cancelar / Apagar"
                >
                  <Trash2 size={14} color="white" />
                </div>

                {/* Botão Redimensionar Tamanho da Fonte (Inferior direito) */}
                <div
                  className="absolute w-7 h-7 bg-[#10b981] rounded-full flex items-center justify-center cursor-nwse-resize pointer-events-auto shadow-lg border-2 border-white hover:scale-110 active:scale-95 transition-transform"
                  style={{
                    bottom: -14 / zoom,
                    right: -14 / zoom,
                    transform: `scale(${1 / zoom})`,
                    transformOrigin: 'bottom right'
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setTextResizeAction({
                      x: e.clientX,
                      y: e.clientY,
                      initialSize: textSize,
                    });
                  }}
                  title="Redimensionar tamanho"
                >
                  <Maximize2 size={14} color="white" />
                </div>

                {/* Digitação Direta no Canvas: Sem barra de digitação separada! */}
                <input
                  ref={hiddenInputRef}
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddText();
                    } else if (e.key === 'Escape') {
                      e.preventDefault();
                      setShowTextInput(false);
                      setTextInput("");
                      setTextPos(null);
                    }
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 pointer-events-auto cursor-text z-20"
                  style={{ fontSize: '16px' }}
                />
              </div>
            </div>
          )}

          {/* Pixel-Accurate SVG Marching Ants & Live Lasso Overlay */}
          {(selectionMask || lassoPoints.length > 1) && (
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible"
              shapeRendering="crispEdges"
            >
              {selectionMask &&
                (() => {
                  const edges: string[] = [];
                  const fills: string[] = [];
                  for (let y = 0; y < height; y++) {
                    const rowOffset = y * width;
                    let runStart = -1;
                    for (let x = 0; x < width; x++) {
                      const idx = rowOffset + x;
                      if (selectionMask[idx]) {
                        if (runStart === -1) runStart = x;
                        if (y === 0 || !selectionMask[idx - width]) {
                          edges.push(`M${x},${y}H${x + 1}`);
                        }
                        if (y === height - 1 || !selectionMask[idx + width]) {
                          edges.push(`M${x},${y + 1}H${x + 1}`);
                        }
                        if (x === 0 || !selectionMask[idx - 1]) {
                          edges.push(`M${x},${y}V${y + 1}`);
                        }
                        if (x === width - 1 || !selectionMask[idx + 1]) {
                          edges.push(`M${x + 1},${y}V${y + 1}`);
                        }
                      } else if (runStart !== -1) {
                        fills.push(`M${runStart},${y}h${x - runStart}v1h-${x - runStart}Z`);
                        runStart = -1;
                      }
                    }
                    if (runStart !== -1) {
                      fills.push(`M${runStart},${y}h${width - runStart}v1h-${width - runStart}Z`);
                    }
                  }
                  const edgePath = edges.join("");
                  const fillPath = fills.join("");
                  return (
                    <g>
                      {fillPath && (
                        <path d={fillPath} fill="rgba(245, 194, 88, 0.17)" />
                      )}
                      {edgePath && (
                        <>
                          <path
                            d={edgePath}
                            fill="none"
                            stroke="#120a06"
                            strokeWidth="2.2"
                            vectorEffect="non-scaling-stroke"
                          />
                          <path
                            d={edgePath}
                            fill="none"
                            stroke="#ffe29a"
                            strokeWidth="2"
                            strokeDasharray="5 5"
                            vectorEffect="non-scaling-stroke"
                          >
                            <animate
                              attributeName="stroke-dashoffset"
                              from="0"
                              to="-10"
                              dur="0.45s"
                              repeatCount="indefinite"
                            />
                          </path>
                        </>
                      )}
                    </g>
                  );
                })()}

              {lassoPoints.length > 1 &&
                (() => {
                  const pts = lassoPoints
                    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x + 0.5},${p.y + 0.5}`)
                    .join(" ");
                  return (
                    <g shapeRendering="geometricPrecision">
                      <path
                        d={`${pts} Z`}
                        fill="rgba(245, 194, 88, 0.22)"
                        stroke="#120a06"
                        strokeWidth="2.5"
                        vectorEffect="non-scaling-stroke"
                      />
                      <path
                        d={`${pts} Z`}
                        fill="none"
                        stroke="#ffe29a"
                        strokeWidth="2"
                        strokeDasharray="5 5"
                        vectorEffect="non-scaling-stroke"
                      >
                        <animate
                          attributeName="stroke-dashoffset"
                          from="0"
                          to="-10"
                          dur="0.4s"
                          repeatCount="indefinite"
                        />
                      </path>
                    </g>
                  );
                })()}
            </svg>
          )}

          {(selection || selectionMask) &&
            (() => {
              const box = selection
                ? { x: selection.x, y: selection.y, w: selection.w, h: selection.h }
                : selectionMask
                ? getMaskBounds(selectionMask)
                : null;
              if (!box) return null;
              const toolbarAtBottom = box.y < Math.max(4, Math.round(height * 0.22));

              return (
                <div
                  className={`absolute pointer-events-none z-20 ${
                    selection
                      ? "border-2 border-dashed border-[#ffe29a] shadow-[0_0_0_1px_#120a06]"
                      : "border border-[#f5c258]/45"
                  }`}
                  style={
                    {
                      left: `${(box.x / width) * 100}%`,
                      top: `${(box.y / height) * 100}%`,
                      width: `${(box.w / width) * 100}%`,
                      height: `${(box.h / height) * 100}%`,
                      transform: `rotate(${selection?.angle || 0}deg)`,
                      transformOrigin: "center center",
                    } as React.CSSProperties
                  }
                >
                  {/* Dimension & Mode Badge */}
                  <div
                    className="absolute left-0 bg-[#1b120c] text-[#ffe29a] text-[9px] font-black px-1.5 py-0.5 rounded border border-[#8b5a2b] shadow-[0_2px_0_#090503] pointer-events-none whitespace-nowrap flex items-center gap-1"
                    style={{
                      top: -22 / zoom,
                      transform: `scale(${1 / zoom})`,
                      transformOrigin: "bottom left",
                    }}
                  >
                    <span>
                      {box.w}×{box.h}px
                    </span>
                    <span className="text-[#9c8262]">•</span>
                    <span className="text-[#f3e3c6] uppercase">
                      {selection ? "Mover/Escalar" : "Área Selecionada"}
                    </span>
                  </div>

                  {selection && pasteCount > 1 && (
                    <AnimatePresence>
                      <motion.div
                        initial={{ opacity: 0, y: 10, x: "-50%", scale: 0.5 / zoom }}
                        animate={{ opacity: 1, y: 0, x: "-50%", scale: 1 / zoom }}
                        exit={{ opacity: 0, scale: 0.5 / zoom, x: "-50%" }}
                        style={{ top: -24 / zoom }}
                        className="absolute left-1/2 bg-[var(--accent-color)] text-[#fff6e3] text-[10px] font-black px-2 py-0.5 rounded border border-[#ffe29a] shadow-[0_2px_0_#090503] pointer-events-none z-20 whitespace-nowrap"
                      >
                        {pasteCount} CÓPIAS
                      </motion.div>
                    </AnimatePresence>
                  )}

                  {selection && selection.data.length > 0 && (
                    <div className="absolute inset-0 pointer-events-none opacity-90">
                      <MiniLayerCanvas
                        layerData={selection.data}
                        width={selection.originalW}
                        height={selection.originalH}
                        className="w-full h-full object-fill"
                      />
                    </div>
                  )}

                  {currentTool === "select" && (
                    <>
                      {/* Handle de Escala (Canto Inferior Direito) */}
                      {selection && (
                        <div
                          className="absolute w-6 h-6 bg-[#f5c258] hover:bg-[#ffe29a] rounded-sm pointer-events-auto cursor-se-resize shadow-[0_2px_0_#090503] flex items-center justify-center border-2 border-[#120a06]"
                          style={{
                            bottom: -12 / zoom,
                            right: -12 / zoom,
                            transform: `scale(${1 / zoom})`,
                            transformOrigin: "bottom right",
                          }}
                          title="Arraste para redimensionar"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            setSelectionAction("scale");
                            selectionActionRef.current = "scale";
                            setSelectionStart({ x: e.clientX, y: e.clientY });
                          }}
                        >
                          <div className="w-2 h-2 bg-[#120a06] rounded-none pointer-events-none" />
                        </div>
                      )}

                      {/* Handle de Rotação Livre (Canto Superior Direito) */}
                      {selection && (
                        <div
                          className="absolute w-6 h-6 bg-[#d48b28] hover:bg-[#f5c258] rounded-sm pointer-events-auto cursor-grab shadow-[0_2px_0_#090503] flex items-center justify-center border-2 border-[#120a06]"
                          style={{
                            top: -12 / zoom,
                            right: -12 / zoom,
                            transform: `scale(${1 / zoom})`,
                            transformOrigin: "top right",
                          }}
                          title="Arraste para girar livremente"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            setSelectionAction("rotate");
                            selectionActionRef.current = "rotate";

                            let offset = 0;
                            const coords = getUnclampedPixelCoords(e);
                            if (coords) {
                              const cx = selection.x + selection.w / 2;
                              const cy = selection.y + selection.h / 2;
                              const startAngle =
                                Math.atan2(coords.y - cy, coords.x - cx) * (180 / Math.PI);
                              offset = startAngle - (selection.angle || 0);
                            }

                            setSelectionStart({ x: e.clientX, y: e.clientY, angleOffset: offset });
                          }}
                        >
                          <RotateCw size={12} className="text-[#120a06]" strokeWidth={2.5} />
                        </div>
                      )}

                      {/* Barra Flutuante Rústica de Ações na Tela */}
                      <div
                        className="absolute left-1/2 flex items-center gap-1 pointer-events-auto bg-[#241811] border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#8b5a2b,0_4px_0_#090503] p-1 rounded-md z-30 whitespace-nowrap"
                        style={
                          toolbarAtBottom
                            ? {
                                bottom: -46 / zoom,
                                transform: `translateX(-50%) scale(${1 / zoom})`,
                                transformOrigin: "top center",
                              }
                            : {
                                top: -50 / zoom,
                                transform: `translateX(-50%) scale(${1 / zoom})`,
                                transformOrigin: "bottom center",
                              }
                        }
                        onPointerDown={(e) => e.stopPropagation()}
                      >
                        {selection ? (
                          /* Modo Transformação Flutuante */
                          <>
                            <button
                              className="bg-[#234d26] hover:bg-[#2f6633] text-[#d5f7d7] px-2 py-1.5 rounded border border-[#4ca352] transition-all active:translate-y-0.5 flex items-center gap-1 text-[9px] font-black uppercase"
                              onClick={(e) => {
                                e.stopPropagation();
                                sound.playClick();
                                commitSelection();
                                setSelection(null);
                                setSelectionMask(null);
                                setSelectionAction(null);
                              }}
                              title="Fixar seleção na camada"
                            >
                              <Check size={14} strokeWidth={3} />
                              <span>Fixar</span>
                            </button>

                            <button
                              className="bg-[#1b120c] hover:bg-[#332318] text-[#f6ead3] p-1.5 rounded border border-[#523722] transition-all active:translate-y-0.5"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRotateSelection();
                              }}
                              title="Girar 90°"
                            >
                              <RotateCw size={14} />
                            </button>

                            <button
                              className="bg-[#1b120c] hover:bg-[#332318] text-[#f6ead3] p-1.5 rounded border border-[#523722] transition-all active:translate-y-0.5"
                              onClick={(e) => {
                                e.stopPropagation();
                                flipSelection(true);
                              }}
                              title="Espelhar Horizontalmente"
                            >
                              <FlipHorizontal size={14} />
                            </button>

                            <button
                              className="bg-[#1b120c] hover:bg-[#332318] text-[#f6ead3] p-1.5 rounded border border-[#523722] transition-all active:translate-y-0.5"
                              onClick={(e) => {
                                e.stopPropagation();
                                flipSelection(false);
                              }}
                              title="Espelhar Verticalmente"
                            >
                              <FlipVertical size={14} />
                            </button>

                            <button
                              className="bg-[#1b120c] hover:bg-[#332318] text-[#f6ead3] p-1.5 rounded border border-[#523722] transition-all active:translate-y-0.5"
                              onClick={(e) => {
                                e.stopPropagation();
                                copySelection();
                              }}
                              title="Duplicar Seleção"
                            >
                              <Copy size={14} />
                            </button>

                            <button
                              className="bg-[#361614] hover:bg-[#5c201b] text-[#f5b4ad] p-1.5 rounded border border-[#8c3b32] transition-all active:translate-y-0.5"
                              onClick={(e) => {
                                e.stopPropagation();
                                clearSelectionMask();
                              }}
                              title="Apagar Trecho"
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        ) : (
                          /* Modo Máscara Ativa (Permite Pintar Dentro, Preencher, Inverter ou Destacar para Mover) */
                          <>
                            <button
                              className="bg-[var(--accent-color)] hover:brightness-110 text-[#fff6e3] px-2 py-1.5 rounded border border-[#f0c46c] transition-all active:translate-y-0.5 flex items-center gap-1 text-[9px] font-black uppercase"
                              onClick={(e) => {
                                e.stopPropagation();
                                sound.playClick();
                                liftSelectionFromMask();
                              }}
                              title="Destacar pixels para mover/redimensionar (ou clique e arraste dentro da seleção)"
                            >
                              <Move size={13} />
                              <span>Mover</span>
                            </button>

                            <button
                              className="bg-[#1b120c] hover:bg-[#332318] text-[#f5c258] p-1.5 rounded border border-[#523722] transition-all active:translate-y-0.5"
                              onClick={(e) => {
                                e.stopPropagation();
                                fillSelectionMask();
                              }}
                              title="Preencher área com a cor atual"
                            >
                              <PaintBucket size={14} />
                            </button>

                            <button
                              className="bg-[#1b120c] hover:bg-[#332318] text-[#f6ead3] px-1.5 py-1.5 rounded border border-[#523722] transition-all active:translate-y-0.5 text-[9px] font-black uppercase"
                              onClick={(e) => {
                                e.stopPropagation();
                                invertSelectionMask();
                              }}
                              title="Inverter Seleção"
                            >
                              Inv.
                            </button>

                            <button
                              className="bg-[#1b120c] hover:bg-[#332318] text-[#f6ead3] p-1.5 rounded border border-[#523722] transition-all active:translate-y-0.5"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRotateSelection();
                              }}
                              title="Girar 90°"
                            >
                              <RotateCw size={14} />
                            </button>

                            <button
                              className="bg-[#1b120c] hover:bg-[#332318] text-[#f6ead3] p-1.5 rounded border border-[#523722] transition-all active:translate-y-0.5"
                              onClick={(e) => {
                                e.stopPropagation();
                                flipSelection(true);
                              }}
                              title="Espelhar Horizontalmente"
                            >
                              <FlipHorizontal size={14} />
                            </button>

                            <button
                              className="bg-[#1b120c] hover:bg-[#332318] text-[#f6ead3] p-1.5 rounded border border-[#523722] transition-all active:translate-y-0.5"
                              onClick={(e) => {
                                e.stopPropagation();
                                copySelection();
                              }}
                              title="Copiar Seleção"
                            >
                              <Copy size={14} />
                            </button>

                            <button
                              className="bg-[#1b120c] hover:bg-[#332318] text-[#f6ead3] p-1.5 rounded border border-[#523722] transition-all active:translate-y-0.5"
                              onClick={(e) => {
                                e.stopPropagation();
                                cutSelection();
                              }}
                              title="Recortar Seleção"
                            >
                              <Scissors size={14} />
                            </button>

                            <button
                              className="bg-[#361614] hover:bg-[#5c201b] text-[#f5b4ad] p-1.5 rounded border border-[#8c3b32] transition-all active:translate-y-0.5"
                              onClick={(e) => {
                                e.stopPropagation();
                                clearSelectionMask();
                              }}
                              title="Apagar Conteúdo Selecionado"
                            >
                              <Trash2 size={14} />
                            </button>

                            <button
                              className="bg-[#1b120c] hover:bg-[#361614] text-[#d8c29d] hover:text-[#f5b4ad] p-1.5 rounded border border-[#523722] transition-all active:translate-y-0.5"
                              onClick={(e) => {
                                e.stopPropagation();
                                deselectAll();
                              }}
                              title="Desmarcar Seleção"
                            >
                              <X size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })()}

          {/* Reference Image Control Overlay */}
          {(() => {
            const selectedRef = referenceImages.find(r => r.selected);
            if (!selectedRef || !selectedRef.visible || selectedRef.locked) return null;

            return (
              <div
                className="absolute pointer-events-auto border-2 border-[#f5c258] shadow-[0_4px_18px_rgba(0,0,0,0.5)] z-[210] cursor-move"
                style={{
                  left: selectedRef.x,
                  top: selectedRef.y,
                  width: selectedRef.width,
                  height: selectedRef.height,
                }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setRefAction("move");
                  setRefStart({
                    x: e.clientX,
                    y: e.clientY,
                    refX: selectedRef.x,
                    refY: selectedRef.y,
                    refW: selectedRef.width,
                    refH: selectedRef.height,
                  });
                }}
              >
                <div className="absolute inset-0 border border-dashed border-[#140d08]/70 pointer-events-none" />

                {/* Resize Handles */}
                <div
                  className="absolute w-6 h-6 bg-[#f5c258] rounded-md flex items-center justify-center cursor-nwse-resize pointer-events-auto shadow-md border-2 border-[#140d08]"
                  style={{
                    bottom: -12 / zoom,
                    right: -12 / zoom,
                    transform: `scale(${1 / zoom})`,
                    transformOrigin: 'bottom right'
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setRefAction("scale");
                    setRefStart({
                      x: e.clientX,
                      y: e.clientY,
                      refX: selectedRef.x,
                      refY: selectedRef.y,
                      refW: selectedRef.width,
                      refH: selectedRef.height,
                    });
                  }}
                >
                  <Maximize2 size={12} color="#140d08" />
                </div>

                <div
                  className="absolute w-6 h-6 bg-[#241811] rounded-md flex items-center justify-center cursor-ew-resize pointer-events-auto shadow-md border-2 border-[#f5c258]"
                  style={{
                    top: '50%',
                    right: -12 / zoom,
                    transform: `translate(0, -50%) scale(${1 / zoom})`,
                    transformOrigin: 'center right'
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setRefAction("stretchX");
                    setRefStart({
                      x: e.clientX,
                      y: e.clientY,
                      refX: selectedRef.x,
                      refY: selectedRef.y,
                      refW: selectedRef.width,
                      refH: selectedRef.height,
                    });
                  }}
                >
                  <ArrowRight size={12} color="#f5c258" />
                </div>

                <div
                  className="absolute w-6 h-6 bg-[#241811] rounded-md flex items-center justify-center cursor-ns-resize pointer-events-auto shadow-md border-2 border-[#f5c258]"
                  style={{
                    bottom: -12 / zoom,
                    left: '50%',
                    transform: `translate(-50%, 0) scale(${1 / zoom})`,
                    transformOrigin: 'center bottom'
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setRefAction("stretchY");
                    setRefStart({
                      x: e.clientX,
                      y: e.clientY,
                      refX: selectedRef.x,
                      refY: selectedRef.y,
                      refW: selectedRef.width,
                      refH: selectedRef.height,
                    });
                  }}
                >
                  <ArrowDown size={12} color="#f5c258" />
                </div>

                {/* Close / Lock Selection Handle */}
                <div
                  className="absolute w-6 h-6 bg-[#361614] hover:bg-[#5c201b] rounded-md flex items-center justify-center cursor-pointer pointer-events-auto shadow-md border-2 border-[#f5b4ad]"
                  style={{
                    top: -12 / zoom,
                    right: -12 / zoom,
                    transform: `scale(${1 / zoom})`,
                    transformOrigin: 'top right'
                  }}
                  title="Concluir ajuste da foto (para desenhar por cima)"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setReferenceImages(prev => prev.map(r => r.id === selectedRef.id ? { ...r, selected: false } : r));
                  }}
                >
                  <Check size={12} color="#fff6e3" />
                </div>
              </div>
            );
          })()}

          {/* 6. Custom Pixel Art Frame (Front) */}
          {showCanvasBorder && (
            <div
              className="absolute -inset-1 pointer-events-none z-50"
              style={{
                border: "4px solid #000",
                boxShadow: "inset 4px 4px 0px 0px rgba(255,255,255,0.8), inset -4px -4px 0px 0px rgba(0,0,0,0.4), 0 0 0 4px #8b5a2b, 0 0 0 8px #000",
                borderRadius: "2px",
              }}
            />
          )}

          {/* 7. 3D Back of Canvas Indicator */}
          {is3D && (
            <div 
              className="absolute inset-0 bg-red-600/30 flex items-center justify-center border-4 border-red-900/50"
              style={{
                transform: "translateZ(-1px) rotateY(180deg)",
                backfaceVisibility: "visible"
              }}
            >
              <div className="text-white font-black text-[10px] uppercase tracking-[0.3em] opacity-50">VERSO</div>
            </div>
          )}
        </div>
      </div>

      {/* Tool Panels (Zero-Lag GPU Drag) */}
      {!isPreviewMode && activePanel && activePanel !== "ajustes" && !(activePanel === "frames" && timelineDocked) && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-end justify-center pb-20 sm:pb-24 landscape:items-center landscape:pb-0">
          <div
            ref={mainPanelRef}
            onPointerDown={(e) => e.stopPropagation()}
            className={`pixel-floating-panel rounded-lg pointer-events-auto flex flex-col relative shadow-[0_18px_46px_rgba(0,0,0,0.82)] ${
              !uiVisible ? "opacity-20 pointer-events-none" : ""
            }`}
            style={{
              width: getPanelState(activePanel).w,
              maxWidth: "min(94vw, 460px)",
              height: panelMinimized ? "44px" : getPanelState(activePanel).h,
              maxHeight: "min(74vh, 500px)",
              touchAction: isMainPanelDragging ? "none" : "manipulation",
            }}
          >
            {/* DRAG BORDERS (Outer edges) */}
            <div className="absolute inset-0 pointer-events-none border-4 border-transparent rounded-lg">
              {/* Top Drag */}
              <div
                className="absolute top-0 left-4 right-4 h-2.5 cursor-grab active:cursor-grabbing pointer-events-auto"
                style={{ touchAction: "none" }}
                onPointerDown={startMainPanelDrag}
              />
              {/* Bottom Drag */}
              <div
                className="absolute bottom-0 left-4 right-4 h-2.5 cursor-grab active:cursor-grabbing pointer-events-auto"
                style={{ touchAction: "none" }}
                onPointerDown={startMainPanelDrag}
              />
              {/* Left Drag */}
              <div
                className="absolute left-0 top-4 bottom-4 w-2.5 cursor-grab active:cursor-grabbing pointer-events-auto"
                style={{ touchAction: "none" }}
                onPointerDown={startMainPanelDrag}
              />
              {/* Right Drag */}
              <div
                className="absolute right-0 top-4 bottom-4 w-2.5 cursor-grab active:cursor-grabbing pointer-events-auto"
                style={{ touchAction: "none" }}
                onPointerDown={startMainPanelDrag}
              />
            </div>

            {/* RESIZE HANDLES (Corners & Mid-points) */}
            {!panelMinimized && (
              <>
                <div
                  className="absolute -top-1 -right-1 w-4 h-4 cursor-nwse-resize z-[60] pointer-events-auto"
                  onPointerDown={(e) => handleResize(e, "ne")}
                />
                <div
                  className="absolute -top-1 -left-1 w-4 h-4 cursor-nesw-resize z-[60] pointer-events-auto"
                  onPointerDown={(e) => handleResize(e, "nw")}
                />
                <div
                  className="absolute -bottom-1 -right-1 w-6 h-6 cursor-nwse-resize z-[60] pointer-events-auto flex items-center justify-center"
                  onPointerDown={(e) => handleResize(e, "se")}
                >
                  <div className="w-2 h-2 border-r-2 border-bottom-2 border-white/20 rounded-br-sm" />
                </div>
                <div
                  className="absolute -bottom-1 -left-1 w-4 h-4 cursor-nesw-resize z-[60] pointer-events-auto"
                  onPointerDown={(e) => handleResize(e, "sw")}
                />

                {/* Side Resizers */}
                <div
                  className="absolute top-0 bottom-0 -right-1 w-2 cursor-ew-resize z-[55] pointer-events-auto"
                  onPointerDown={(e) => handleResize(e, "e")}
                />
                <div
                  className="absolute top-0 bottom-0 -left-1 w-2 cursor-ew-resize z-[55] pointer-events-auto"
                  onPointerDown={(e) => handleResize(e, "w")}
                />
                <div
                  className="absolute -top-1 left-0 right-0 h-2 cursor-ns-resize z-[55] pointer-events-auto"
                  onPointerDown={(e) => handleResize(e, "n")}
                />
                <div
                  className="absolute -bottom-1 left-0 right-0 h-2 cursor-ns-resize z-[55] pointer-events-auto"
                  onPointerDown={(e) => handleResize(e, "s")}
                />
              </>
            )}

            {/* Drag Handle & Minimize Header */}
            <div className="flex items-center justify-between px-3 py-2 bg-[#362417] border-b-2 border-[#6e4826] shrink-0 rounded-t-[4px]">
              <div
                className="flex-1 flex items-center gap-2 cursor-grab active:cursor-grabbing px-1.5 py-1 hover:bg-[#4a3221] rounded transition-colors min-w-0 select-none"
                style={{ touchAction: "none" }}
                onPointerDown={startMainPanelDrag}
                title="Arraste livremente para mover o painel"
              >
                <GripVertical size={14} className="text-[#c4ad8d] shrink-0" />
                <span className="text-[#f5c258] shrink-0">
                  {activePanel === "pencil" ? (
                    <PixelPencilIcon size={14} />
                  ) : activePanel === "colors" || activePanel === "color" ? (
                    <PixelPaletteIcon size={14} />
                  ) : activePanel === "layers" ? (
                    <PixelLayersIcon size={14} />
                  ) : activePanel === "frames" ? (
                    <PixelFramesIcon size={14} />
                  ) : (
                    <PixelSparklesIcon size={14} />
                  )}
                </span>
                <span className="font-pixel text-[8px] sm:text-[9px] text-[#f6ead3] uppercase tracking-wider truncate">
                  {activePanel === "pencil"
                    ? "Lápis & Pincel"
                    : activePanel === "colors" || activePanel === "color"
                    ? "Paleta & Cores"
                    : activePanel === "layers"
                    ? "Camadas"
                    : activePanel === "frames"
                    ? "Linha do Tempo"
                    : activePanel === "effects"
                    ? "Efeitos & FX"
                    : activePanel}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {activePanel === "frames" && (
                  <button
                    onClick={() => {
                      sound.playClick();
                      setTimelineDocked(true);
                    }}
                    title="Fixar Linha do Tempo na parte de baixo"
                    className="p-1.5 bg-[#241811] hover:bg-[#4a3221] rounded transition-colors text-[#f5c258] border border-[#523722]"
                  >
                    <PanelBottom size={14} />
                  </button>
                )}
                <button
                  onClick={() => {
                    sound.playClick();
                    updatePanelState(activePanel, { x: 0, y: 0 });
                  }}
                  title="Centralizar painel"
                  className="p-1.5 bg-[#241811] hover:bg-[#4a3221] rounded transition-colors text-[#d8c29d] hover:text-[#ffe29a] border border-[#523722]"
                >
                  <PixelCompassIcon size={14} />
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    setPanelMinimized(!panelMinimized);
                  }}
                  title={panelMinimized ? "Expandir painel" : "Minimizar painel"}
                  className="p-1.5 bg-[#241811] hover:bg-[#4a3221] rounded transition-colors text-[#d8c29d] hover:text-[#fff6e3] border border-[#523722]"
                >
                  {panelMinimized ? (
                    <Maximize2 size={15} />
                  ) : (
                    <Minus size={15} />
                  )}
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    setActivePanel(null);
                  }}
                  title="Fechar painel"
                  className="p-1.5 bg-[#361614] hover:bg-[#5c201b] rounded transition-colors text-[#f5b4ad] hover:text-[#fff6e3] border border-[#8c3b32]"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            <div
              style={{ touchAction: "pan-y", WebkitOverflowScrolling: "touch" }}
              className={`p-4 overflow-y-auto hide-scrollbar ${
                panelMinimized ? "hidden" : "block"
              }`}
            >
              {/* BATCH ACTIONS PANEL */}
              {activePanel === "batch" && (
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col items-center gap-2 mb-2">
                    <div className="p-3 bg-[#1b120c] border-2 border-[#523722] rounded-md text-[#f5c258]">
                      <Zap size={26} className="fill-[#f5c258]" />
                    </div>
                    <div className="flex flex-col items-center">
                      <h3 className="text-lg font-black uppercase tracking-tight text-[#f6ead3]">Ações em Lote</h3>
                      <span className="text-[9px] text-[#e0a243] font-bold uppercase tracking-[0.2em]">Gerenciamento Inteligente 2-in-1</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {/* Action 1: Group Guides */}
                    <button 
                      onClick={() => {
                        if (guideLines.length === 0) {
                          alert("Crie algumas linhas guia primeiro para agrupar!");
                          return;
                        }
                        const name = window.prompt("Nome do grupo de guias:");
                        if (name) {
                          setGuideGroups(prev => [...prev, { id: Date.now().toString(), name, lines: [...guideLines] }]);
                          sound.playClick();
                        }
                      }}
                      className="group flex items-center justify-between p-4 bg-[#1b120c] hover:bg-[#332318] rounded-md border-2 border-[#523722] transition-all"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2.5 bg-[#243242] border border-[#5478a8] rounded text-[#84acd9] group-hover:scale-105 transition-transform">
                          <FolderHeart size={20} />
                        </div>
                        <div className="flex flex-col items-start">
                          <span className="text-xs font-black uppercase text-[#f6ead3]">Agrupar Guias</span>
                          <span className="text-[9px] font-bold text-[#9c8262] uppercase">Salva as guias atuais como um grupo</span>
                        </div>
                      </div>
                      <Plus size={16} className="text-[#9c8262] group-hover:text-[#f5c258]" />
                    </button>

                    {/* Action 2: Clear All Guides */}
                    <button 
                      onClick={() => {
                        if (window.confirm("Deseja apagar TODAS as linhas guia da tela?")) {
                          setGuideLines([]);
                          sound.playClick();
                        }
                      }}
                      className="group flex items-center justify-between p-4 bg-[#1b120c] hover:bg-[#332318] rounded-md border-2 border-[#523722] transition-all"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2.5 bg-[#3d2912] border border-[#8b5a2b] rounded text-[#f5c258] group-hover:scale-105 transition-transform">
                          <Compass size={20} />
                        </div>
                        <div className="flex flex-col items-start">
                          <span className="text-xs font-black uppercase text-[#f6ead3]">Limpar Guias</span>
                          <span className="text-[9px] font-bold text-[#9c8262] uppercase">Remove todas as linhas da tela</span>
                        </div>
                      </div>
                      <Trash2 size={16} className="text-[#9c8262] group-hover:text-[#f5b4ad]" />
                    </button>
                  </div>

                  {guideGroups.length > 0 && (
                    <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-[#523722]">
                      <span className="text-[9px] font-black uppercase text-[#9c8262] px-1">Grupos de Guias Salvos</span>
                      <div className="flex flex-wrap gap-2">
                        {guideGroups.map(group => (
                          <div key={group.id} className="flex items-center gap-1 bg-[#1b120c] hover:bg-[#332318] rounded border border-[#523722] p-2 transition-all">
                            <button 
                              onClick={() => {
                                setGuideLines(group.lines);
                                sound.playClick();
                              }}
                              className="text-[10px] font-black uppercase px-1 text-[#f5c258]"
                            >
                              {group.name}
                            </button>
                            <button 
                              onClick={() => {
                                setGuideGroups(prev => prev.filter(g => g.id !== group.id));
                                sound.playClick();
                              }}
                              className="p-1 text-white/20 hover:text-red-400"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-2 text-center">
                    <p className="text-[8px] text-white/20 uppercase font-black tracking-widest leading-relaxed">
                       dragon art advanced management system <br/> 
                      v2.0 professional edition
                    </p>
                  </div>
                </div>
              )}
              {activePanel === "text" && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col items-center gap-1 mb-1">
                    <div className="text-lg font-bold text-white tracking-tight uppercase">Texto</div>
                    <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Toque na tela para posicionar</div>
                  </div>

                  {/* Quick Font Selector */}
                  <div className="flex flex-wrap gap-2 justify-center">
                    {[
                      { id: "monospace", label: "Mono", preview: "Aa" },
                      { id: '"Press Start 2P", cursive', label: "Pixel", preview: "Aa" },
                      { id: "sans-serif", label: "Sans", preview: "Aa" },
                      { id: "serif", label: "Serif", preview: "Aa" },
                      { id: "cursive", label: "Script", preview: "Aa" },
                    ].map((font) => (
                      <button
                        key={font.id}
                        onClick={() => setTextFont(font.id)}
                        className={`px-3 py-2 rounded-xl border transition-all text-sm ${
                          textFont === font.id
                            ? "bg-[var(--accent-color)] border-[var(--accent-color)] text-white shadow-lg shadow-[var(--accent-color)]/20 scale-105"
                            : "bg-[var(--bg-element)] border-[var(--border-strong)] text-[var(--text-muted)] hover:text-white"
                        }`}
                        style={{ fontFamily: font.id }}
                      >
                        {font.label}
                      </button>
                    ))}
                  </div>

                  {/* Style toggles in a compact row */}
                  <div className="flex items-center gap-2 justify-center">
                    <button
                      onClick={() => setIsBold(!isBold)}
                      className={`w-10 h-10 rounded-xl border text-sm font-black transition-all ${
                        isBold
                          ? "bg-[var(--accent-color)] border-[var(--accent-color)] text-white"
                          : "bg-[var(--bg-element)] border-[var(--border-strong)] text-[var(--text-muted)]"
                      }`}
                    >B</button>
                    <button
                      onClick={() => setIsItalic(!isItalic)}
                      className={`w-10 h-10 rounded-xl border text-sm italic transition-all ${
                        isItalic
                          ? "bg-[var(--accent-color)] border-[var(--accent-color)] text-white"
                          : "bg-[var(--bg-element)] border-[var(--border-strong)] text-[var(--text-muted)]"
                      }`}
                    >I</button>
                    <div className="w-px h-8 bg-[var(--border-subtle)]" />
                    <button
                      onClick={() => togglePanel("colors")}
                      className="w-10 h-10 rounded-xl border-2 border-white/30 shadow-sm"
                      style={{ backgroundColor: currentColor }}
                    />
                    <div className="w-px h-8 bg-[var(--border-subtle)]" />
                    <div className="flex items-center gap-1 bg-[var(--bg-element)] rounded-xl border border-[var(--border-strong)] px-2 h-10">
                      <span className="text-[10px] text-[var(--text-muted)] font-bold">{textSize}px</span>
                      <input
                        type="range"
                        min="1" max="72"
                        value={textSize}
                        onChange={(e) => setTextSize(parseInt(e.target.value))}
                        className="w-16 accent-[var(--accent-color)]"
                      />
                    </div>
                  </div>

                  {/* Text Prompt */}
                  <div className="text-center py-3 text-xs text-[var(--text-muted)] bg-[var(--bg-element)] rounded-xl border border-[var(--border-strong)]">
                    {showTextInput ? "Escreva na folha de desenho..." : "Toque na tela para posicionar o texto"}
                  </div>

                  {/* Existing texts list */}
                  {frames[currentFrame]?.texts?.length > 0 && (
                    <div className="flex flex-col gap-1 pt-2 border-t border-[var(--border-subtle)]">
                      <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-1">Textos na tela</span>
                      {frames[currentFrame].texts.map((t: any, i: number) => (
                        <div key={i} className="flex items-center gap-2 p-2 bg-[var(--bg-element)] rounded-lg border border-[var(--border-strong)]">
                          <span className="flex-1 text-xs text-white truncate" style={{ fontFamily: t.font }}>{t.text}</span>
                          <button
                            onClick={() => {
                              setTextInput(t.text);
                              setTextPos({ x: t.x, y: t.y });
                              setIsBold(t.bold);
                              setTextFont(t.font);
                              setTextSize(t.size);
                              setIsItalic(t.italic);
                              const newTexts = [...frames[currentFrame].texts];
                              newTexts.splice(i, 1);
                              updateCurrentLayer(frames[currentFrame].layers[currentLayer].data, true, newTexts);
                              setShowTextInput(true);
                            }}
                            className="px-2 py-1 text-[10px] font-bold text-[var(--accent-color)] bg-[var(--accent-color)]/10 rounded-lg hover:bg-[var(--accent-color)]/20 transition-colors"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => {
                              const newTexts = [...frames[currentFrame].texts];
                              newTexts.splice(i, 1);
                              updateCurrentLayer(frames[currentFrame].layers[currentLayer].data, true, newTexts);
                            }}
                            className="px-2 py-1 text-[10px] font-bold text-red-400 bg-red-500/10 rounded-lg hover:bg-red-500/20 transition-colors"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SELECTION PANEL - Rustic Wood & Brass Complete Selection Studio */}
              {activePanel === "select" && (
                <div className="flex flex-col gap-3.5 text-[#f6ead3]">
                  {/* 1. Ferramentas de Seleção */}
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "rect", label: "Retângulo" },
                      { id: "magic-wand", label: "Varinha" },
                      { id: "lasso", label: "Laço Livre" },
                    ].map((tool) => (
                      <button
                        key={tool.id}
                        onClick={() => {
                          sound.playClick();
                          setSelectType(tool.id as any);
                        }}
                        className={`py-2.5 px-2 rounded-md border-2 flex flex-col items-center justify-center gap-1.5 transition-all ${
                          selectType === tool.id
                            ? "bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]"
                            : "bg-[#1b120c] hover:bg-[#332318] border-[#523722] text-[#d8c29d]"
                        }`}
                      >
                        <PixelSelectIcon size={18} selectType={tool.id as any} />
                        <span className="text-[9px] font-black uppercase">{tool.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* 2. Modos de Combinação */}
                  <div className="grid grid-cols-3 gap-1.5 bg-[#1b120c] p-1.5 rounded-md border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#523722]">
                    {(["replace", "add", "subtract"] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => {
                          setSelectMode(mode);
                          sound.playClick();
                        }}
                        className={`py-2 text-[9px] font-black uppercase tracking-wider rounded border transition-all ${
                          selectMode === mode
                            ? "bg-[#8b5a2b] text-[#fff6e3] border-[#f0c46c] shadow-[0_2px_0_#090503]"
                            : "bg-[#241811] text-[#9c8262] hover:text-[#f6ead3] border-[#523722]"
                        }`}
                      >
                        {mode === "replace" ? "Novo" : mode === "add" ? "+ Somar" : "- Subtrair"}
                      </button>
                    ))}
                  </div>

                  {selectType === "magic-wand" && (
                    <div className="p-3 bg-[#1b120c] rounded-md border-2 border-[#120a06] shadow-[inset_0_0_0_1px_#523722] flex flex-col gap-2">
                      <div className="flex justify-between text-[9px] font-black text-[#d8c29d] uppercase tracking-wider">
                        <span>Tolerância da Varinha</span>
                        <span className="text-[#f5c258]">{selectionTolerance}</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="255"
                        value={selectionTolerance}
                        onChange={(e) => setSelectionTolerance(parseInt(e.target.value))}
                        className="w-full accent-[#d48b28] cursor-pointer"
                      />
                      <div className="grid grid-cols-2 gap-1.5 pt-1">
                        <button
                          onClick={() => {
                            sound.playClick();
                            setWandContiguous(true);
                          }}
                          className={`py-1.5 rounded border text-[9px] font-black uppercase ${
                            wandContiguous
                              ? "bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c]"
                              : "bg-[#241811] text-[#9c8262] border-[#523722]"
                          }`}
                        >
                          Área Contígua
                        </button>
                        <button
                          onClick={() => {
                            sound.playClick();
                            setWandContiguous(false);
                          }}
                          className={`py-1.5 rounded border text-[9px] font-black uppercase ${
                            !wandContiguous
                              ? "bg-[var(--accent-color)] text-[#fff6e3] border-[#f0c46c]"
                              : "bg-[#241811] text-[#9c8262] border-[#523722]"
                          }`}
                        >
                          Cor Global
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 3. Ações Rápidas */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={selectAllMask}
                      className="p-2.5 bg-[#1b120c] hover:bg-[#332318] border-2 border-[#523722] rounded-md flex items-center gap-2 transition-all"
                    >
                      <Square size={14} className="text-[#f5c258]" />
                      <span className="text-[9px] font-black uppercase">Selecionar Tudo</span>
                    </button>
                    <button
                      onClick={() => liftSelectionFromMask()}
                      disabled={!selection && !selectionMask}
                      className="p-2.5 bg-[#2e2014] hover:bg-[#45301e] border-2 border-[#8b5a2b] rounded-md flex items-center gap-2 transition-all disabled:opacity-30"
                    >
                      <Move size={14} className="text-[#f5c258]" />
                      <span className="text-[9px] font-black uppercase text-[#ffe29a]">Mover Seleção</span>
                    </button>
                    <button
                      onClick={copySelection}
                      disabled={!selection && !selectionMask}
                      className="p-2.5 bg-[#1b120c] hover:bg-[#332318] border-2 border-[#523722] rounded-md flex items-center gap-2 transition-all disabled:opacity-30"
                    >
                      <Copy size={14} className="text-[#f5c258]" />
                      <span className="text-[9px] font-black uppercase">Copiar</span>
                    </button>
                    <button
                      onClick={handlePaste}
                      disabled={!clipboard}
                      className="p-2.5 bg-[#1b120c] hover:bg-[#332318] border-2 border-[#523722] rounded-md flex items-center gap-2 transition-all disabled:opacity-30"
                    >
                      <ClipboardPaste size={14} className="text-[#9be89f]" />
                      <span className="text-[9px] font-black uppercase">Colar</span>
                    </button>
                    <button
                      onClick={cutSelection}
                      disabled={!selection && !selectionMask}
                      className="p-2.5 bg-[#1b120c] hover:bg-[#332318] border-2 border-[#523722] rounded-md flex items-center gap-2 transition-all disabled:opacity-30"
                    >
                      <Scissors size={14} className="text-[#f5c258]" />
                      <span className="text-[9px] font-black uppercase">Recortar</span>
                    </button>
                    <button
                      onClick={fillSelectionMask}
                      disabled={!selection && !selectionMask}
                      className="p-2.5 bg-[#1b120c] hover:bg-[#332318] border-2 border-[#523722] rounded-md flex items-center gap-2 transition-all disabled:opacity-30"
                    >
                      <PaintBucket size={14} className="text-[#f5c258]" />
                      <span className="text-[9px] font-black uppercase">Pintar Seleção</span>
                    </button>
                    <button
                      onClick={invertSelectionMask}
                      disabled={!selection && !selectionMask}
                      className="p-2.5 bg-[#1b120c] hover:bg-[#332318] border-2 border-[#523722] rounded-md flex items-center gap-2 transition-all disabled:opacity-30"
                    >
                      <Maximize2 size={14} className="text-[#f5c258]" />
                      <span className="text-[9px] font-black uppercase">Inverter</span>
                    </button>
                    <button
                      onClick={handleRotateSelection}
                      disabled={!selection && !selectionMask}
                      className="p-2.5 bg-[#1b120c] hover:bg-[#332318] border-2 border-[#523722] rounded-md flex items-center gap-2 transition-all disabled:opacity-30"
                    >
                      <RotateCw size={14} className="text-[#f5c258]" />
                      <span className="text-[9px] font-black uppercase">Girar 90°</span>
                    </button>
                    <button
                      onClick={() => flipSelection(true)}
                      disabled={!selection && !selectionMask}
                      className="p-2.5 bg-[#1b120c] hover:bg-[#332318] border-2 border-[#523722] rounded-md flex items-center gap-2 transition-all disabled:opacity-30"
                    >
                      <FlipHorizontal size={14} className="text-[#f5c258]" />
                      <span className="text-[9px] font-black uppercase">Espelhar H</span>
                    </button>
                    <button
                      onClick={() => flipSelection(false)}
                      disabled={!selection && !selectionMask}
                      className="p-2.5 bg-[#1b120c] hover:bg-[#332318] border-2 border-[#523722] rounded-md flex items-center gap-2 transition-all disabled:opacity-30"
                    >
                      <FlipVertical size={14} className="text-[#f5c258]" />
                      <span className="text-[9px] font-black uppercase">Espelhar V</span>
                    </button>
                    <button
                      onClick={clearSelectionMask}
                      disabled={!selection && !selectionMask}
                      className="p-2.5 bg-[#361614] hover:bg-[#5c201b] border-2 border-[#8c3b32] rounded-md flex items-center gap-2 transition-all disabled:opacity-30 col-span-2 justify-center"
                    >
                      <Trash2 size={14} className="text-[#f5b4ad]" />
                      <span className="text-[9px] font-black uppercase text-[#f5b4ad]">Apagar Conteúdo Selecionado</span>
                    </button>
                  </div>

                  <button
                    onClick={deselectAll}
                    className="w-full py-2.5 bg-[#1b120c] hover:bg-[#332318] border-2 border-[#523722] text-[#d8c29d] hover:text-[#fff6e3] rounded-md text-[9px] font-black uppercase tracking-widest transition-all"
                  >
                    Desmarcar Tudo
                  </button>
                </div>
              )}

              {/* SHAPE PANEL */}
              {activePanel === "shape" && (
                <div className="flex flex-col gap-4">
                  <div className="text-lg font-bold text-white mb-4 text-center tracking-tight">
                    FORMAS
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      onClick={() => {
                        sound.playClick();
                        setCurrentShape("line");
                        selectTool("shape");
                        closePanelsExceptFrames();
                      }}
                      className={`p-4 flex flex-col items-center gap-3 rounded-xl border transition-all ${
                        currentShape === "line"
                          ? "border-[var(--accent-color)] bg-[var(--accent-color)]/10 text-[var(--accent-color)]"
                          : "border-[var(--border-strong)] bg-[var(--bg-element)] text-[var(--text-muted)] hover:border-[#666] hover:text-white"
                      }`}
                    >
                      <Minus size={28} />
                      <span className="text-xs font-medium uppercase tracking-wider">
                        Linha
                      </span>
                    </button>
                    <button
                      onClick={() => {
                        sound.playClick();
                        setCurrentShape("rect");
                        selectTool("shape");
                        closePanelsExceptFrames();
                      }}
                      className={`p-4 flex flex-col items-center gap-3 rounded-xl border transition-all ${
                        currentShape === "rect"
                          ? "border-[var(--accent-color)] bg-[var(--accent-color)]/10 text-[var(--accent-color)]"
                          : "border-[var(--border-strong)] bg-[var(--bg-element)] text-[var(--text-muted)] hover:border-[#666] hover:text-white"
                      }`}
                    >
                      <Square size={28} />
                      <span className="text-xs font-medium uppercase tracking-wider">
                        Quadrado
                      </span>
                    </button>
                    <button
                      onClick={() => {
                        sound.playClick();
                        setCurrentShape("circle");
                        selectTool("shape");
                        closePanelsExceptFrames();
                      }}
                      className={`p-4 flex flex-col items-center gap-3 rounded-xl border transition-all ${
                        currentShape === "circle"
                          ? "border-[var(--accent-color)] bg-[var(--accent-color)]/10 text-[var(--accent-color)]"
                          : "border-[var(--border-strong)] bg-[var(--bg-element)] text-[var(--text-muted)] hover:border-[#666] hover:text-white"
                      }`}
                    >
                      <Circle size={28} />
                      <span className="text-xs font-medium uppercase tracking-wider">
                        Círculo
                      </span>
                    </button>
                    <button
                      onClick={() => {
                        sound.playClick();
                        setCurrentShape("rope");
                        selectTool("shape");
                        closePanelsExceptFrames();
                      }}
                      className={`p-4 flex flex-col items-center gap-3 rounded-xl border transition-all ${
                        currentShape === "rope"
                          ? "border-[var(--accent-color)] bg-[var(--accent-color)]/10 text-[var(--accent-color)]"
                          : "border-[var(--border-strong)] bg-[var(--bg-element)] text-[var(--text-muted)] hover:border-[#666] hover:text-white"
                      }`}
                    >
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12c4-4 12-4 16 0"/></svg>
                      <span className="text-xs font-medium uppercase tracking-wider">
                        Corda
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* MAIN COLORS PANEL (Color Wheel Seletor + Paletas do Sistema) */}
              {(activePanel === "colors" || activePanel === "color") && (
                <div className="flex flex-col gap-4">
                  {/* Seletor de Cores Profissional */}
                  <div className="flex flex-col items-center">
                    <ProfessionalColorPicker
                      color={currentColor}
                      onChange={(c) => {
                        selectColor(c);
                      }}
                      history={colorHistory}
                    />
                  </div>

                  {/* Gerenciador de Paletas do Sistema & Extrator de Foto */}
                  <div className="border-t border-white/10 pt-3">
                    <PaletteManager
                      currentColor={currentColor}
                      selectColor={selectColor}
                      userPalettes={userPalettes}
                      setUserPalettes={setUserPalettes}
                      onOpenExtractor={() => setShowPaletteExtractorModal(true)}
                    />
                  </div>
                </div>
              )}

              {/* DEDICATED SAVED COLORS PANEL (Cores Salvas - Ferramenta Própria) */}
              {activePanel === "saved-colors" && (
                <div className="flex flex-col gap-4">
                  {/* Header */}
                  <div className="flex items-center justify-between p-3 bg-[#111118] rounded-2xl border border-white/10 shadow-lg">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-indigo-500 text-white rounded-xl font-black shadow-md">
                        <Bookmark size={18} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-black text-white uppercase tracking-wider">
                          Cores Salvas
                        </span>
                        <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">
                          {savedUserColors.length} {savedUserColors.length === 1 ? 'cor salva' : 'cores salvas'}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => saveColorToFavorites(currentColor)}
                      className={`px-3 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all border flex items-center gap-1.5 active:scale-95 shadow-md ${
                        savedUserColors.some(c => c.toLowerCase() === currentColor.toLowerCase())
                          ? 'bg-indigo-500 text-white border-indigo-400'
                          : 'bg-white/5 hover:bg-white/10 text-white border-white/10'
                      }`}
                      title="Salvar cor ativa no seletor"
                    >
                      <Plus size={14} />
                      <span>+ Salvar Cor</span>
                    </button>
                  </div>

                  {/* Vertical List of Saved Colors (Uma em baixo da outra) */}
                  {savedUserColors.length > 0 ? (
                    <div className="flex flex-col gap-2 max-h-[380px] overflow-y-auto custom-scrollbar pr-1">
                      {savedUserColors.map((colorHex, idx) => {
                        const isSelected = currentColor.toLowerCase() === colorHex.toLowerCase();
                        return (
                          <div
                            key={`saved-color-${idx}-${colorHex}`}
                            onClick={() => {
                              selectColor(colorHex);
                              sound.playColorSound();
                              triggerFeedback("color", colorHex);
                            }}
                            className={`flex items-center justify-between p-3 rounded-2xl border transition-all cursor-pointer group ${
                              isSelected
                                ? 'bg-indigo-500/15 border-indigo-400 shadow-lg shadow-indigo-400/10'
                                : 'bg-[#111118] border-white/10 hover:border-white/20 hover:bg-white/5'
                            }`}
                          >
                            {/* Color Swatch & HEX */}
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-10 h-10 rounded-xl border-2 shadow-md transition-transform group-hover:scale-105 shrink-0 ${
                                  isSelected ? 'border-indigo-400 scale-105 shadow-indigo-400/30' : 'border-white/20'
                                }`}
                                style={{ backgroundColor: colorHex }}
                              />
                              <div className="flex flex-col">
                                <span className="text-xs font-mono font-black text-white tracking-wider">
                                  {colorHex.toUpperCase()}
                                </span>
                                {isSelected ? (
                                  <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-1">
                                    <Check size={10} strokeWidth={3} /> Cor Ativa
                                  </span>
                                ) : (
                                  <span className="text-[8px] font-bold text-white/40 uppercase tracking-wider">
                                    Clique para usar
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Delete Button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeColorFromFavorites(colorHex);
                              }}
                              className="p-2 rounded-xl text-white/40 hover:text-red-400 hover:bg-red-500/20 transition-all border border-transparent hover:border-red-500/30"
                              title="Remover das cores salvas"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* Empty State */
                    <div className="flex flex-col items-center justify-center p-8 bg-black/30 rounded-3xl border border-dashed border-white/10 text-center space-y-3">
                      <div className="p-4 bg-indigo-500/10 text-indigo-400 rounded-2xl border border-indigo-500/20">
                        <Bookmark size={32} />
                      </div>
                      <div className="flex flex-col items-center">
                        <span className="text-sm font-black text-white uppercase tracking-wider">
                          Nenhuma Cor Salva
                        </span>
                        <p className="text-xs text-white/50 font-medium max-w-xs mt-1">
                          Escolha qualquer cor na lateral direita ou seletor e clique em <strong>Salvar Cor</strong> para ela vir para cá!
                        </p>
                      </div>
                      <button
                        onClick={() => saveColorToFavorites(currentColor)}
                        className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg active:scale-95 transition-all flex items-center gap-2 mt-2"
                      >
                        <Plus size={16} />
                        <span>Salvar Cor Atual ({currentColor.toUpperCase()})</span>
                      </button>
                    </div>
                  )}

                  {/* Minhas Paletas Extraídas por Foto */}
                  {userPalettes.length > 0 && (
                    <div className="flex flex-col gap-2 pt-3 border-t border-white/10 mt-1">
                      <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest px-1">
                        🖼️ Paletas Extraídas Salvas ({userPalettes.length})
                      </span>
                      <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto custom-scrollbar">
                        {userPalettes.map((pal, pIdx) => (
                          <div key={`ext-pal-${pIdx}`} className="p-3 bg-[#111118] border border-indigo-500/30 rounded-2xl flex flex-col gap-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-black text-indigo-300 uppercase tracking-wider">{pal.name}</span>
                              <button
                                onClick={() => {
                                  sound.playClick();
                                  setUserPalettes(prev => prev.filter((_, i) => i !== pIdx));
                                }}
                                className="p-1 text-white/40 hover:text-red-400 transition-colors"
                                title="Excluir paleta"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <div className="grid grid-cols-8 gap-1.5 pt-1">
                              {pal.colors.map((c, i) => (
                                <div
                                  key={i}
                                  role="button"
                                  onClick={() => {
                                    selectColor(c);
                                    sound.playColorSound();
                                  }}
                                  className={`w-full aspect-square rounded-lg border transition-all cursor-pointer hover:scale-110 ${
                                    currentColor.toLowerCase() === c.toLowerCase() ? 'border-indigo-400 scale-110 shadow-lg' : 'border-white/10'
                                  }`}
                                  style={{ backgroundColor: c || "transparent" }}
                                  title={c ? c.toUpperCase() : ""}
                                />
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              {/* FILL PANEL */}
              {activePanel === "fill" && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col items-center gap-1 mb-2">
                    <div className="text-lg font-bold text-white tracking-tight uppercase">Balde de Tinta</div>
                    <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Cores Rápidas</div>
                  </div>
                  
                  {/* Default Swatches */}
                  <div className="grid grid-cols-5 gap-2">
                    {["#000000", "#FFFFFF", "#FF0000", "#00FF00", "#0000FF", "#FFFF00", "#00FFFF", "#FF00FF", "#FFA500", "#800080", "#808080", "#8B4513", "#FFC0CB", "#A52A2A", "#FFD700"].map((c, i) => (
                      <button
                        key={`fill-swatch-${i}-${c}`}
                        onClick={() => selectColor(c)}
                        className={`aspect-square rounded-xl border-2 shrink-0 transition-all hover:scale-110 ${
                          currentColor.toLowerCase() === c.toLowerCase()
                            ? "border-white shadow-lg shadow-white/10 scale-110"
                            : "border-white/10 hover:border-white/30"
                        }`}
                        style={{ backgroundColor: c }}
                        title={c.toUpperCase()}
                      />
                    ))}
                  </div>

                  {/* Recent Colors */}
                  {colorHistory.length > 0 && (
                    <div className="flex flex-col gap-2 pt-4 border-t border-white/5">
                      <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Recentes</span>
                      <div className="flex flex-wrap gap-2">
                        {colorHistory.map((c, i) => (
                          <button
                            key={`fill-recent-${i}-${c}`}
                            onClick={() => selectColor(c)}
                            className={`w-8 h-8 rounded-lg border-2 shrink-0 transition-all hover:scale-110 ${
                              currentColor.toLowerCase() === c.toLowerCase()
                                ? "border-white shadow-lg shadow-white/10 scale-110"
                                : "border-white/10 hover:border-white/30"
                            }`}
                            style={{ backgroundColor: c }}
                            title={c.toUpperCase()}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <button
                    onClick={() => togglePanel("colors")}
                    className="w-full mt-2 py-3 rounded-xl border border-white/10 bg-[#111] hover:bg-[#222] text-xs font-bold text-white/60 uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                  >
                    <Palette size={14} /> Mais Cores
                  </button>
                </div>
              )}
              {/* PENCIL PANEL - SELETOR DE PINCÉIS PROFISSIONAL */}
              {activePanel === "pencil" &&
                (() => {
                  const ALL_BRUSHES: { id: BrushType; label: string; cat: string; desc: string }[] = [
                    { id: "solid-square", label: "Pixel Quad", cat: "Básicos", desc: "Traço clássico pixel a pixel" },
                    { id: "solid-circle", label: "G-Pen Redondo", cat: "Básicos", desc: "Ponta arredondada suave" },
                    { id: "soft", label: "Nanquim Fumê", cat: "Básicos", desc: "Bordas desbotadas macias" },
                    { id: "marker", label: "Marcador", cat: "Básicos", desc: "Marcador de texto reto" },
                    { id: "spray", label: "Spray Aerógrafo", cat: "Texturas", desc: "Poeira de pixels espalhados" },
                    { id: "noise", label: "Ruído Pixel", cat: "Texturas", desc: "Granulação aleatória" },
                    { id: "dither", label: "Dither Sombra", cat: "Texturas", desc: "Xadrez para sombreamento" },
                    { id: "gradient", label: "Degradê Dual", cat: "Texturas", desc: "Fundido gradiente" },
                    { id: "splatter", label: "Manchas", cat: "Texturas", desc: "Respingos artísticos" },
                    { id: "horizontal", label: "Linha Horiz.", cat: "Hachuras", desc: "Linhas horizontais" },
                    { id: "vertical", label: "Linha Vert.", cat: "Hachuras", desc: "Linhas verticais" },
                    { id: "diagonal", label: "Diagonal", cat: "Hachuras", desc: "Linhas inclinadas 45°" },
                    { id: "cross", label: "Cruz / Hachura", cat: "Hachuras", desc: "Cruzado para sombras" },
                    { id: "grid", label: "Grade Redes", cat: "Hachuras", desc: "Padrão de rede" },
                    { id: "stars", label: "Constelação", cat: "Especiais", desc: "Grupo de micro estrelas" },
                    { id: "star", label: "Estrela Brilho", cat: "Especiais", desc: "Estrelas individuais" },
                    { id: "heart", label: "Coração", cat: "Especiais", desc: "Pintura de corações" },
                    { id: "diamond", label: "Diamante", cat: "Especiais", desc: "Forma de diamante" },
                    { id: "hexagon", label: "Hexágono", cat: "Formas", desc: "Polígono de 6 lados" },
                    { id: "triangle", label: "Triângulo", cat: "Formas", desc: "Forma triangular" },
                    { id: "ring", label: "Anel / Círculo", cat: "Formas", desc: "Círculo vazado" },
                    { id: "leaves", label: "Folha / Natureza", cat: "Especiais", desc: "Textura vegetal" },
                    { id: "clouds", label: "Nuvem Suave", cat: "Texturas", desc: "Camada de nuvem" },
                    { id: "marble", label: "Mármore", cat: "Texturas", desc: "Veios de pedra" },
                    { id: "wood", label: "Madeira", cat: "Texturas", desc: "Textura amadeirada" }
                  ];

                  const categories = ["Todos", "Favoritos", "Básicos", "Texturas", "Hachuras", "Especiais"];

                  const filteredBrushes = ALL_BRUSHES.filter(b => {
                    if (activeBrushCategory === "Favoritos") return favoriteBrushes.includes(b.id);
                    if (activeBrushCategory === "Todos") return true;
                    return b.cat === activeBrushCategory;
                  });

                  const toggleFavoriteBrush = (
                    e: React.MouseEvent,
                    brushId: BrushType
                  ) => {
                    e.stopPropagation();
                    sound.playClick();
                    setFavoriteBrushes((prev) =>
                      prev.includes(brushId)
                        ? prev.filter((id) => id !== brushId)
                        : [...prev, brushId]
                    );
                  };

                  const getBrushIcon = (id: string) => {
                    switch (id) {
                      case "solid-square": return <Square size={18} className="text-blue-400" />;
                      case "solid-circle": return <Circle size={18} className="text-cyan-400" />;
                      case "soft": return <Droplet size={18} className="text-indigo-400" />;
                      case "marker": return <Pencil size={18} className="text-amber-400" />;
                      case "spray": return <Palette size={18} className="text-purple-400" />;
                      case "noise": return <Grid size={18} className="text-emerald-400" />;
                      case "dither": return <Grid size={18} className="text-teal-400" />;
                      case "stars": case "star": return <Star size={18} className="text-yellow-400" />;
                      case "heart": return <span className="text-pink-400 font-black text-sm">♥</span>;
                      case "sun": case "gradient": return <Sun size={18} className="text-orange-400" />;
                      case "moon": return <Moon size={18} className="text-blue-300" />;
                      case "cross": case "horizontal": case "vertical": case "diagonal": return <Minus size={18} className="text-gray-300 rotate-45" />;
                      default: return <Brush size={18} className="text-blue-400" />;
                    }
                  };

                  return (
                    <div className="flex flex-col gap-4 p-1">
                      {/* Sliders de Calibre e Opacidade */}
                      <div className="space-y-4 pb-2 border-b border-white/10">
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black text-white/50 uppercase tracking-wider">
                              {currentTool === "eraser" ? "Tamanho da Borracha" : "Tamanho do Traço"}
                            </span>
                            <span className="text-sm font-black text-[var(--accent-color)] bg-[var(--accent-color)]/10 px-2 py-0.5 rounded-md border border-[var(--accent-color)]/20">
                              {currentTool === "eraser" ? eraserSize : brushSize}px
                            </span>
                          </div>
                          <input
                            type="range"
                            min="1"
                            max="100"
                            value={currentTool === "eraser" ? eraserSize : brushSize}
                            onChange={(e) => {
                              if (currentTool === "eraser") {
                                setEraserSize(parseInt(e.target.value));
                              } else {
                                setBrushSize(parseInt(e.target.value));
                              }
                            }}
                            className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[var(--accent-color)]"
                          />
                        </div>

                        {currentTool === "pencil" && (
                          <div className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/10">
                            <div className="flex flex-col">
                              <span className="text-xs font-bold text-white uppercase">Traço Perfeito (AI)</span>
                              <span className="text-[8px] text-gray-400 font-bold uppercase tracking-wider">Limpa esquinas e curvas automaticamente</span>
                            </div>
                            <button
                              onClick={() => { sound.playClick(); setPerfectStrokeEnabled(!perfectStrokeEnabled); }}
                              className={`w-10 h-5 rounded-full p-0.5 transition-all ${perfectStrokeEnabled ? 'bg-[var(--accent-color)]' : 'bg-gray-700'}`}
                            >
                              <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-300 ${perfectStrokeEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
                            </button>
                          </div>
                        )}

                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black text-white/50 uppercase tracking-wider">
                              Opacidade
                            </span>
                            <span className="text-sm font-black text-white bg-white/10 px-2 py-0.5 rounded-md border border-white/10">
                              {Math.round(brushOpacity * 100)}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min="0.1"
                            max="1"
                            step="0.05"
                            value={brushOpacity}
                            onChange={(e) => setBrushOpacity(parseFloat(e.target.value))}
                            className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[var(--accent-color)]"
                          />
                        </div>
                      </div>

                      {/* Abas de Categorias de Pincéis */}
                      <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar pb-1">
                        {categories.map((cat) => (
                          <button
                            key={cat}
                            onClick={() => { sound.playClick(); setActiveBrushCategory(cat); }}
                            className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider whitespace-nowrap transition-all ${
                              activeBrushCategory === cat
                                ? "bg-[var(--accent-color)] text-white shadow-lg shadow-[var(--accent-color)]/20"
                                : "bg-white/5 text-gray-400 hover:text-white hover:bg-white/10"
                            }`}
                          >
                            {cat === "Favoritos" ? "★ Favoritos" : cat}
                          </button>
                        ))}
                      </div>

                      {/* Lista de Cartões de Pincéis Organizados */}
                      <div className="max-h-[38vh] overflow-y-auto pr-1 hide-scrollbar grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {filteredBrushes.length === 0 ? (
                          <div className="col-span-full py-8 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">
                            Nenhum pincel nesta categoria
                          </div>
                        ) : (
                          filteredBrushes.map((type) => {
                            const isFav = favoriteBrushes.includes(type.id);
                            const isSelected = brushType === type.id;

                            return (
                              <button
                                key={type.id}
                                onClick={() => { sound.playClick(); setBrushType(type.id as BrushType); }}
                                className={`group relative flex items-center gap-3 p-2.5 rounded-2xl border transition-all text-left ${
                                  isSelected
                                    ? "bg-[#1f1f2e] border-[var(--accent-color)] shadow-[0_4px_20px_rgba(99,102,241,0.3)] ring-1 ring-[var(--accent-color)]/50 scale-[1.02]"
                                    : "bg-[#14141e]/80 hover:bg-[#1a1a28] border-white/10 hover:border-white/20"
                                }`}
                              >
                                {/* Ícone Ilustrativo Nítido */}
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-all ${
                                  isSelected 
                                    ? "bg-[var(--accent-color)]/20 border-[var(--accent-color)]/40 shadow-inner" 
                                    : "bg-white/5 border-white/10 group-hover:bg-white/10"
                                }`}>
                                  {getBrushIcon(type.id)}
                                </div>

                                {/* Informações do Pincel (Sem cortes!) */}
                                <div className="flex flex-col min-w-0 flex-1">
                                  <span className={`text-[11px] font-bold truncate leading-tight ${isSelected ? "text-white" : "text-gray-200 group-hover:text-white"}`}>
                                    {type.label}
                                  </span>
                                  <span className="text-[8px] font-semibold text-gray-400 truncate mt-0.5">
                                    {type.desc}
                                  </span>
                                </div>

                                {/* Botão Estrela Favorito */}
                                <button
                                  onClick={(e) => toggleFavoriteBrush(e, type.id as BrushType)}
                                  className="p-1 rounded-lg hover:bg-white/10 text-gray-500 hover:text-yellow-400 transition-colors shrink-0"
                                  title="Favoritar Pincel"
                                >
                                  <Star
                                    size={13}
                                    className={isFav ? "fill-yellow-400 text-yellow-400" : "opacity-40 hover:opacity-100"}
                                  />
                                </button>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })()}

              {!isPreviewMode && activePanel === "layers" && (
                <LayerPanel
                  layers={frames[currentFrame].layers}
                  currentLayer={currentLayer}
                  isPro={isPro}
                  setIsPreviewMode={setIsPreviewMode}
                  setPreviousCanvasColor={setPreviousCanvasColor}
                  setCurrentLayer={(idx) => {
                    setCurrentLayer(idx);
                    triggerLayerFlash(frames[currentFrame].layers[idx].id);
                  }}
                  addLayer={addLayer}
                  deleteLayer={deleteLayer}
                  toggleLayerVisibility={toggleLayerVisibility}
                  toggleLayerLock={toggleLayerLock}
                  reorderLayers={reorderLayers}
                  renameLayer={renameLayer}
                  duplicateLayer={duplicateLayer}
                  updateLayerOpacity={updateLayerOpacity}
                  moveLayer={moveLayer}
                  moveToLimit={moveToLimit}
                  triggerLayerFlash={triggerLayerFlash}
                  width={width}
                  height={height}
                  transparentBackground={transparentBackground}
                  setTransparentBackground={setTransparentBackground}
                  canvasBackgroundColor={canvasBackgroundColor}
                  setCanvasBackgroundColor={setCanvasBackgroundColor}
                  setShowUpgradeModal={setShowUpgradeModal}
                />
              )}

              {activePanel === "frames" && (
                <FramePanel
                  frames={frames}
                  setFrames={setFrames}
                  currentFrame={currentFrame}
                  setCurrentFrame={setCurrentFrame}
                  addFrame={addFrame}
                  deleteFrame={deleteFrame}
                  reorderFrames={reorderFrames}
                  width={width}
                  height={height}
                  fps={fps}
                  setFps={setFps}
                  onionSkin={onionSkin}
                  setOnionSkin={setOnionSkin}
                  onionSkinPast={onionSkinPast}
                  setOnionSkinPast={setOnionSkinPast}
                  onionSkinFuture={onionSkinFuture}
                  setOnionSkinFuture={setOnionSkinFuture}
                  deleteAllFrames={deleteAllFrames}
                  isPlaying={isPlaying}
                  onTogglePlay={() => setIsPlaying((p) => !p)}
                  isPro={isPro}
                  setShowUpgradeModal={setShowUpgradeModal}
                  audioClips={audioClips}
                  onOpenAudioFx={() => setShowAudioFxModal(true)}
                  isDocked={timelineDocked}
                  onToggleDock={() => setTimelineDocked((prev) => !prev)}
                />
              )}


            </div>
          </div>
        </div>
      )}

      {/* Docked Bottom Animation Strip (when timelineDocked = true) */}
      {!isPreviewMode && activePanel === "frames" && timelineDocked && uiVisible && (
        <DockedTimelineStrip
          frames={frames}
          setFrames={setFrames}
          currentFrame={currentFrame}
          setCurrentFrame={setCurrentFrame}
          addFrame={addFrame}
          deleteFrame={deleteFrame}
          width={width}
          height={height}
          fps={fps}
          setFps={setFps}
          onionSkin={onionSkin}
          setOnionSkin={setOnionSkin}
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          audioClips={audioClips}
          onOpenAudioFx={() => setShowAudioFxModal(true)}
          onUndock={() => setTimelineDocked(false)}
          onClose={() => setActivePanel(null)}
        />
      )}

      {/* Audio FX & Music Studio Modal */}
      <AudioFxPanel
        isOpen={showAudioFxModal}
        onClose={() => setShowAudioFxModal(false)}
        framesCount={frames.length}
        currentFrame={currentFrame}
        setCurrentFrame={setCurrentFrame}
        audioClips={audioClips}
        setAudioClips={setAudioClips}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
      />

      {/* Estúdio Interativo Pixel Art Voxel 3D */}
      <VoxelStudioModal
        isOpen={showVoxelStudioModal}
        onClose={() => setShowVoxelStudioModal(false)}
        source2D={
          showVoxelStudioModal
            ? (() => {
                const flat = new Array(width * height).fill("");
                const layers = frames[currentFrame]?.layers || [];
                for (const l of layers) {
                  if (!l.visible) continue;
                  for (let i = 0; i < l.data.length; i++) {
                    if (l.data[i] && l.data[i] !== "transparent") flat[i] = l.data[i];
                  }
                }
                return { pixels: flat, width, height, name: config.name };
              })()
            : null
        }
      />
      <AnimatePresence>
        {!isPreviewMode && activePanel === "resize" && (
          <AjustesPanel
            initialTab={ajustesInitialTab}
            setActivePanel={setActivePanel}
            setShowExportModal={setShowExportModal}
            setShowTutorials={setShowTutorials}
            resizeInput={resizeInput}
            setResizeInput={setResizeInput}
            applyResize={applyResize}
            appBackground={appBackground}
            setAppBackground={setAppBackground}
            bgBlur={bgBlur}
            setBgBlur={setBgBlur}
            bgBrightness={bgBrightness}
            setBgBrightness={setBgBrightness}
            bgmEnabled={bgmEnabled}
            toggleBgm={toggleBgm}
            sfxEnabled={sfxEnabled}
            toggleSfx={toggleSfx}
            sound={sound}
            uiScale={uiScale}
            setUiScale={setUiScale}
            showUiToggle={showUiToggle}
            setShowUiToggle={setShowUiToggle}
            showCanvasBorder={showCanvasBorder}
            setShowCanvasBorder={setShowCanvasBorder}
            gridMode={gridMode}
            setGridMode={setGridMode}
            gridOnlyOnZoom={gridOnlyOnZoom}
            setGridOnlyOnZoom={setGridOnlyOnZoom}
            gridSize={gridSize}
            setGridSize={setGridSize}
            isPro={isPro}
            setShowUpgradeModal={setShowUpgradeModal}
            setIsPreviewMode={setIsPreviewMode}
            setPreviousAppBackground={setPreviousAppBackground}
            layoutMode={layoutMode}
            setLayoutMode={setLayoutMode}
            shortcuts={shortcuts}
            setShortcuts={setShortcuts}
            shortcutConfigMode={shortcutConfigMode}
            setShortcutConfigMode={setShortcutConfigMode}
            desktopMode={desktopMode}
            setDesktopMode={setDesktopMode}
            autoShadingActive={autoShadingActive}
            setAutoShadingActive={setAutoShadingActive}
            onCleanJaggies={() => {
              const activeLayers = frames[currentFrame]?.layers || [];
              if (currentLayer >= 0 && currentLayer < activeLayers.length) {
                const targetLayer = activeLayers[currentLayer];
                const { cleanedData, removedCount } = cleanPixelJaggies(targetLayer.data, width, height);
                if (removedCount > 0) {
                  const newLayers = activeLayers.map((l, idx) =>
                    idx === currentLayer ? { ...l, data: cleanedData } : l
                  );
                  const newFrames = [...frames];
                  newFrames[currentFrame] = { ...newFrames[currentFrame], layers: newLayers };
                  setFrames(newFrames);
                  saveToHistory(newLayers, frames[currentFrame]?.texts || []);
                  sound.playAction();
                }
              }
            }}
          />
        )}
      </AnimatePresence>



      {/* Export Modal */}
      <AnimatePresence>
        {showExportModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[var(--bg-panel)] border border-[var(--border-subtle)] rounded-2xl p-6 w-full max-w-sm shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white">
                  Exportar Projeto
                </h2>
                <button
                  onClick={() => setShowExportModal(false)}
                  className="text-[var(--text-muted)] hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="mb-4">
                    <label className="block text-xs font-black text-[var(--accent-color)] mb-2 uppercase tracking-[0.2em]">
                      Formatos Comuns
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => { setExportType("image"); sound.playClick(); }}
                        className={`w-full py-4 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all duration-300 transform text-xs font-black uppercase tracking-wider relative overflow-hidden group ${
                          exportType === "image"
                            ? "bg-[var(--accent-color)]/20 border-[var(--accent-color)] text-[var(--accent-color)] shadow-[0_0_20px_rgba(var(--accent-color-rgb),0.4)] scale-[1.02]"
                            : "bg-[var(--bg-element)] border-[var(--border-strong)] text-[var(--text-muted)] hover:border-[var(--accent-color)]/50 hover:text-white hover:-translate-y-1 hover:shadow-lg"
                        }`}
                      >
                        {exportType === "image" && (
                           <div className="absolute inset-0 bg-gradient-to-tr from-[var(--accent-color)]/0 via-[var(--accent-color)]/10 to-[var(--accent-color)]/0 opacity-50 animate-pulse pointer-events-none" />
                        )}
                        <Download size={24} className={`transition-transform duration-300 ${exportType === "image" ? "scale-110" : "group-hover:scale-110"}`} />
                        Imagem (PNG)
                      </button>
                      <button
                        onClick={() => { setExportType("gif"); sound.playClick(); }}
                        className={`w-full py-4 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all duration-300 transform text-xs font-black uppercase tracking-wider relative overflow-hidden group ${
                          exportType === "gif"
                            ? "bg-red-500/20 border-red-500 text-red-500 shadow-[0_0_20px_rgba(239,68,68,0.4)] scale-[1.02]"
                            : "bg-[var(--bg-element)] border-[var(--border-strong)] text-[var(--text-muted)] hover:border-red-500/50 hover:text-white hover:-translate-y-1 hover:shadow-lg"
                        }`}
                      >
                         {exportType === "gif" && (
                           <div className="absolute inset-0 bg-gradient-to-tr from-red-500/0 via-red-500/10 to-red-500/0 opacity-50 animate-pulse pointer-events-none" />
                        )}
                        <Film size={24} className={`transition-transform duration-300 ${exportType === "gif" ? "scale-110" : "group-hover:scale-110"}`} />
                        Animação (GIF)
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-[#8b5cf6] mb-2 uppercase tracking-[0.2em] flex items-center gap-2">
                      <Gamepad size={14} /> Para Game Devs
                    </label>
                    <div className="flex flex-col gap-3">
                      <button
                        onClick={() => { setExportType("spritesheet"); sound.playClick(); }}
                        className={`w-full py-3.5 rounded-xl border-2 flex items-center justify-center gap-3 transition-all duration-300 transform text-xs font-black uppercase tracking-wider relative overflow-hidden group ${
                          exportType === "spritesheet"
                            ? "bg-[#8b5cf6]/20 border-[#8b5cf6] text-[#8b5cf6] shadow-[0_0_20px_rgba(139,92,246,0.4)] scale-[1.02]"
                            : "bg-[var(--bg-element)] border-[var(--border-strong)] text-[var(--text-muted)] hover:border-[#8b5cf6]/50 hover:text-white hover:-translate-y-1 hover:shadow-lg"
                        }`}
                      >
                         {exportType === "spritesheet" && (
                           <div className="absolute inset-0 bg-gradient-to-r from-[#8b5cf6]/0 via-[#8b5cf6]/10 to-[#8b5cf6]/0 opacity-50 animate-pulse pointer-events-none" />
                        )}
                        <LayersIcon size={20} className={`transition-transform duration-300 ${exportType === "spritesheet" ? "scale-110" : "group-hover:scale-110"}`} />
                        Sprite Sheet (PNG)
                      </button>

                      {/* Export Seamless Tilemap Texture PNG */}
                      <button
                        onClick={() => {
                          setShowExportModal(false);
                          exportSeamlessTexture(3);
                        }}
                        className="w-full p-3 rounded-xl border-2 border-amber-400/40 bg-amber-400/10 hover:bg-amber-400 text-amber-300 hover:text-black font-black text-xs uppercase tracking-wider transition-all flex items-center justify-between shadow-lg active:scale-95 group"
                      >
                        <div className="flex items-center gap-2.5">
                          <Grid size={18} className="text-amber-400 group-hover:text-black" />
                          <div className="flex flex-col text-left">
                            <span className="leading-tight">Textura Contínua (Tilemap 3x3)</span>
                            <span className="text-[9px] font-bold opacity-60">PNG montado para jogos/cenários</span>
                          </div>
                        </div>
                        <Download size={16} />
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[var(--text-muted)] mb-2">
                    Resolução
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      onClick={() => { setExportResolution("normal"); sound.playClick(); }}
                      className={`py-3 rounded-xl border transition-all duration-300 transform text-sm font-medium relative overflow-hidden group ${
                        exportResolution === "normal"
                          ? "bg-[var(--accent-color)] border-[var(--accent-color)] text-white shadow-[0_0_15px_rgba(var(--accent-color-rgb),0.5)] scale-105"
                          : "bg-[var(--bg-element)] border-[var(--border-strong)] text-[var(--text-muted)] hover:border-[var(--accent-color)]/50 hover:text-white hover:scale-105 hover:shadow-md"
                      }`}
                    >
                      {exportResolution === "normal" && (
                           <div className="absolute inset-0 bg-white/20 opacity-50 animate-pulse pointer-events-none" />
                      )}
                      Normal
                    </button>
                    <button
                      onClick={() => {
                        setExportResolution("hd");
                        sound.playClick();
                      }}
                      className={`py-3 rounded-xl border transition-all duration-300 transform text-sm font-medium relative overflow-hidden group ${
                        exportResolution === "hd"
                          ? "bg-[var(--accent-color)] border-[var(--accent-color)] text-white shadow-[0_0_15px_rgba(var(--accent-color-rgb),0.5)] scale-105"
                          : "bg-[var(--bg-element)] border-[var(--border-strong)] text-[var(--text-muted)] hover:border-[var(--accent-color)]/50 hover:text-white hover:scale-105 hover:shadow-md"
                      }`}
                    >
                       {exportResolution === "hd" && (
                           <div className="absolute inset-0 bg-white/20 opacity-50 animate-pulse pointer-events-none" />
                      )}
                      HD
                    </button>
                    <button
                      onClick={() => {
                        setExportResolution("4k");
                        sound.playClick();
                      }}
                      className={`py-3 rounded-xl border transition-all duration-300 transform text-sm font-medium relative overflow-hidden group ${
                        exportResolution === "4k"
                          ? "bg-[var(--accent-color)] border-[var(--accent-color)] text-white shadow-[0_0_15px_rgba(var(--accent-color-rgb),0.5)] scale-105"
                          : "bg-[var(--bg-element)] border-[var(--border-strong)] text-[var(--text-muted)] hover:border-[var(--accent-color)]/50 hover:text-white hover:scale-105 hover:shadow-md"
                      }`}
                    >
                       {exportResolution === "4k" && (
                           <div className="absolute inset-0 bg-white/20 opacity-50 animate-pulse pointer-events-none" />
                      )}
                      4K
                    </button>
                    <button
                      onClick={() => {
                        setExportResolution("8k");
                        sound.playClick();
                      }}
                      className={`py-2 rounded-lg border transition-colors text-sm font-medium relative ${
                        exportResolution === "8k"
                          ? "bg-[var(--accent-color)] border-[var(--accent-color)] text-white"
                          : "bg-[var(--bg-element)] border-[var(--border-strong)] text-[var(--text-muted)] hover:text-white"
                      }`}
                    >
                      8K
                    </button>
                    <button
                      onClick={() => {
                        setExportResolution("16k");
                        sound.playClick();
                      }}
                      className={`py-2 rounded-lg border transition-colors text-sm font-medium relative ${
                        exportResolution === "16k"
                          ? "bg-[var(--accent-color)] border-[var(--accent-color)] text-white"
                          : "bg-[var(--bg-element)] border-[var(--border-strong)] text-[var(--text-muted)] hover:text-white"
                      }`}
                    >
                      16K
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => {
                    sound.playClick();
                    if (exportType === "image") exportImage();
                    else if (exportType === "spritesheet") exportSpriteSheet();
                    else exportGif();
                  }}
                  disabled={isExporting}
                  className={`w-full font-semibold p-4 rounded-xl transition-all text-lg shadow-lg flex items-center justify-center gap-2 ${
                    isExporting
                      ? "bg-[#444] text-[var(--text-muted)] cursor-not-allowed"
                      : exportType === "image"
                      ? "bg-[var(--accent-color)] hover:bg-[#2563eb] text-white shadow-[#3b82f6]/20"
                      : "bg-[#8b5cf6] hover:bg-[#7c3aed] text-white shadow-[#8b5cf6]/20"
                  }`}
                >
                  {isExporting ? "Exportando..." : "Exportar"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={() => setShowShareModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-[var(--bg-panel)] border border-[var(--border-subtle)] rounded-2xl p-6 w-full max-w-sm shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Share2 size={22} className="text-[#5865F2]" /> Compartilhar
                </h2>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="text-[var(--text-muted)] hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-3">
                {/* Preview */}
                <div
                  className="w-full aspect-square max-h-[180px] bg-[var(--bg-element)] rounded-xl overflow-hidden flex items-center justify-center border border-[var(--border-strong)] mb-4"
                  style={{
                    backgroundImage:
                      "conic-gradient(var(--bg-panel) 90deg, var(--bg-surface) 90deg 180deg, var(--bg-panel) 180deg 270deg, var(--bg-surface) 270deg)",
                    backgroundSize: "12px 12px",
                  }}
                >
                  {config.thumbnail ? (
                    <img
                      src={config.thumbnail}
                      alt="Preview"
                      className="max-w-[80%] max-h-[80%] object-contain"
                      style={{ imageRendering: "pixelated" }}
                    />
                  ) : (
                    <span className="text-[var(--text-muted)] text-sm font-bold">
                      Sua Arte Aqui
                    </span>
                  )}
                </div>

                <p className="text-xs text-[var(--text-muted)] text-center mb-2">
                  Sua arte será compartilhada com a marca{" "}
                  <span className="text-[var(--accent-color)] font-bold">
                    DragonArt \uD83D\uDC09
                  </span>
                </p>

                {/* Native Share (mobile) */}
                {typeof navigator !== "undefined" && navigator.share && (
                  <button
                    onClick={() => shareArt("native")}
                    disabled={shareStatus === "generating"}
                    className="w-full py-3 px-4 rounded-xl font-bold text-white bg-gradient-to-r from-[#5865F2] to-[#7289DA] hover:brightness-110 transition-all flex items-center justify-center gap-3 shadow-lg shadow-[#5865F2]/20"
                  >
                    <ExternalLink size={18} />
                    Compartilhar (Discord, WhatsApp...)
                  </button>
                )}

                {/* Copy to clipboard */}
                <button
                  onClick={() => shareArt("clipboard")}
                  disabled={shareStatus === "generating"}
                  className="w-full py-3 px-4 rounded-xl font-bold text-white bg-[var(--bg-element)] border border-[var(--border-strong)] hover:border-[var(--accent-color)] hover:bg-[var(--bg-surface)] transition-all flex items-center justify-center gap-3"
                >
                  <Copy size={18} />
                  Copiar Imagem
                </button>

                {/* Download */}
                <button
                  onClick={() => shareArt("download")}
                  disabled={shareStatus === "generating"}
                  className="w-full py-3 px-4 rounded-xl font-bold text-white bg-[var(--bg-element)] border border-[var(--border-strong)] hover:border-green-500 hover:bg-green-500/10 transition-all flex items-center justify-center gap-3"
                >
                  <Download size={18} />
                  Baixar PNG (com marca)
                </button>

                {/* Discord link */}
                <a
                  href="https://discord.gg/nVhedfdR"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 rounded-xl font-bold text-white bg-[#5865F2]/10 border border-[#5865F2]/30 hover:bg-[#5865F2] hover:border-[#5865F2] transition-all flex items-center justify-center gap-3 text-sm"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="shrink-0"
                  >
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                  </svg>
                  Poste no Discord da Comunidade
                </a>

                {/* Status feedback */}
                <AnimatePresence>
                  {shareStatus !== "idle" && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className={`w-full py-3 rounded-xl text-center font-bold text-sm ${
                        shareStatus === "generating"
                          ? "bg-blue-500/20 text-blue-400"
                          : shareStatus === "success"
                          ? "bg-green-500/20 text-green-400"
                          : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {shareStatus === "generating" && "⏳ Gerando imagem..."}
                      {shareStatus === "success" &&
                        "✅ Compartilhado com sucesso!"}
                      {shareStatus === "error" &&
                        "❌ Erro ao compartilhar. Tente novamente."}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Save Prompt Modal */}
      <AnimatePresence>
        {showSavePrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={() => setShowSavePrompt(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-[var(--bg-panel)] rounded-2xl p-6 max-w-sm w-full border border-[var(--border-subtle)] shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white text-center flex-1">
                  Salvar Projeto?
                </h2>
                <button
                  onClick={() => setShowSavePrompt(false)}
                  className="text-[var(--text-muted)] hover:text-white transition-colors p-1 rounded-full hover:bg-[var(--bg-element)]"
                >
                  <X size={20} />
                </button>
              </div>
              <p className="text-[var(--text-muted)] text-center mb-6">
                Deseja salvar onde parou antes de voltar ao menu?
              </p>

              <div className="flex flex-col gap-3">
                <button
                  onClick={() => {
                    sound.playClick();
                    saveProject();
                    onBack();
                  }}
                  className="w-full p-4 bg-[var(--accent-color)] text-white font-black rounded-xl shadow-lg border-b-4 border-black/20 active:border-b-0 active:translate-y-1 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-[10px]"
                >
                  <Save size={18} /> Salvar e Sair
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    onBack();
                  }}
                  className="w-full p-4 bg-red-500 text-white font-black rounded-xl shadow-lg border-b-4 border-black/20 active:border-b-0 active:translate-y-1 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-[10px]"
                >
                  <X size={18} /> Sair sem Salvar
                </button>
                <button
                  onClick={() => setShowSavePrompt(false)}
                  className="w-full p-4 bg-[var(--bg-element)] text-[var(--text-muted)] font-black rounded-xl shadow-lg border-b-4 border-black/20 active:border-b-0 active:translate-y-1 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-[10px]"
                >
                  Cancelar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dica de Primeira Vez da Lixeira (aparece 1x ao apagar ou desfazer algo) */}
      <AnimatePresence>
        {showTrashFirstTip && !showDeletedHistory && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.95 }}
            className="fixed top-[68px] sm:top-[76px] left-1/2 -translate-x-1/2 z-[145] w-[320px] max-w-[92vw] pixel-floating-panel rounded-lg p-3.5 border-2 border-[#f5c258] shadow-[0_12px_34px_rgba(0,0,0,0.85)] text-[#f6ead3]"
          >
            <div className="flex items-start gap-2.5">
              <div className="p-2 rounded bg-[#361614] border border-[#f5c258] text-[#f5c258] shrink-0 animate-bounce">
                <Trash2 size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-black uppercase text-[#f5c258] leading-tight">
                  Apagou ou desfez por acidente?
                </div>
                <p className="text-[11px] text-[#e2cfb0] mt-1 leading-snug">
                  Fica salvo automaticamente na <strong>Lixeira</strong> lá em cima! Você pode recuperar camadas, quadros ou ações desfeitas quando quiser.
                </p>
                <div className="flex items-center gap-2 mt-2.5">
                  <button
                    onClick={() => {
                      sound.playClick();
                      setShowTrashFirstTip(false);
                      setShowDeletedHistory(true);
                    }}
                    className="px-2.5 py-1 rounded bg-[var(--accent-color)] hover:brightness-110 text-[#fff6e3] text-[10px] font-black uppercase border border-[#f0c46c]"
                  >
                    Abrir Lixeira
                  </button>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setShowTrashFirstTip(false);
                    }}
                    className="px-2.5 py-1 rounded bg-[#1b120c] hover:bg-[#332318] text-[#d8c29d] text-[10px] font-bold uppercase border border-[#523722]"
                  >
                    Entendi
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lixeira de Itens Deletados e Desfeitos */}
      <AnimatePresence>
        {showDeletedHistory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-[150] flex items-center justify-center p-4"
            onClick={() => setShowDeletedHistory(false)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 18 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 18 }}
              className="pixel-floating-panel rounded-lg p-5 max-w-md w-full shadow-2xl flex flex-col max-h-[82vh] text-[#f6ead3]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center pb-3 mb-4 border-b-2 border-[#523722]">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded bg-[#361614] border border-[#8c3b32] text-[#f5b4ad]">
                    <Trash2 size={18} />
                  </div>
                  <div>
                    <h2 className="font-pixel text-xs sm:text-sm text-[#f6ead3] uppercase">
                      Lixeira ({deletedHistory.length})
                    </h2>
                    <p className="text-[10px] text-[#9c8262] font-bold">
                      Tudo que foi apagado ou desfeito neste projeto
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowDeletedHistory(false)}
                  className="p-1.5 bg-[#1b120c] hover:bg-[#38271c] text-[#d8c29d] hover:text-[#fff6e3] border border-[#523722] rounded transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {deletedHistory.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center py-12 text-[#9c8262]">
                  <Trash2 size={44} className="mb-3 opacity-25" />
                  <p className="text-sm font-bold text-[#d8c29d]">A lixeira está vazia</p>
                  <p className="text-[11px] text-[#9c8262] mt-1 text-center">
                    Camadas, quadros, limpezas e ações desfeitas aparecem aqui.
                  </p>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 custom-scrollbar">
                  {deletedHistory.map((item) => (
                    <div
                      key={item.id}
                      className="bg-[#1b120c] border-2 border-[#523722] hover:border-[#8b5a2b] rounded-md p-3 flex items-center justify-between gap-2 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase ${
                              item.type === "undo"
                                ? "bg-[#2a3552] text-[#a7c7ff]"
                                : item.type === "clear"
                                ? "bg-[#4a2f14] text-[#f5c258]"
                                : item.type === "layer"
                                ? "bg-[#3b2040] text-[#e5a8f5]"
                                : "bg-[#361614] text-[#f5b4ad]"
                            }`}
                          >
                            {item.type === "undo"
                              ? "Desfeito"
                              : item.type === "clear"
                              ? "Limpeza"
                              : item.type === "layer"
                              ? "Camada"
                              : "Quadro"}
                          </span>
                          <span className="font-bold text-xs text-[#f6ead3] truncate">
                            {item.name}
                          </span>
                        </div>
                        <div className="text-[10px] text-[#9c8262] font-semibold mt-1">
                          {new Date(item.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => restoreDeletedItem(item)}
                          className="px-2.5 py-1.5 bg-[var(--accent-color)] hover:brightness-110 text-[#fff6e3] text-[10px] font-black uppercase rounded border border-[#f0c46c] shadow-[0_2px_0_#090503] active:translate-y-0.5 transition-all"
                        >
                          Restaurar
                        </button>
                        <button
                          onClick={() => {
                            sound.playClick();
                            setDeletedHistory((prev) => prev.filter((i) => i.id !== item.id));
                          }}
                          title="Remover item da lixeira"
                          className="p-1.5 bg-[#291312] hover:bg-[#5c201b] text-[#f5b4ad] rounded border border-[#7f1d1d]"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {deletedHistory.length > 0 && (
                <div className="mt-4 pt-3 border-t-2 border-[#523722]">
                  {showClearHistoryConfirm ? (
                    <div className="flex flex-col gap-2.5">
                      <p className="text-xs text-[#fca5a5] font-bold text-center">
                        Tem certeza que deseja limpar toda a lixeira?
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setShowClearHistoryConfirm(false)}
                          className="flex-1 py-2.5 bg-[#1b120c] hover:bg-[#332318] text-[#f6ead3] font-bold text-xs rounded-md border border-[#523722] transition-colors"
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={() => {
                            sound.playClick();
                            setDeletedHistory([]);
                            setShowClearHistoryConfirm(false);
                          }}
                          className="flex-1 py-2.5 bg-[#7f1d1d] hover:bg-[#991b1b] text-[#fff6e3] font-black text-xs uppercase rounded-md border border-[#fca5a5]/40 transition-colors"
                        >
                          Sim, Limpar Tudo
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowClearHistoryConfirm(true)}
                      className="w-full py-2.5 bg-[#361614] hover:bg-[#5c201b] text-[#fca5a5] font-black text-xs uppercase rounded-md transition-colors border-2 border-[#7f1d1d] flex items-center justify-center gap-2"
                    >
                      <Trash2 size={18} /> Limpar Histórico
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drawing Tips & Interactive Guide Modal */}
      <DrawingTipsModal
        isOpen={showTutorials}
        onClose={() => setShowTutorials(false)}
        currentTool={currentTool}
        onStartInteractiveTour={() => setIsTutorialOpen(true)}
      />

      {/* Undo Delete Frame Animation */}
      {/* Tool Shortcut Indicator Toast */}
      <AnimatePresence>
        {toolIndicator && (
          <motion.div
            key={toolIndicator.timestamp}
            initial={{ opacity: 0, scale: 0.5, y: -20, x: "-50%" }}
            animate={{ opacity: 1, scale: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, scale: 0.8, y: -20, x: "-50%" }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="fixed top-24 left-1/2 z-[200] bg-[var(--bg-panel)] border-4 border-black px-6 py-4 flex items-center gap-4 pointer-events-none"
            style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,0.5)" }}
          >
            <div className="w-10 h-10 bg-[var(--accent-color)] flex items-center justify-center border-2 border-white shadow-inner">
              {toolIndicator.tool === "pencil" && (
                <Pencil size={24} color="white" />
              )}
              {toolIndicator.tool === "eraser" && (
                <Eraser size={24} color="white" />
              )}
              {toolIndicator.tool === "fill" && (
                <PaintBucket size={24} color="white" />
              )}
              {toolIndicator.tool === "erase-fill" && (
                <Eraser size={24} color="white" />
              )}
              {toolIndicator.tool === "picker" && (
                <Pipette size={24} color="white" />
              )}
              {toolIndicator.tool === "select" && (
                <Settings size={24} color="white" />
              )}
              {toolIndicator.tool === "shape" && (
                <Square size={24} color="white" />
              )}
              {toolIndicator.tool === "hand" && (
                <Hand size={24} color="white" />
              )}
              {toolIndicator.tool === "text" && (
                <Type size={24} color="white" />
              )}
              {toolIndicator.tool === ("Malha" as any) && (
                <Grid size={24} color="white" />
              )}
              {toolIndicator.tool === ("Som" as any) && (
                <Volume2 size={24} color="white" />
              )}
              {toolIndicator.tool === ("Limpar" as any) && (
                <Trash2 size={24} color="white" />
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-[var(--accent-color)] font-bold uppercase tracking-widest leading-tight">
                Ferramenta Selecionada
              </span>
              <span className="text-xl font-bold uppercase text-white font-sans drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]">
                {toolIndicator.tool === "erase-fill"
                  ? "Limpar Área"
                  : toolIndicator.tool === "picker"
                  ? "Conta-gotas"
                  : toolIndicator.tool === "pencil"
                  ? "Lápis"
                  : toolIndicator.tool === "eraser"
                  ? "Borracha"
                  : toolIndicator.tool === "fill"
                  ? "Balde"
                  : toolIndicator.tool === "select"
                  ? "Seleção"
                  : toolIndicator.tool === "shape"
                  ? "Formas"
                  : toolIndicator.tool === "hand"
                  ? "Mover"
                  : toolIndicator.tool === "text"
                  ? "Texto"
                  : toolIndicator.tool}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Indicador Discreto de Rotação da Folha (Canto inferior esquerdo, não bloqueia o canvas) */}
      {(Math.abs(Math.round(rotation)) >= 1 || isRotateKeyDown) && (
        <button
          onClick={() => { sound.playClick(); setRotation(0); }}
          className="fixed bottom-[72px] left-2 landscape:bottom-2.5 landscape:left-16 z-[180] bg-[#140d08]/90 hover:bg-[#241811] border border-[#8b5a2b] text-[#f5c258] px-2 py-1 rounded-md shadow-lg flex items-center gap-1.5 text-[10px] font-black transition-transform active:scale-95"
          title="Toque para resetar rotação para 0°"
        >
          <RotateCw size={11} className="shrink-0" />
          <span>{Math.round(rotation)}°</span>
          <span className="text-[#f5b4ad] text-[9px] ml-0.5">✕</span>
        </button>
      )}

      {/* Indicador Flutuante / Barra de Ajustes do Modo Seamless Tilemap (NA PARTE INFERIOR) */}
      <AnimatePresence>
        {seamlessMode && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[800] max-w-[96vw] overflow-x-auto hide-scrollbar flex items-center gap-2.5 p-2 bg-[#12121c]/95 backdrop-blur-2xl border-2 border-[var(--accent-color)]/60 rounded-3xl shadow-[0_15px_50px_rgba(0,0,0,0.5)] text-white shrink-0"
          >
            <div className="flex items-center gap-2 px-2 py-1 bg-[var(--accent-color)]/10 rounded-2xl border border-[var(--accent-color)]/20 shrink-0">
              <Grid size={16} className="text-[var(--accent-color)]" />
              <span className="text-[10px] font-black uppercase text-[var(--accent-color)] tracking-wider">
                Tilemap
              </span>
            </div>

            {/* Grid Type Selector */}
            <div className="flex items-center gap-1 shrink-0">
              {[
                { id: '3x3', label: '3x3' },
                { id: '5x5', label: '5x5' },
                { id: 'horizontal', label: 'Horiz' },
                { id: 'vertical', label: 'Vert' }
              ].map(mode => (
                <button
                  key={mode.id}
                  onClick={() => { sound.playClick(); setSeamlessType(mode.id as any); }}
                  className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black transition-all border ${
                    seamlessType === mode.id
                      ? 'bg-[var(--accent-color)] text-white border-[var(--accent-color)] shadow-md'
                      : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <div className="h-5 w-px bg-white/15 shrink-0" />

            {/* Opacity Control */}
            <div className="flex items-center gap-1 shrink-0">
              {[
                { val: 1.0, label: '100%' },
                { val: 0.6, label: '60%' },
                { val: 0.3, label: '30%' }
              ].map(op => (
                <button
                  key={op.label}
                  onClick={() => { sound.playClick(); setSeamlessOpacity(op.val); }}
                  className={`px-2 py-1.5 rounded-xl text-[9px] font-black transition-all border ${
                    seamlessOpacity === op.val
                      ? 'bg-[var(--accent-color)] text-white border-[var(--accent-color)]'
                      : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10'
                  }`}
                >
                  {op.label}
                </button>
              ))}
            </div>

            <div className="h-5 w-px bg-white/15 shrink-0" />

            {/* Border Lines Toggle */}
            <button
              onClick={() => { sound.playClick(); setSeamlessBorders(prev => !prev); }}
              className={`px-2.5 py-1.5 rounded-xl text-[9px] font-black transition-all border shrink-0 ${
                seamlessBorders
                  ? 'bg-[var(--accent-color)]/20 text-[var(--accent-color)] border-[var(--accent-color)]/40'
                  : 'bg-white/5 text-white/50 border-white/10'
              }`}
              title="Mostrar / Ocultar Linhas de Divisão do Encaixe"
            >
              Linhas: {seamlessBorders ? 'ON' : 'OFF'}
            </button>

            <div className="h-5 w-px bg-white/15 shrink-0" />

            {/* PROMINENT EXPORT BUTTON */}
            <button
              onClick={() => exportSeamlessTexture(seamlessType === '5x5' ? 5 : 3)}
              className="px-4 py-2 bg-[var(--accent-color)] hover:brightness-110 text-white rounded-2xl text-xs font-black uppercase tracking-wider shadow-xl transition-all active:scale-95 flex items-center gap-1.5 shrink-0 border border-white/20 cursor-pointer"
              title="Baixar imagem completa da textura montada em alta qualidade (PNG)"
            >
              <Download size={14} strokeWidth={3} />
              <span>Baixar Textura PNG</span>
            </button>

            {/* Close Button */}
            <button
              onClick={() => { sound.playClick(); setSeamlessMode(false); }}
              className="p-1.5 text-white/40 hover:text-red-400 transition-colors ml-1 shrink-0"
              title="Fechar Modo Tilemap"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Indicador Flutuante de Ajuste Dinâmico de Tamanho por Arrasto */}
      <AnimatePresence>
        {sizeAdjustHUD?.visible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed inset-0 pointer-events-none z-[400] flex items-center justify-center"
          >
            <div className="bg-black/90 backdrop-blur-2xl p-6 rounded-3xl border-2 border-[var(--accent-color)]/60 shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col items-center gap-3">
              <div 
                className="rounded-full bg-[var(--accent-color)]/30 border-2 border-[var(--accent-color)] transition-all flex items-center justify-center"
                style={{
                  width: Math.max(16, Math.min(120, sizeAdjustHUD.size * 3)),
                  height: Math.max(16, Math.min(120, sizeAdjustHUD.size * 3)),
                }}
              >
                <div className="w-2 h-2 bg-white rounded-full" />
              </div>
              <div className="text-center">
                <span className="text-[10px] font-black uppercase tracking-widest text-[var(--accent-color)] block">
                  Ajustando {sizeAdjustHUD.tool}
                </span>
                <span className="text-2xl font-black text-white tracking-tight">
                  {sizeAdjustHUD.size}px
                </span>
                <span className="text-[9px] font-bold text-white/50 block mt-0.5">
                  Arraste ↑ Cima / ↓ Baixo
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Tool Switcher UI (Sem Corte na Tela & Organizado) */}
      <AnimatePresence>
        {showFloatingToolSwitcher && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed z-[100] pointer-events-none"
            style={{
              left: Math.max(120, Math.min(window.innerWidth - 120, floatingToolSwitcherPos.x)),
              top: Math.max(80, Math.min(window.innerHeight - 100, floatingToolSwitcherPos.y - 80)),
            }}
          >
            <div className="relative flex gap-4 p-4 bg-[#1a1a1a] border-4 border-[var(--accent-color)] rounded-none shadow-[8px_8px_0_rgba(0,0,0,0.5)] -translate-x-1/2 -translate-y-1/2">
              <motion.div
                animate={{
                  scale: hoveredQuickTool === "pencil" ? 1.2 : 1,
                  backgroundColor:
                    hoveredQuickTool === "pencil"
                      ? "var(--accent-color)"
                      : currentTool === "pencil"
                      ? "var(--accent-color)"
                      : "#333",
                  opacity:
                    hoveredQuickTool === "pencil" || currentTool === "pencil"
                      ? 1
                      : 0.6,
                }}
                className={`p-4 border-2 border-white/20 transition-all duration-100 relative`}
              >
                <Pencil size={28} className="text-white" />
              </motion.div>

              <motion.div
                animate={{
                  scale: hoveredQuickTool === "eraser" ? 1.2 : 1,
                  backgroundColor:
                    hoveredQuickTool === "eraser"
                      ? "var(--accent-color)"
                      : currentTool === "eraser"
                      ? "var(--accent-color)"
                      : "#333",
                  opacity:
                    hoveredQuickTool === "eraser" || currentTool === "eraser"
                      ? 1
                      : 0.6,
                }}
                className={`p-4 border-2 border-white/20 transition-all duration-100 relative`}
              >
                <Eraser size={28} className="text-white" />
              </motion.div>

              <motion.div
                animate={{
                  scale: hoveredQuickTool === "picker" ? 1.2 : 1,
                  backgroundColor:
                    hoveredQuickTool === "picker"
                      ? "var(--accent-color)"
                      : currentTool === "picker"
                      ? "var(--accent-color)"
                      : "#333",
                  opacity:
                    hoveredQuickTool === "picker" || currentTool === "picker"
                      ? 1
                      : 0.6,
                }}
                className={`p-4 border-2 border-white/20 transition-all duration-100 relative`}
              >
                <Pipette size={28} className="text-white" />
              </motion.div>

              {/* Pixel Connector */}
              <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 bg-[var(--accent-color)] h-8" />
            </div>
            {/* Visual Indicator of drag */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-8 flex flex-col items-center gap-1">
              <div className="w-2 h-2 bg-white animate-bounce" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deletedFrame && (
          <motion.div
            initial={{ y: 100, opacity: 0, scale: 0.5 }}
            animate={{
              y: [0, -40, 0, -20, 0],
              opacity: 1,
              scale: 1,
              rotate: [0, -10, 10, -5, 5, 0],
            }}
            exit={{ y: 100, opacity: 0, scale: 0.5 }}
            transition={{
              y: { duration: 0.8, ease: "easeOut" },
              rotate: { duration: 0.8, ease: "easeInOut" },
            }}
            className="fixed bottom-24 right-8 z-[150] flex flex-col items-center gap-2 cursor-pointer group"
            onClick={restoreDeletedFrame}
          >
            <div className="bg-[var(--bg-surface)] border-2 border-[var(--accent-color)] text-white px-4 py-2 rounded-xl shadow-xl shadow-[#3b82f6]/20 flex flex-col items-center gap-1 group-hover:bg-[var(--bg-element)] transition-colors">
              <span className="font-bold text-sm">Apagou sem querer?</span>
              <span className="text-xs text-[var(--accent-color)] font-bold uppercase">
                Clique para recuperar
              </span>
              <div className="w-16 h-16 bg-white rounded-lg mt-2 overflow-hidden border border-[var(--border-strong)]">
                <MiniCanvas
                  frame={deletedFrame.frame}
                  width={width}
                  height={height}
                />
              </div>
            </div>
            <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white text-white">
              <Trash2 size={24} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {saveToast.visible && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[9999] px-6 py-3 bg-[var(--bg-panel)] border border-[var(--accent-color)] text-white font-bold rounded-2xl shadow-2xl shadow-[var(--accent-color)]/20 flex items-center gap-3 backdrop-blur-md"
          >
            <div className="w-2 h-2 bg-[var(--accent-color)] rounded-full animate-pulse" />
            {saveToast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* TIMELAPSE MODAL (Centralizado e Organizado) */}
      <AnimatePresence>
        {activePanel === "timelapse" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-[10000] flex items-center justify-center p-4 backdrop-blur-sm"
            onClick={() => setActivePanel(null)}
          >
            <div onClick={(e) => e.stopPropagation()}>
              <TimelapsePanel
                onClose={() => setActivePanel(null)}
                isRecording={isProcessRecording}
                startRecording={startProcessRecording}
                stopRecording={stopProcessRecording}
                resolution={recordingResolution}
                setResolution={setRecordingResolution}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hint Toast - appears when entering the editor */}
      <AnimatePresence>
        {showEditorHint && (
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.9 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[9998] max-w-[90vw] sm:max-w-md"
            onClick={() => setShowEditorHint(false)}
          >
            <div className="relative px-5 py-3.5 bg-gradient-to-r from-[var(--bg-panel)] to-[var(--bg-surface)] border border-[var(--accent-color)]/60 text-[var(--text-primary)] font-bold rounded-2xl shadow-2xl shadow-black/40 flex items-center gap-3 backdrop-blur-xl cursor-pointer">
              {/* Animated finger icon */}
              <motion.div
                animate={{ y: [0, -4, 0] }}
                transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
                className="text-2xl shrink-0"
              >
                👆
              </motion.div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs sm:text-sm leading-tight">Segure o dedo nos ícones para ver a descrição de cada ferramenta!</span>
                <span className="text-[10px] text-[var(--text-muted)]">Toque aqui para fechar</span>
              </div>
              {/* Progress bar that drains */}
              <motion.div
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 6, ease: 'linear' }}
                className="absolute bottom-0 left-0 right-0 h-[3px] bg-[var(--accent-color)] rounded-b-2xl origin-left"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showSaveSuccess.visible && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-[10000] flex items-center justify-center p-4 backdrop-blur-sm"
            onClick={() =>
              setShowSaveSuccess({ ...showSaveSuccess, visible: false })
            }
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[var(--bg-panel)] border border-green-500/50 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl shadow-green-500/20"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/30">
                <Check size={40} className="text-green-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Salvo com Sucesso!
              </h2>
              <p className="text-[var(--text-muted)] mb-8">
                Seu desenho foi exportado para a sua galeria na pasta:
                <br />
                <span className="text-green-400 font-mono text-sm mt-2 block bg-black/20 p-2 rounded-lg border border-white/5">
                  {showSaveSuccess.path}
                </span>
              </p>
              <button
                onClick={() =>
                  setShowSaveSuccess({ ...showSaveSuccess, visible: false })
                }
                className="w-full py-4 bg-green-500 hover:bg-green-600 text-white font-bold rounded-2xl transition-all shadow-lg shadow-green-500/30 active:scale-95"
              >
                Entendido
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showUpgradeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setShowUpgradeModal(false)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 20 }}
              className="pixel-floating-panel rounded-lg w-full max-w-md p-6 text-center relative flex flex-col gap-4 text-[#f6ead3]"
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => setShowUpgradeModal(false)}
                className="absolute top-3 right-3 p-1.5 text-[#d8c29d] hover:text-[#fff6e3] bg-[#1b120c] border border-[#523722] rounded"
              >
                <X size={18} />
              </button>
              <div className="w-14 h-14 bg-[#362417] border-2 border-[#f5c258] rounded-xl flex items-center justify-center mx-auto text-[#f5c258]">
                <Star size={28} className="fill-[#f5c258]" />
              </div>
              <div>
                <h2 className="font-pixel text-sm text-[#f5c258] uppercase">DragonArt Completo</h2>
                <p className="text-xs text-[#d8c29d] font-bold mt-1.5">
                  Todos os recursos do estúdio — camadas ilimitadas, animações com 132 efeitos FX, temas e exportação HD — estão 100% liberados gratuitamente!
                </p>
              </div>
              <button
                onClick={() => {
                  sound.playClick();
                  setShowUpgradeModal(false);
                }}
                className="w-full py-2.5 bg-[var(--accent-color)] hover:brightness-110 text-[#fff6e3] font-black text-xs uppercase tracking-wider rounded-md border-2 border-[#f0c46c] shadow-[0_2px_0_#090503]"
              >
                Continuar Criando
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </>
  );

  if (desktopMode && !isPreviewMode) {
    return (
      <div
        ref={containerRef}
        className="fixed inset-0 text-white overflow-hidden select-none touch-none flex flex-col font-sans"
        style={{
          background: appBackground.startsWith('/') ? '#000' : appBackground,
          zIndex: 9999,
        }}
      >
        <DesktopModeLayout
          currentTool={currentTool}
          selectTool={selectTool}
          currentShape={currentShape}
          setCurrentShape={setCurrentShape}
          brushSize={brushSize}
          setBrushSize={setBrushSize}
          brushOpacity={brushOpacity}
          setBrushOpacity={setBrushOpacity}
          brushType={brushType}
          setBrushType={setBrushType}
          brushSpacing={brushSpacing}
          setBrushSpacing={setBrushSpacing}
          perfectStrokeEnabled={perfectStrokeEnabled}
          setPerfectStrokeEnabled={setPerfectStrokeEnabled}
          eraserSize={eraserSize}
          setEraserSize={setEraserSize}
          currentColor={currentColor}
          setCurrentColor={setCurrentColor}
          palette={DEFAULT_PALETTE}
          layers={frames[currentFrame]?.layers || []}
          currentLayer={currentLayer}
          setCurrentLayer={setCurrentLayer}
          addLayer={addLayer}
          deleteLayer={deleteLayer}
          toggleLayerVisibility={toggleLayerVisibility}
          toggleLayerLock={toggleLayerLock}
          reorderLayers={reorderLayers}
          renameLayer={renameLayer}
          duplicateLayer={duplicateLayer}
          updateLayerOpacity={updateLayerOpacity}
          width={width}
          height={height}
          zoom={zoom}
          setZoom={setZoom}
          handleZoomIn={handleZoomIn}
          handleZoomOut={handleZoomOut}
          handleResetView={handleResetView}
          handleUndo={handleUndo}
          handleRedo={handleRedo}
          canUndo={historyIndex > 0}
          canRedo={historyIndex < history.length - 1}
          history={history}
          historyIndex={historyIndex}
          setHistoryIndex={setHistoryIndex}
          transparentBackground={transparentBackground}
          setTransparentBackground={setTransparentBackground}
          canvasBackgroundColor={canvasBackgroundColor}
          setCanvasBackgroundColor={setCanvasBackgroundColor}
          sizePressureEnabled={sizePressureEnabled}
          setSizePressureEnabled={setSizePressureEnabled}
          opacityPressureEnabled={opacityPressureEnabled}
          setOpacityPressureEnabled={setOpacityPressureEnabled}
          penSensitivity={penSensitivity}
          setPenSensitivity={setPenSensitivity}
          is3D={is3D}
          setIs3D={setIs3D}
          frames={frames}
          currentFrame={currentFrame}
          setCurrentFrame={setCurrentFrame}
          addFrame={addFrame}
          deleteFrame={deleteFrame}
          duplicateFrame={duplicateFrame}
          isPlaying={isPlaying}
          setIsPlaying={setIsPlaying}
          fps={fps}
          setFps={setFps}
          symmetryX={symmetryX}
          setSymmetryX={setSymmetryX}
          symmetryY={symmetryY}
          setSymmetryY={setSymmetryY}
          symmetryDiag1={symmetryDiag1}
          setSymmetryDiag1={setSymmetryDiag1}
          symmetryDiag2={symmetryDiag2}
          setSymmetryDiag2={setSymmetryDiag2}
          guideLines={guideLines}
          setGuideLines={setGuideLines}
          guideLinesVisible={guideLinesVisible}
          setGuideLinesVisible={setGuideLinesVisible}
          saveProject={saveProject}
          showGrid={showGrid}
          setShowGrid={setShowGrid}
          showGridSettings={showGridSettings}
          setShowGridSettings={setShowGridSettings}
          gridSize={gridSize}
          setGridSize={setGridSize}
          gridMode={gridMode}
          setGridMode={setGridMode}
          gridOpacity={gridOpacity}
          setGridOpacity={setGridOpacity}
          onBack={onBack}
          setDesktopMode={setDesktopMode}
          sound={sound}
          handleImportReference={handleImportReference}
          referenceImages={referenceImages}
          setReferenceImages={setReferenceImages}
          isProcessRecording={isProcessRecording}
          startProcessRecording={startProcessRecording}
          stopProcessRecording={stopProcessRecording}
          setShowExportModal={setShowExportModal}
          clearCurrentLayer={clearCurrentLayer}
          isPro={isPro}
          setShowUpgradeModal={setShowUpgradeModal}
          setAjustesInitialTab={setAjustesInitialTab}
          copySelection={copySelection}
          cutSelection={cutSelection}
          handlePaste={handlePaste}
          clearSelectionMask={clearSelectionMask}
          invertSelectionMask={invertSelectionMask}
          selectMode={selectMode}
          setSelectMode={setSelectMode}
          selectType={selectType}
          setSelectType={setSelectType}
          onOpenExtractor={() => setShowPaletteExtractorModal(true)}
          seamlessMode={seamlessMode}
          setSeamlessMode={setSeamlessMode}
          exportSeamlessTexture={exportSeamlessTexture}
          savedUserColors={savedUserColors}
          setSavedUserColors={setSavedUserColors}
          saveColorToFavorites={saveColorToFavorites}
          removeColorFromFavorites={removeColorFromFavorites}
          selection={selection}
          selectionMask={selectionMask}
          activePanel={activePanel}
          togglePanel={togglePanel}
          cursorCanvasPos={null}
        >
          {mainEditorContent}
        </DesktopModeLayout>

        <EbookModal 
          isOpen={showEbookModal} 
          onClose={() => setShowEbookModal(false)} 
          isPro={isPro}
          onOpenProModal={() => setShowUpgradeModal(true)}
        />

        <ImagePaletteExtractorModal
          isOpen={showPaletteExtractorModal}
          onClose={() => setShowPaletteExtractorModal(false)}
          onSelectColor={(col) => {
            setCurrentColor(col);
            saveColorToFavorites(col);
          }}
          onSavePalette={(name, colors) => {
            setUserPalettes(prev => [...prev, { name, colors }]);
            setSavedUserColors(prev => {
              const existing = new Set(prev.map(c => c.toLowerCase()));
              const newCols = colors.filter(c => !existing.has(c.toLowerCase()));
              return [...prev, ...newCols];
            });
            Toast.show({ text: `Paleta "${name}" e suas ${colors.length} cores salvas!` });
          }}
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 text-white overflow-hidden select-none touch-none flex flex-col font-sans"
      style={{
        background: appBackground.startsWith('/') ? '#000' : appBackground,
        zIndex: 9999,
      }}
    >
      {mainEditorContent}

      <EbookModal 
        isOpen={showEbookModal} 
        onClose={() => setShowEbookModal(false)} 
        isPro={isPro}
        onOpenProModal={() => setShowUpgradeModal(true)}
      />

      <ImagePaletteExtractorModal
        isOpen={showPaletteExtractorModal}
        onClose={() => setShowPaletteExtractorModal(false)}
        onSelectColor={(col) => {
          setCurrentColor(col);
          saveColorToFavorites(col);
        }}
        onSavePalette={(name, colors) => {
          setUserPalettes(prev => [...prev, { name, colors }]);
          setSavedUserColors(prev => {
            const existing = new Set(prev.map(c => c.toLowerCase()));
            const newCols = colors.filter(c => !existing.has(c.toLowerCase()));
            return [...prev, ...newCols];
          });
          Toast.show({ text: `Paleta "${name}" e suas ${colors.length} cores salvas!` });
        }}
      />
    </div>
  );
}
