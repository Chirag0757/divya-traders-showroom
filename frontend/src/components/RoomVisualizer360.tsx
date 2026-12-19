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
import { CenterTileLoader } from "./CenterTileLoader";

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
  maskUrl: string;
  baseFloorLum: number;
  description: string;
}

const SCENES: SceneMeta[] = [
  {
    id: "living-room",
    label: "Living Room",
    fallbackPanoramaUrl: "/panoramas/living-room.jpg",
    maskUrl: "/panoramas/masks/living-room.png",
    baseFloorLum: 0.42,
    description: "Sunlit modern living room 360° architectural panorama",
  },
  {
    id: "hall",
    label: "Grand Hall",
    fallbackPanoramaUrl: "/panoramas/hall.jpg",
    maskUrl: "/panoramas/masks/hall.png",
    baseFloorLum: 0.26,
    description: "Grand architectural hall & chandelier foyer 360° panorama",
  },
  {
    id: "kitchen",
    label: "Kitchen & Island",
    fallbackPanoramaUrl: "/panoramas/kitchen.jpg",
    maskUrl: "/panoramas/masks/kitchen.png",
    baseFloorLum: 0.5,
    description: "Open-plan modern kitchen & island 360° panorama",
  },
  {
    id: "bathroom",
    label: "Spa Bathroom",
    fallbackPanoramaUrl: "/panoramas/bathroom.jpg",
    maskUrl: "/panoramas/masks/bathroom.png",
    baseFloorLum: 0.34,
    description: "Tiled walk-in shower & soaking tub 360° panorama",
  },
  {
    id: "terrace",
    label: "Outdoor Terrace",
    fallbackPanoramaUrl: "/panoramas/terrace.jpg",
    maskUrl: "/panoramas/masks/terrace.png",
    baseFloorLum: 0.38,
    description: "Stone-paved outdoor terrace & courtyard 360° panorama",
  },
  {
    id: "garden",
    label: "Garden Courtyard",
    fallbackPanoramaUrl: "/panoramas/garden.jpg",
    maskUrl: "/panoramas/masks/garden.png",
    baseFloorLum: 0.42,
    description: "Landscaped garden patio & walkways 360° panorama",
  },
  {
    id: "bedroom",
    label: "Master Bedroom",
    fallbackPanoramaUrl: "/panoramas/bedroom.jpg",
    maskUrl: "/panoramas/masks/bedroom.png",
    baseFloorLum: 0.62,
    description: "Luxury master bedroom suite 360° panorama",
  },
];

/**
 * Studio pre-rendered photorealistic 360° equirectangular panoramas mapped by
 * ProductCode -> RoomSceneId -> Panorama URL.
 * Any (Product, RoomSceneId) pair without an entry here is automatically fitted
 * onto the selected room's floor/surface in real time by the WebGL shader.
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
};

function parseTileRepeat(dimensions?: string): [number, number] {
  if (!dimensions) return [1.25, 1.25];
  const matches = dimensions.match(/\d+(?:\.\d+)?/g);
  if (!matches || matches.length < 2) return [1.25, 1.25];
  const wMm = parseFloat(matches[0]);
  const hMm = parseFloat(matches[1]);
  if (!Number.isFinite(wMm) || !Number.isFinite(hMm) || wMm <= 0 || hMm <= 0) {
    return [1.25, 1.25];
  }
  const repX = Math.min(6.5, Math.max(0.45, 1000 / wMm));
  const repY = Math.min(6.5, Math.max(0.45, 1000 / hMm));
  return [repX, repY];
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform sampler2D uRoomTex;
  uniform sampler2D uMaskTex;
  uniform sampler2D uTileTex;
  uniform float uUseDynamicTile;
  uniform vec2 uTileRepeat;
  uniform float uBaseFloorLum;
  uniform float uGlossy;
  varying vec2 vUv;

  void main() {
    vec3 roomRgb = texture2D(uRoomTex, vUv).rgb;

    if (uUseDynamicTile < 0.5) {
      gl_FragColor = vec4(roomRgb, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return;
    }

    float mask = texture2D(uMaskTex, vUv).r;
    if (mask < 0.01) {
      gl_FragColor = vec4(roomRgb, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return;
    }

    float lon = (vUv.x - 0.5) * 6.28318530718;
    float lat = (vUv.y - 0.5) * 3.14159265359;

    // Equirectangular floor-plane projection (camera height ~1.55m)
    float sinLat = sin(lat);
    float cosLat = cos(lat);
    float t = 1.55 / max(-sinLat, 0.055);
    vec2 floorPos = vec2(cosLat * cos(lon), cosLat * sin(lon)) * t;
    vec2 floorUv = floorPos * uTileRepeat;

    // Cylindrical wall fallback for vertical surfaces above horizon (e.g. bathroom shower walls)
    vec2 wallUv = vec2(vUv.x * 7.5 * uTileRepeat.x, (vUv.y - 0.5) * 4.5 * uTileRepeat.y);
    float floorBlend = smoothstep(-0.02, -0.09, lat);
    vec2 tileUv = mix(wallUv, floorUv, floorBlend);

    vec3 tileRgb = texture2D(uTileTex, tileUv).rgb;

    // Subtle mortar/grout joint along tile boundaries
    vec2 cell = fract(tileUv);
    float edgeDist = min(min(cell.x, 1.0 - cell.x), min(cell.y, 1.0 - cell.y));
    float grout = smoothstep(0.0, 0.022, edgeDist);
    vec3 tileWithGrout = mix(tileRgb * 0.72, tileRgb, grout);

    // Preserve contact shadows, sunlight beams, and glossy window reflections from base room
    float roomLum = dot(roomRgb, vec3(0.2126, 0.7152, 0.0722));
    float shade = clamp(roomLum / max(uBaseFloorLum, 0.08), 0.25, 1.32);
    float spec = max(0.0, roomLum - uBaseFloorLum * 1.18) * uGlossy * 0.48;
    vec3 litTile = clamp(tileWithGrout * shade + vec3(spec), 0.0, 1.0);

    vec3 finalRgb = mix(roomRgb, litTile, mask);
    gl_FragColor = vec4(finalRgb, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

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

  const sphereMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const textureCacheRef = useRef<Map<string, THREE.Texture>>(new Map());

  // Sync scene only when initialScene changes (e.g., navigating between /surfaces/* pages)
  useEffect(() => {
    if (initialScene && SCENES.some((s) => s.id === initialScene)) {
      setSceneId(initialScene as RoomSceneId);
    }
  }, [initialScene]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const activeScene = SCENES.find((s) => s.id === sceneId) ?? SCENES[0];
  const studioPanoramaUrl = PRODUCT_PANORAMAS[activeProduct.productCode]?.[sceneId];
  const useDynamicTile = !studioPanoramaUrl;
  const activePanoramaUrl = studioPanoramaUrl ?? activeScene.fallbackPanoramaUrl;
  const tileRepeat = useMemo(
    () => parseTileRepeat(activeProduct.dimensions),
    [activeProduct.dimensions]
  );
  const isGlossyFinish = useMemo(() => {
    const finishes = activeProduct.finishes.join(" ").toLowerCase();
    return /gloss|mirror|polish|satin|silk|lappato/.test(finishes);
  }, [activeProduct.finishes]);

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

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uRoomTex: { value: null },
        uMaskTex: { value: null },
        uTileTex: { value: null },
        uUseDynamicTile: { value: 0.0 },
        uTileRepeat: { value: new THREE.Vector2(1.25, 1.25) },
        uBaseFloorLum: { value: 0.42 },
        uGlossy: { value: 0.5 },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
    });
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

  // Load and swap room panorama, surface mask, and tile texture cleanly without resetting camera angle
  useEffect(() => {
    const mat = sphereMatRef.current;
    if (!mat) return;

    const loadTex = (url: string, options: { srgb?: boolean; repeat?: boolean } = {}) => {
      const cacheKey = `${url}|r=${Boolean(options.repeat)}|s=${options.srgb !== false}`;
      const cached = textureCacheRef.current.get(cacheKey);
      if (cached) return Promise.resolve(cached);

      return new Promise<THREE.Texture>((resolve, reject) => {
        const loader = new THREE.TextureLoader();
        loader.load(
          url,
          (tex) => {
            tex.colorSpace = options.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
            tex.anisotropy = rendererRef.current?.capabilities.getMaxAnisotropy() ?? 4;
            if (options.repeat) {
              tex.wrapS = THREE.RepeatWrapping;
              tex.wrapT = THREE.RepeatWrapping;
            }
            textureCacheRef.current.set(cacheKey, tex);
            resolve(tex);
          },
          undefined,
          () => reject(new Error(`Failed to load texture: ${url}`))
        );
      });
    };

    let cancelled = false;
    setIsLoading(true);

    const roomPromise = loadTex(activePanoramaUrl, { srgb: true });
    const maskPromise = useDynamicTile
      ? loadTex(activeScene.maskUrl, { srgb: false }).catch(() => null)
      : Promise.resolve(null);
    const tilePromise =
      useDynamicTile && activeProduct.primaryImageUrl
        ? loadTex(activeProduct.primaryImageUrl, { srgb: true, repeat: true }).catch(() => null)
        : Promise.resolve(null);

    Promise.all([roomPromise, maskPromise, tilePromise])
      .then(([roomTex, maskTex, tileTex]) => {
        if (cancelled || !sphereMatRef.current) return;
        const m = sphereMatRef.current;
        m.uniforms.uRoomTex.value = roomTex;
        m.uniforms.uMaskTex.value = maskTex;
        m.uniforms.uTileTex.value = tileTex;
        m.uniforms.uUseDynamicTile.value = useDynamicTile && maskTex && tileTex ? 1.0 : 0.0;
        m.uniforms.uTileRepeat.value.set(tileRepeat[0], tileRepeat[1]);
        m.uniforms.uBaseFloorLum.value = activeScene.baseFloorLum;
        m.uniforms.uGlossy.value = isGlossyFinish ? 1.0 : 0.35;
        m.needsUpdate = true;
        setIsLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setIsLoading(false);
          setWebglFallback(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    activePanoramaUrl,
    activeScene.maskUrl,
    activeScene.baseFloorLum,
    activeProduct.primaryImageUrl,
    useDynamicTile,
    tileRepeat,
    isGlossyFinish,
  ]);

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
          <div className="absolute inset-0 flex items-center justify-center bg-navy-950/40 backdrop-blur-sm z-10 pointer-events-none">
            <CenterTileLoader label={`Loading 360° ${activeScene.label}...`} lightText />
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
          {SCENES.map((s) => (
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
