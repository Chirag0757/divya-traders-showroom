"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  Check,
  Compass,
  Info,
  Layers,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { Product } from "@/lib/types";

export type RoomSceneId =
  | "living-room"
  | "hall"
  | "kitchen"
  | "bathroom"
  | "terrace"
  | "garden"
  | "bedroom";

interface SceneMeta {
  id: RoomSceneId;
  label: string;
  fallbackPanoramaUrl: string;
  description: string;
}

const SCENES: SceneMeta[] = [
  {
    id: "living-room",
    label: "Living Room",
    fallbackPanoramaUrl: "/panoramas/living-room.jpg",
    description: "Sunlit modern living room 360° architectural panorama",
  },
  {
    id: "hall",
    label: "Grand Hall",
    fallbackPanoramaUrl: "/panoramas/hall.jpg",
    description: "Grand architectural hall & chandelier foyer 360° panorama",
  },
  {
    id: "kitchen",
    label: "Kitchen & Island",
    fallbackPanoramaUrl: "/panoramas/kitchen.jpg",
    description: "Open-plan modern kitchen & island 360° panorama",
  },
  {
    id: "bathroom",
    label: "Spa Bathroom",
    fallbackPanoramaUrl: "/panoramas/bathroom.jpg",
    description: "Tiled walk-in shower & soaking tub 360° panorama",
  },
  {
    id: "terrace",
    label: "Outdoor Terrace",
    fallbackPanoramaUrl: "/panoramas/terrace.jpg",
    description: "Stone-paved outdoor terrace & courtyard 360° panorama",
  },
  {
    id: "garden",
    label: "Garden Courtyard",
    fallbackPanoramaUrl: "/panoramas/garden.jpg",
    description: "Landscaped garden patio & walkways 360° panorama",
  },
  {
    id: "bedroom",
    label: "Master Bedroom",
    fallbackPanoramaUrl: "/panoramas/bedroom.jpg",
    description: "Luxury master bedroom suite 360° panorama",
  },
];

/**
 * Pre-rendered photorealistic 360° equirectangular panoramas mapped by
 * ProductCode -> RoomSceneId -> Panorama URL.
 */
const PRODUCT_PANORAMAS: Record<string, Partial<Record<RoomSceneId, string>>> = {
  "DT-MB-101": {
    "living-room": "/panoramas/products/DT-MB-101-living-room.jpg",
    hall: "/panoramas/products/DT-MB-101-hall.jpg",
    bathroom: "/panoramas/products/DT-MB-101-bathroom.jpg",
  },
  "DT-MB-104": {
    "living-room": "/panoramas/products/DT-MB-104-living-room.jpg",
    bathroom: "/panoramas/products/DT-MB-104-bathroom.jpg",
  },
  "DT-WD-201": {
    kitchen: "/panoramas/products/DT-WD-201-kitchen.jpg",
    "living-room": "/panoramas/products/DT-WD-201-living-room.jpg",
    hall: "/panoramas/products/DT-WD-201-hall.jpg",
    bedroom: "/panoramas/products/DT-WD-201-bedroom.jpg",
  },
  "DT-WD-208": {
    bedroom: "/panoramas/products/DT-WD-208-bedroom.jpg",
  },
  "DT-ST-301": {
    terrace: "/panoramas/products/DT-ST-301-terrace.jpg",
    garden: "/panoramas/products/DT-ST-301-garden.jpg",
  },
  "DT-ST-306": {
    terrace: "/panoramas/terrace.jpg",
  },
  "DT-CN-401": {
    "living-room": "/panoramas/living-room.jpg",
    garden: "/panoramas/garden.jpg",
  },
  "DT-CN-405": {
    "living-room": "/panoramas/living-room.jpg",
    bathroom: "/panoramas/bathroom.jpg",
  },
  "DT-3D-501": {
    bathroom: "/panoramas/bathroom.jpg",
    bedroom: "/panoramas/bedroom.jpg",
  },
  "DT-3D-504": {
    bathroom: "/panoramas/bathroom.jpg",
  },
  "DT-DG-601": {
    kitchen: "/panoramas/kitchen.jpg",
  },
  "DT-DG-605": {
    "living-room": "/panoramas/living-room.jpg",
  },
};

interface RoomVisualizer360Props {
  activeProduct: Product;
  availableProducts?: Product[];
  initialScene?: string;
  onSelectProduct?: (product: Product) => void;
}

function resolveInitialScene(
  product: Product,
  initialScene?: string
): RoomSceneId {
  const mapped = PRODUCT_PANORAMAS[product.productCode];
  if (initialScene && SCENES.some((s) => s.id === initialScene)) {
    const id = initialScene as RoomSceneId;
    if (!mapped || mapped[id]) return id;
  }
  if (
    product.defaultScene360 &&
    SCENES.some((s) => s.id === product.defaultScene360)
  ) {
    const def = product.defaultScene360 as RoomSceneId;
    if (!mapped || mapped[def]) return def;
  }
  if (mapped) {
    const firstKey = Object.keys(mapped)[0] as RoomSceneId | undefined;
    if (firstKey) return firstKey;
  }
  return "living-room";
}

/**
 * Interactive 360° Equirectangular Panorama Room Visualizer.
 * Matches Plankton Floors' Pannellum-style 360° spherical viewer using
 * photorealistic pre-rendered 4K equirectangular room panoramas with real
 * furniture contact shadows, window reflections, auto-rotate, drag-to-look,
 * zoom, fullscreen, and live tile switching.
 */
export function RoomVisualizer360({
  activeProduct,
  availableProducts = [],
  initialScene,
  onSelectProduct,
}: RoomVisualizer360Props) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [sceneId, setSceneId] = useState<RoomSceneId>(() =>
    resolveInitialScene(activeProduct, initialScene)
  );
  const [autoRotate, setAutoRotate] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [tileSwitcherOpen, setTileSwitcherOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [webglFallback, setWebglFallback] = useState(false);

  const viewRef = useRef({ lon: 0, lat: -6, fov: 75 });
  const dragRef = useRef({
    dragging: false,
    startX: 0,
    startY: 0,
    startLon: 0,
    startLat: 0,
  });
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  const sphereMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const textureCacheRef = useRef<Map<string, THREE.Texture>>(new Map());

  // Sync scene only when initialScene changes (e.g., navigating between /surfaces/* pages)
  useEffect(() => {
    if (initialScene && SCENES.some((s) => s.id === initialScene)) {
      setSceneId(initialScene as RoomSceneId);
    }
  }, [initialScene]);

  // When switching tiles, keep the current sceneId if that tile has a fitted panorama for it;
  // otherwise select the tile's best fitted 360° room so the tile and room always match.
  useEffect(() => {
    const mapped = PRODUCT_PANORAMAS[activeProduct.productCode];
    if (!mapped) return;
    if (mapped[sceneId]) return;
    const next = resolveInitialScene(activeProduct, initialScene);
    if (next !== sceneId) {
      setSceneId(next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeProduct.id, activeProduct.productCode]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const productScenes = useMemo(() => {
    const mapped = PRODUCT_PANORAMAS[activeProduct.productCode];
    if (!mapped) return SCENES;
    const fitted = SCENES.filter((s) => Boolean(mapped[s.id]));
    return fitted.length > 0 ? fitted : SCENES;
  }, [activeProduct.productCode]);

  const activeScene = SCENES.find((s) => s.id === sceneId) ?? SCENES[0];
  const activePanoramaUrl =
    PRODUCT_PANORAMAS[activeProduct.productCode]?.[sceneId] ??
    activeScene.fallbackPanoramaUrl;

  // Initialize Three.js WebGL 360° equirectangular sphere once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFallback(true);
      setIsLoading(false);
      return;
    }

    rendererRef.current = renderer;
    setWebglFallback(false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.NoToneMapping;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      viewRef.current.fov,
      container.clientWidth / container.clientHeight,
      0.1,
      200
    );

    const geometry = new THREE.SphereGeometry(50, 64, 48);
    geometry.scale(-1, 1, 1);

    const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
    sphereMatRef.current = material;

    const sphere = new THREE.Mesh(geometry, material);
    scene.add(sphere);

    let rafId = 0;
    const target = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);

      if (autoRotateRef.current && !dragRef.current.dragging) {
        viewRef.current.lon -= 0.065;
      }

      const lat = Math.max(-85, Math.min(85, viewRef.current.lat));
      const phi = THREE.MathUtils.degToRad(90 - lat);
      const theta = THREE.MathUtils.degToRad(viewRef.current.lon);

      if (camera.fov !== viewRef.current.fov) {
        camera.fov = viewRef.current.fov;
        camera.updateProjectionMatrix();
      }

      target.x = 50 * Math.sin(phi) * Math.cos(theta);
      target.y = 50 * Math.cos(phi);
      target.z = 50 * Math.sin(phi) * Math.sin(theta);
      camera.lookAt(target);

      renderer!.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);

    const dom = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      dragRef.current = {
        dragging: true,
        startX: e.clientX,
        startY: e.clientY,
        startLon: viewRef.current.lon,
        startLat: viewRef.current.lat,
      };
      dom.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current.dragging) return;
      const sensitivity = viewRef.current.fov / 480;
      viewRef.current.lon =
        (dragRef.current.startX - e.clientX) * sensitivity +
        dragRef.current.startLon;
      viewRef.current.lat = Math.max(
        -85,
        Math.min(
          85,
          (e.clientY - dragRef.current.startY) * sensitivity +
            dragRef.current.startLat
        )
      );
    };

    const onPointerUp = () => {
      dragRef.current.dragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      viewRef.current.fov = Math.max(
        35,
        Math.min(105, viewRef.current.fov + e.deltaY * 0.04)
      );
    };

    dom.addEventListener("pointerdown", onPointerDown);
    dom.addEventListener("pointermove", onPointerMove);
    dom.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("wheel", onWheel, { passive: false });

    const texCache = textureCacheRef.current;

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("pointermove", onPointerMove);
      dom.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("wheel", onWheel);
      sphereMatRef.current = null;
      rendererRef.current = null;
      texCache.forEach((t) => t.dispose());
      texCache.clear();
      geometry.dispose();
      material.dispose();
      renderer?.dispose();
    };
  }, []);

  // Load and swap the active 4K equirectangular panorama texture cleanly without resetting camera angle
  useEffect(() => {
    const mat = sphereMatRef.current;
    if (!mat) return;

    const cached = textureCacheRef.current.get(activePanoramaUrl);
    if (cached) {
      mat.map = cached;
      mat.needsUpdate = true;
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    const loader = new THREE.TextureLoader();
    loader.load(
      activePanoramaUrl,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = rendererRef.current?.capabilities.getMaxAnisotropy() ?? 4;
        textureCacheRef.current.set(activePanoramaUrl, tex);
        if (sphereMatRef.current) {
          sphereMatRef.current.map = tex;
          sphereMatRef.current.needsUpdate = true;
        }
        setIsLoading(false);
      },
      undefined,
      () => {
        if (!cancelled) {
          setIsLoading(false);
          setWebglFallback(true);
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [activePanoramaUrl]);

  const adjustZoom = (deltaFov: number) => {
    viewRef.current.fov = Math.max(35, Math.min(105, viewRef.current.fov + deltaFov));
  };

  const resetCamera = () => {
    viewRef.current = { lon: 0, lat: -6, fov: 75 };
  };

  const toggleFullscreen = async () => {
    const el = wrapperRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  };

  return (
    <div
      id="visualizer-360"
      ref={wrapperRef}
      className="bg-navy-950 rounded-2xl overflow-hidden border border-navy-800 shadow-2xl flex flex-col"
    >
      {/* Top Bar */}
      <div className="px-5 py-3.5 bg-navy-900/95 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gold-500/20 border border-gold-400/40 flex items-center justify-center text-gold-400">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-gold-400">
                360° Interactive Room Panorama
              </span>
              <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-mono">
                {activeProduct.productCode}
              </span>
            </div>
            <h3 className="font-display text-xl font-semibold text-white">
              {activeProduct.name}
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {availableProducts.length > 1 && onSelectProduct && (
            <button
              type="button"
              onClick={() => setTileSwitcherOpen(!tileSwitcherOpen)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400 transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              Change Tile
            </button>
          )}

          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              autoRotate
                ? "border-gold-400/60 bg-gold-500/15 text-gold-300"
                : "border-white/15 text-stone-300 hover:text-white"
            }`}
          >
            {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            Auto Rotate
          </button>

          <button
            type="button"
            onClick={() => adjustZoom(-10)}
            className="p-2 rounded-lg border border-white/15 text-stone-300 hover:text-white"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => adjustZoom(10)}
            className="p-2 rounded-lg border border-white/15 text-stone-300 hover:text-white"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={resetCamera}
            className="p-2 rounded-lg border border-white/15 text-stone-300 hover:text-white"
            title="Reset 360° view"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 rounded-lg border border-white/15 text-stone-300 hover:text-white"
            title="Toggle fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 360° Panorama Viewport */}
      <div
        className={`relative w-full select-none bg-stone-200 ${
          isFullscreen ? "flex-1 min-h-0" : "h-[460px] sm:h-[560px]"
        }`}
      >
        {webglFallback ? (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center text-stone-200 bg-navy-950">
            <img
              src={activePanoramaUrl}
              alt={`${activeProduct.name} in ${activeScene.label}`}
              className="w-full max-w-2xl h-64 rounded-xl object-cover border border-gold-400/40 mb-4"
            />
            <p className="font-display text-2xl text-white">
              {activeProduct.name} — {activeScene.label}
            </p>
            <p className="text-sm text-stone-400 max-w-md mt-1">
              WebGL hardware acceleration is unavailable in this browser context.
            </p>
          </div>
        ) : (
          <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        )}

        {/* Loading Overlay */}
        {isLoading && !webglFallback && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-navy-950/75 text-white z-10 backdrop-blur-xs">
            <div className="w-9 h-9 border-2 border-gold-400 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-xs uppercase tracking-widest text-stone-200">
              Loading 360° {activeScene.label}...
            </p>
          </div>
        )}

        {/* Top-Left Brand + Selected Tile Overlay (Reference Plankton Style) */}
        <div className="absolute top-4 left-4 z-10 flex items-start gap-2.5">
          <div className="bg-white/90 backdrop-blur-md rounded-xl p-2.5 shadow-lg border border-stone-200/80 flex items-center gap-3">
            <img
              src="/images/divya-traders-logo.png"
              alt="Divya Traders"
              className="h-9 w-auto object-contain"
            />
            <div className="h-8 w-px bg-stone-300" />
            <img
              src={activeProduct.primaryImageUrl}
              alt={activeProduct.name}
              className="w-10 h-10 rounded-lg object-cover border border-stone-300 shrink-0"
            />
            <div className="pr-1 hidden sm:block">
              <p className="text-xs font-bold text-navy-950 leading-tight">{activeProduct.name}</p>
              <p className="text-[11px] text-slate-600">
                {activeProduct.dimensions} · {activeProduct.finishes[0] || "Porcelain"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInfoOpen((v) => !v)}
              className="p-1.5 rounded-full text-navy-900 hover:bg-stone-200/70 transition-colors"
              title="Tile & 360° View Details"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Info Popover */}
        {infoOpen && (
          <div className="absolute top-20 left-4 z-20 w-72 bg-navy-950/95 text-white rounded-xl p-4 border border-white/15 shadow-2xl backdrop-blur-md text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-gold-400">
                {activeScene.label} 360°
              </span>
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                className="text-stone-400 hover:text-white"
              >
                Close
              </button>
            </div>
            <p className="text-stone-300">{activeScene.description}</p>
            <p className="text-stone-200 pt-1 border-t border-white/10">
              <span className="text-stone-400">Active Tile:</span> {activeProduct.name} ({activeProduct.productCode})
            </p>
            <p className="text-stone-300">
              Drag in any direction to look 360°, or scroll to zoom.
            </p>
          </div>
        )}

        {/* Bottom-Left Controls Hint */}
        <div className="pointer-events-none absolute bottom-4 left-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-navy-950/75 border border-white/15 text-[11px] text-white backdrop-blur-xs">
          <Compass className="w-3.5 h-3.5 text-gold-400" />
          Drag 360° to look around · Scroll to zoom
        </div>

        {/* In-Visualizer Tile Switcher Drawer */}
        {tileSwitcherOpen && availableProducts.length > 0 && onSelectProduct && (
          <div className="absolute top-3 right-3 bottom-3 w-72 bg-navy-950/95 border border-white/15 rounded-xl p-3 overflow-y-auto backdrop-blur-md z-20 shadow-2xl">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
              <span className="text-xs font-bold uppercase tracking-wider text-gold-400">
                Select Tile in 360° Room
              </span>
              <button
                type="button"
                onClick={() => setTileSwitcherOpen(false)}
                className="text-xs text-stone-400 hover:text-white"
              >
                Close
              </button>
            </div>
            <div className="space-y-1.5">
              {availableProducts.map((tile) => {
                const isCurrent = tile.id === activeProduct.id;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => {
                      onSelectProduct(tile);
                      setTileSwitcherOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 p-2 rounded-lg text-left transition-colors ${
                      isCurrent
                        ? "bg-gold-500/20 border border-gold-400/60"
                        : "hover:bg-white/10 border border-transparent"
                    }`}
                  >
                    <img
                      src={tile.primaryImageUrl}
                      alt={tile.name}
                      className="w-10 h-10 rounded-md object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-white truncate">{tile.name}</p>
                      <p className="text-[10px] text-stone-400 truncate">{tile.categoryName}</p>
                    </div>
                    {isCurrent && <Check className="w-4 h-4 text-gold-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Room Environment Switcher Bar */}
      <div className="px-4 py-3 bg-navy-900 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] uppercase tracking-wider text-stone-400 font-semibold mr-1">
            360° Space:
          </span>
          {productScenes.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSceneId(s.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                sceneId === s.id
                  ? "bg-gold-500 text-navy-950 font-semibold shadow-sm"
                  : "bg-navy-950/70 text-stone-300 hover:text-white border border-white/10"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-stone-400 hidden md:block">
          {activeScene.description}
        </p>
      </div>
    </div>
  );
}
