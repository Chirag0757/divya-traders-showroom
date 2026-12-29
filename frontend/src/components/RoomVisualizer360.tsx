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
import type { PagedResponse, Product } from "@/lib/types";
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
  fallbackJpgUrl: string;
  maskUrl: string;
  baseFloorLum: number;
  description: string;
}

const PANO_VERSION = "v5";

const SCENES: SceneMeta[] = [
  {
    id: "living-room",
    label: "Living Room",
    fallbackPanoramaUrl: `/panoramas/living-room.webp?${PANO_VERSION}`,
    fallbackJpgUrl: `/panoramas/living-room.jpg?${PANO_VERSION}`,
    maskUrl: `/panoramas/masks/living-room.png?${PANO_VERSION}`,
    baseFloorLum: 0.539,
    description: "Sunlit modern architectural living room 360° showroom",
  },
  {
    id: "hall",
    label: "Grand Hall",
    fallbackPanoramaUrl: `/panoramas/hall.webp?${PANO_VERSION}`,
    fallbackJpgUrl: `/panoramas/hall.jpg?${PANO_VERSION}`,
    maskUrl: `/panoramas/masks/hall.png?${PANO_VERSION}`,
    baseFloorLum: 0.65,
    description: "Grand limestone-arched lobby & foyer 360° showroom",
  },
  {
    id: "kitchen",
    label: "Kitchen & Island",
    fallbackPanoramaUrl: `/panoramas/kitchen.webp?${PANO_VERSION}`,
    fallbackJpgUrl: `/panoramas/kitchen.jpg?${PANO_VERSION}`,
    maskUrl: `/panoramas/masks/kitchen.png?${PANO_VERSION}`,
    baseFloorLum: 0.633,
    description: "Open-plan modern kitchen & marble island 360° showroom",
  },
  {
    id: "bathroom",
    label: "Spa Bathroom",
    fallbackPanoramaUrl: `/panoramas/bathroom.webp?${PANO_VERSION}`,
    fallbackJpgUrl: `/panoramas/bathroom.jpg?${PANO_VERSION}`,
    maskUrl: `/panoramas/masks/bathroom.png?${PANO_VERSION}`,
    baseFloorLum: 0.599,
    description: "Minimalist spa bathroom with walk-in shower & soaking tub 360°",
  },
  {
    id: "terrace",
    label: "Outdoor Terrace",
    fallbackPanoramaUrl: `/panoramas/terrace.webp?${PANO_VERSION}`,
    fallbackJpgUrl: `/panoramas/terrace.jpg?${PANO_VERSION}`,
    maskUrl: `/panoramas/masks/terrace.png?${PANO_VERSION}`,
    baseFloorLum: 0.595,
    description: "Golden-hour covered villa terrace & pool deck 360°",
  },
  {
    id: "garden",
    label: "Garden Courtyard",
    fallbackPanoramaUrl: `/panoramas/garden.webp?${PANO_VERSION}`,
    fallbackJpgUrl: `/panoramas/garden.jpg?${PANO_VERSION}`,
    maskUrl: `/panoramas/masks/garden.png?${PANO_VERSION}`,
    baseFloorLum: 0.776,
    description: "Landscaped architectural courtyard & pavilion 360°",
  },
  {
    id: "bedroom",
    label: "Master Bedroom",
    fallbackPanoramaUrl: `/panoramas/bedroom.webp?${PANO_VERSION}`,
    fallbackJpgUrl: `/panoramas/bedroom.jpg?${PANO_VERSION}`,
    maskUrl: `/panoramas/masks/bedroom.png?${PANO_VERSION}`,
    baseFloorLum: 0.559,
    description: "Luxury minimalist master bedroom suite 360° showroom",
  },
];

/**
 * All catalog products (including custom uploads) project their real full-resolution
 * tile texture onto the 7 matched architectural showroom panoramas in real time,
 * ensuring consistent lighting, crisp anti-aliased edges, and exact alignment.
 */
const PRODUCT_PANORAMAS: Record<string, Partial<Record<RoomSceneId, string>>> = {};

const MAX_CACHED_TEXTURES = 10;

// Pre-rendered scenes are valid only for their original catalog material.
const STUDIO_COVERS: Record<string, string> = {
  "DT-MB-101": "/images/tiles/marble-calacatta.jpg",
  "DT-MB-104": "/images/tiles/marble-nero-marquina.jpg",
  "DT-WD-201": "/images/tiles/wood-oak-honey.jpg",
  "DT-WD-208": "/images/hero-wood-kitchen.jpg",
  "DT-ST-301": "/images/tiles/stone-basalt-charcoal.jpg",
};

function normalizeImageUrl(raw?: string): string {
  if (!raw) return "";
  const trimmed = raw.trim().replace(/\\/g, "/");
  if (!trimmed) return "";
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }
  return `/${trimmed}`;
}

function isCrossOriginUrl(url: string): boolean {
  if (typeof window === "undefined") return false;
  if (!url.startsWith("http://") && !url.startsWith("https://")) return false;
  try {
    return new URL(url).origin !== window.location.origin;
  } catch {
    return false;
  }
}

function loadHtmlImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    if (isCrossOriginUrl(url)) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        resolve(img);
      } else {
        reject(new Error(`Empty image loaded: ${url}`));
      }
    };
    img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
    img.src = url;
  });
}

const HERO_SURFACE_TILE_FALLBACKS: Record<string, string> = {
  "/images/hero-marble-living.jpg": "/images/tiles/marble-calacatta.jpg",
  "/images/hero-terrace-stone.jpg": "/images/tiles/stone-basalt-charcoal.jpg",
  "/images/hero-wood-kitchen.jpg": "/images/tiles/wood-oak-honey.jpg",
  "/images/surface-floor-lobby.jpg": "/images/tiles/marble-calacatta.jpg",
  "/images/surface-garden-patio.jpg": "/images/tiles/stone-basalt-charcoal.jpg",
  "/images/surface-wall-bath.jpg": "/images/tiles/fluted-3d-sand.jpg",
};

function parseTileRepeat(dimensions?: string): [number, number] {
  if (!dimensions) return [2.1, 2.1];
  const matches = dimensions.match(/\d+(?:\.\d+)?/g);
  if (!matches || matches.length < 2) return [2.1, 2.1];
  const wMm = parseFloat(matches[0]);
  const hMm = parseFloat(matches[1]);
  if (!Number.isFinite(wMm) || !Number.isFinite(hMm) || wMm <= 0 || hMm <= 0) {
    return [2.1, 2.1];
  }
  const rawX = Math.min(3.4, Math.max(1.35, 1650 / wMm));
  const rawY = Math.min(3.4, Math.max(1.35, 1650 / hMm));
  // Keep aspect ratio balanced so seamless textures stay sharp without extreme stretching
  const avg = (rawX + rawY) * 0.5;
  const repX = Math.min(avg * 1.4, Math.max(avg / 1.4, rawX));
  const repY = Math.min(avg * 1.4, Math.max(avg / 1.4, rawY));
  return [repX, repY];
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * Samples floor and wall projections independently (never mixing UV coordinates
 * before sampling) so GPU mipmap derivatives stay exact and tile textures remain
 * razor-sharp across grazing angles and horizon transitions.
 */
const FRAGMENT_SHADER = `
  uniform sampler2D uRoomTex;
  uniform sampler2D uMaskTex;
  uniform sampler2D uTileTex;
  uniform float uUseDynamicTile;
  uniform vec2 uTileRepeat;
  uniform float uBaseFloorLum;
  uniform float uGlossy;
  varying vec2 vUv;

  vec3 sampleWithGrout(vec2 uv) {
    // Hardware-anisotropic mipmap sampling (zero negative-LOD bias so floor tiles never crack or shimmer)
    vec3 rgb = texture2D(uTileTex, uv).rgb;
    vec2 cell = fract(uv);
    vec2 fw = fwidth(uv);
    float maxFw = max(fw.x, fw.y);
    float edgeDist = min(min(cell.x, 1.0 - cell.x), min(cell.y, 1.0 - cell.y));
    float aa = max(maxFw * 1.35, 0.003);
    float grout = smoothstep(0.006, 0.006 + aa, edgeDist);
    // Fade grout contrast smoothly in the far distance so horizon tiles stay seamless
    float nearMask = 1.0 - smoothstep(0.025, 0.14, maxFw);
    float groutFactor = mix(1.0, grout, nearMask);
    return mix(rgb * 0.84, rgb, groutFactor);
  }

  void main() {
    vec3 roomRgb = texture2D(uRoomTex, vUv).rgb;

    if (uUseDynamicTile < 0.5) {
      gl_FragColor = vec4(roomRgb, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return;
    }

    float mask = texture2D(uMaskTex, vUv).r;

    float lon = (vUv.x - 0.5) * 6.28318530718;
    float lat = (vUv.y - 0.5) * 3.14159265359;

    float sinLat = sin(lat);
    float cosLat = cos(lat);
    float t = 1.55 / max(-sinLat, 0.085);
    vec2 floorPos = vec2(cosLat * cos(lon), cosLat * sin(lon)) * t;
    vec2 floorUv = floorPos * uTileRepeat;
    // Feather floor mask cleanly before the horizon so grazing angles remain crack-free
    mask *= 1.0 - smoothstep(-0.055, -0.015, lat);
    vec3 tileWithGrout = sampleWithGrout(floorUv);

    // Preserve natural contact shadows, sunlight beams, and furniture grounding
    float roomLum = dot(roomRgb, vec3(0.2126, 0.7152, 0.0722));
    float roomShade = clamp(roomLum / max(uBaseFloorLum, 0.06), 0.65, 1.24);
    float shade = mix(0.90, roomShade, 0.55);
    float spec = clamp(max(0.0, roomLum - uBaseFloorLum * 1.3) * uGlossy * 0.11, 0.0, 0.06);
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
  onRequestTiles?: () => void;
  tilesLoading?: boolean;
  tilesError?: string | null;
  onRetryTiles?: () => void;
  tilesPage?: PagedResponse<Product>;
  onChangeTilesPage?: (page: number) => void;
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
 * Uses crisp 4K WebP panoramas (with automatic JPG fallback), bounded LRU
 * texture caching, anisotropic mipmap filtering, and independent floor/wall
 * sampling so tile veining and textures stay sharp at every angle.
 */
export function RoomVisualizer360({
  activeProduct,
  availableProducts = [],
  initialScene,
  onSelectProduct,
  onRequestTiles,
  tilesLoading = false,
  tilesError = null,
  onRetryTiles,
  tilesPage,
  onChangeTilesPage,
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
  const [tileUnavailable, setTileUnavailable] = useState(false);

  // Point toward u = 0.5 (center hero view) with crisp architectural 60° FOV (no fisheye stretching)
  const viewRef = useRef({ lon: 180, lat: -8, fov: 60 });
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

  const normalizedPrimaryImageUrl = useMemo(
    () => normalizeImageUrl(activeProduct.primaryImageUrl),
    [activeProduct.primaryImageUrl]
  );
  const hasCustomUpload = useMemo(
    () =>
      normalizedPrimaryImageUrl.startsWith("/uploads/") ||
      normalizedPrimaryImageUrl.startsWith("http://") ||
      normalizedPrimaryImageUrl.startsWith("https://"),
    [normalizedPrimaryImageUrl]
  );

  const activeScene = SCENES.find((s) => s.id === sceneId) ?? SCENES[0];
  // Never mask an admin-uploaded product image behind a hardcoded studio panorama
  const studioPanoramaUrl = hasCustomUpload || STUDIO_COVERS[activeProduct.productCode] !== normalizedPrimaryImageUrl
    ? undefined
    : PRODUCT_PANORAMAS[activeProduct.productCode]?.[sceneId];
  // Load lightweight 4K WebP first (2-3x faster than JPG), with automatic JPG fallback
  const activePanoramaUrl = studioPanoramaUrl ?? activeScene.fallbackPanoramaUrl;
  const studioPanoramaJpgFallback = studioPanoramaUrl
    ? studioPanoramaUrl.replace(/\.webp$/i, ".jpg")
    : activeScene.fallbackJpgUrl;
  const useDynamicTile = !studioPanoramaUrl;
  const rawTileImageUrl = useMemo(() => {
    // Prefer a flat material image from the product gallery when the cover is a room photo.
    if (/^\/images\/(hero-|surface-)/.test(normalizedPrimaryImageUrl)) {
      return (
        activeProduct.galleryImages?.find((url) => url.startsWith("/images/tiles/")) ??
        HERO_SURFACE_TILE_FALLBACKS[normalizedPrimaryImageUrl] ??
        "/images/tiles/marble-calacatta.jpg"
      );
    }
    return normalizedPrimaryImageUrl;
  }, [normalizedPrimaryImageUrl, activeProduct.galleryImages]);
  // Route local/uploaded HD tile textures through /api/hd-image for instant WebP delivery at crisp 1024px+
  const tileImageUrl = useMemo(() => {
    if (!rawTileImageUrl) return "";
    if (rawTileImageUrl.startsWith("/images/") || rawTileImageUrl.startsWith("/uploads/")) {
      return `/api/hd-image?src=${encodeURIComponent(rawTileImageUrl)}&w=1400&q=88`;
    }
    return rawTileImageUrl;
  }, [rawTileImageUrl]);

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
        preserveDrawingBuffer: false,
      });
    } catch {
      setWebglFallback(true);
      setIsLoading(false);
      return;
    }

    rendererRef.current = renderer;
    setWebglFallback(false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.NoToneMapping;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      viewRef.current.fov,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      200
    );

    const geometry = new THREE.SphereGeometry(50, 96, 64);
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
        viewRef.current.lon -= 0.055;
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
    dom.style.touchAction = "none";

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
        Math.min(90, viewRef.current.fov + e.deltaY * 0.04)
      );
    };

    dom.addEventListener("pointerdown", onPointerDown);
    dom.addEventListener("pointermove", onPointerMove);
    dom.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("pointercancel", onPointerUp);
    dom.addEventListener("wheel", onWheel, { passive: false });

    const texCache = textureCacheRef.current;

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("pointermove", onPointerMove);
      dom.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("pointercancel", onPointerUp);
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

  // Load textures on demand with LRU eviction, WebP->JPG fallback, and sharp anisotropic filtering
  useEffect(() => {
    const mat = sphereMatRef.current;
    if (!mat) return;

    const touchCache = (key: string, tex: THREE.Texture) => {
      const cache = textureCacheRef.current;
      cache.delete(key);
      cache.set(key, tex);
      while (cache.size > MAX_CACHED_TEXTURES) {
        const oldestKey = cache.keys().next().value;
        if (!oldestKey) break;
        const oldestTex = cache.get(oldestKey);
        const currentMat = sphereMatRef.current;
        const inUse =
          currentMat &&
          (currentMat.uniforms.uRoomTex.value === oldestTex ||
            currentMat.uniforms.uMaskTex.value === oldestTex ||
            currentMat.uniforms.uTileTex.value === oldestTex);
        if (inUse) break;
        oldestTex?.dispose();
        cache.delete(oldestKey);
      }
    };

    const loadTex = async (
      rawUrl: string,
      options: { srgb?: boolean; repeat?: boolean; isMask?: boolean } = {}
    ): Promise<THREE.Texture> => {
      const url = normalizeImageUrl(rawUrl);
      const cacheKey = `${url}|r=${Boolean(options.repeat)}|s=${options.srgb !== false}|m=${Boolean(options.isMask)}`;
      const cached = textureCacheRef.current.get(cacheKey);
      if (cached) {
        touchCache(cacheKey, cached);
        return cached;
      }

      const img = await loadHtmlImage(url);
      let source: HTMLImageElement | HTMLCanvasElement = img;

      // Only resize if larger than GPU maxTextureSize — avoids CPU resampling lag and preserves native HD detail
      const maxSize = rendererRef.current?.capabilities.maxTextureSize ?? 4096;
      if (img.naturalWidth > maxSize || img.naturalHeight > maxSize) {
        const scale = Math.min(maxSize / img.naturalWidth, maxSize / img.naturalHeight);
        const targetW = Math.max(1, Math.floor(img.naturalWidth * scale));
        const targetH = Math.max(1, Math.floor(img.naturalHeight * scale));
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(img, 0, 0, targetW, targetH);
          source = canvas;
        }
      }

      const tex = new THREE.Texture(source);
      tex.colorSpace = options.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
      tex.magFilter = THREE.LinearFilter;

      if (options.isMask) {
        tex.generateMipmaps = false;
        tex.minFilter = THREE.LinearFilter;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
      } else {
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.anisotropy = Math.min(16, rendererRef.current?.capabilities.getMaxAnisotropy() ?? 8);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = options.repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
      }

      tex.needsUpdate = true;
      touchCache(cacheKey, tex);
      return tex;
    };

    const loadPanoramaWithFallback = () =>
      loadTex(activePanoramaUrl, { srgb: true }).catch(() =>
        loadTex(studioPanoramaJpgFallback, { srgb: true })
      );

    let cancelled = false;
    setIsLoading(true);
    setWebglFallback(false);
    setTileUnavailable(false);

    const roomPromise = loadPanoramaWithFallback();
    const maskPromise = useDynamicTile
      ? loadTex(activeScene.maskUrl.replace("/masks/", "/masks-safe/"), { srgb: false, isMask: true }).catch(() => null)
      : Promise.resolve(null);
    const tilePromise =
      useDynamicTile && tileImageUrl
        ? loadTex(tileImageUrl, { srgb: true, repeat: true }).catch(() =>
            rawTileImageUrl && rawTileImageUrl !== tileImageUrl
              ? loadTex(rawTileImageUrl, { srgb: true, repeat: true }).catch(() => null)
              : null
          )
        : Promise.resolve(null);

    // Show the room panorama immediately as soon as it arrives, then apply the tile floor seamlessly if still decoding
    roomPromise
      .then((roomTex) => {
        if (cancelled || !sphereMatRef.current) return;
        const m = sphereMatRef.current;
        m.uniforms.uRoomTex.value = roomTex;
        m.uniforms.uUseDynamicTile.value = 0.0;
        m.needsUpdate = true;
        setIsLoading(false);
      })
      .catch(() => {});

    Promise.all([roomPromise, maskPromise, tilePromise])
      .then(([roomTex, maskTex, tileTex]) => {
        if (cancelled || !sphereMatRef.current) return;
        const m = sphereMatRef.current;
        m.uniforms.uRoomTex.value = roomTex;
        m.uniforms.uMaskTex.value = maskTex;
        m.uniforms.uTileTex.value = tileTex;
        m.uniforms.uUseDynamicTile.value = useDynamicTile && maskTex && tileTex ? 1.0 : 0.0;
        setTileUnavailable(useDynamicTile && (!maskTex || !tileTex));
        m.uniforms.uTileRepeat.value.set(tileRepeat[0], tileRepeat[1]);
        m.uniforms.uBaseFloorLum.value = Math.pow(activeScene.baseFloorLum, 2.2);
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
    studioPanoramaJpgFallback,
    activeScene.maskUrl,
    activeScene.baseFloorLum,
    tileImageUrl,
    rawTileImageUrl,
    useDynamicTile,
    tileRepeat,
    isGlossyFinish,
  ]);

  // Quietly warm browser cache for sibling room WebP panoramas so switching rooms is instant
  useEffect(() => {
    const timer = setTimeout(() => {
      SCENES.forEach((s) => {
        if (s.id === sceneId) return;
        const img = new Image();
        img.decoding = "async";
        img.src = s.fallbackPanoramaUrl;
      });
    }, 1200);
    return () => clearTimeout(timer);
  }, [sceneId]);

  const adjustZoom = (deltaFov: number) => {
    viewRef.current.fov = Math.max(35, Math.min(90, viewRef.current.fov + deltaFov));
  };

  const resetCamera = () => {
    viewRef.current = { lon: 180, lat: -8, fov: 60 };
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

  const controlBtnClass = isFullscreen
    ? "p-2 rounded-lg border border-white/30 bg-white/15 backdrop-blur-md text-white hover:bg-white/25 transition-colors drop-shadow-sm"
    : "p-2 rounded-lg border border-stone-200/90 bg-white text-navy-900 hover:border-gold-400 hover:bg-stone-50 transition-colors shadow-2xs";

  return (
    <div
      id="visualizer-360"
      ref={wrapperRef}
      className={`overflow-hidden flex flex-col transition-colors ${
        isFullscreen
          ? "relative w-screen h-screen bg-transparent rounded-none border-0"
          : "bg-white rounded-2xl border border-stone-200/90 shadow-lg"
      }`}
    >
      {/* Top Bar — Floating Transparent Glass in Fullscreen, Light Architectural Header Inline */}
      <div
        className={`px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 ${
          isFullscreen
            ? "absolute top-0 left-0 right-0 z-30 bg-gradient-to-b from-black/35 via-black/15 to-transparent backdrop-blur-[2px] border-b border-white/10 text-white"
            : "border-b bg-white/95 border-stone-200/80 text-navy-950 backdrop-blur-md"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center shrink-0 ${
              isFullscreen
                ? "bg-white/15 backdrop-blur-md border-white/30 text-gold-300"
                : "bg-gold-50 border-gold-300/60 text-gold-600"
            }`}
          >
            <Compass className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-widest ${
                  isFullscreen ? "text-gold-300 drop-shadow-sm" : "text-gold-600"
                }`}
              >
                360° Room Panorama
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                  isFullscreen
                    ? "bg-white/15 backdrop-blur-md text-white border border-white/25"
                    : "bg-stone-100 text-slate-600 border border-stone-200/80"
                }`}
              >
                {activeProduct.productCode}
              </span>
              {activeProduct.isOutOfStock && (
                <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold uppercase border border-rose-200">
                  Out of Stock
                </span>
              )}
            </div>
            <h3
              className={`font-display text-lg sm:text-xl font-semibold leading-tight truncate ${
                isFullscreen ? "text-white drop-shadow-sm" : "text-navy-950"
              }`}
            >
              {activeProduct.name}
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {(onRequestTiles || availableProducts.length > 1) && onSelectProduct && (
            <button
              type="button"
              onClick={() => {
                const next = !tileSwitcherOpen;
                setTileSwitcherOpen(next);
                if (next && onRequestTiles) onRequestTiles();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400 transition-colors shadow-xs"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Change Tile</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
              autoRotate
                ? isFullscreen
                  ? "border-gold-300/70 bg-gold-500/25 backdrop-blur-md text-gold-200"
                  : "border-navy-900 bg-navy-900 text-white shadow-2xs"
                : isFullscreen
                ? "border-white/30 bg-white/15 backdrop-blur-md text-white hover:bg-white/25"
                : "border-stone-200/90 bg-white text-slate-700 hover:border-gold-400"
            }`}
          >
            {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">Auto Rotate</span>
          </button>

          <button type="button" onClick={() => adjustZoom(-10)} className={controlBtnClass} title="Zoom in" aria-label="Zoom in">
            <ZoomIn className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => adjustZoom(10)} className={controlBtnClass} title="Zoom out" aria-label="Zoom out">
            <ZoomOut className="w-4 h-4" />
          </button>
          <button type="button" onClick={resetCamera} className={controlBtnClass} title="Reset 360° view" aria-label="Reset 360 degree view">
            <RotateCcw className="w-4 h-4" />
          </button>
          <button type="button" onClick={toggleFullscreen} className={controlBtnClass} title="Toggle fullscreen" aria-label="Toggle fullscreen">
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 360° Panorama Viewport */}
      <div
        className={`relative w-full select-none bg-stone-100 ${
          isFullscreen ? "flex-1 h-full w-full min-h-0" : "h-[64vh] min-h-[460px] max-h-[760px]"
        }`}
      >
        {webglFallback ? (
          <div className="h-full flex flex-col items-center justify-center p-6 sm:p-8 text-center text-navy-950 bg-stone-100">
            <img
              src={activePanoramaUrl}
              alt={`${activeProduct.name} in ${activeScene.label}`}
              onError={(e) => {
                if (e.currentTarget.getAttribute("src") !== studioPanoramaJpgFallback) {
                  e.currentTarget.src = studioPanoramaJpgFallback;
                }
              }}
              className="w-full max-w-2xl h-56 sm:h-64 rounded-xl object-cover border border-stone-200 shadow-md mb-4"
            />
            <p className="font-display text-2xl text-navy-950">
              {activeProduct.name} — {activeScene.label}
            </p>
            <p className="text-sm text-slate-600 max-w-md mt-1">
              WebGL hardware acceleration is unavailable in this browser context.
            </p>
          </div>
        ) : (
          <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        )}

        {/* Loading Overlay */}
        {isLoading && !webglFallback && (
          <div className="absolute inset-0 flex items-center justify-center bg-stone-100/55 backdrop-blur-xs z-10 pointer-events-none">
            <CenterTileLoader label={`Loading 360° ${activeScene.label}...`} />
          </div>
        )}

        {tileUnavailable && !webglFallback && (
          <div role="status" className="absolute bottom-12 left-3 right-3 z-10 rounded-lg bg-white/95 px-3 py-2 text-xs text-navy-950 shadow-md sm:right-auto">
            The room photo is shown without the selected tile because its surface image could not be loaded.
          </div>
        )}

        {/* Top-Left Brand + Selected Tile Floating Glass Card */}
        <div
          className={`absolute left-3 sm:left-4 z-10 flex items-start gap-2 max-w-[calc(100%-24px)] ${
            isFullscreen ? "top-[76px] sm:top-[82px]" : "top-3 sm:top-4"
          }`}
        >
          <div className="bg-white/88 backdrop-blur-md rounded-xl px-2.5 py-2 shadow-md border border-stone-200/80 flex items-center gap-2.5">
            <img
              src="/images/divya-traders-logo.png"
              alt="Divya Traders"
              className="h-7 sm:h-8 w-auto object-contain shrink-0"
            />
            <div className="h-7 w-px bg-stone-200 shrink-0" />
            <img
              src={normalizedPrimaryImageUrl}
              alt={activeProduct.name}
              onError={(e) => {
                e.currentTarget.style.visibility = "hidden";
              }}
              className="w-9 h-9 rounded-lg object-cover border border-stone-200 bg-stone-100 shrink-0"
            />
            <div className="pr-0.5 hidden sm:block min-w-0">
              <p className="text-xs font-bold text-navy-950 leading-tight truncate max-w-[180px]">
                {activeProduct.name}
              </p>
              <p className="text-[11px] text-slate-500 truncate max-w-[210px]">
                {activeProduct.dimensions} · {activeProduct.finishes[0] || "Porcelain"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInfoOpen((v) => !v)}
              className="p-1.5 rounded-full text-navy-900 hover:bg-stone-100 transition-colors shrink-0"
              title="Tile & 360° View Details"
              aria-label="Toggle 360 view details"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Info Popover */}
        {infoOpen && (
          <div
            className={`absolute left-3 sm:left-4 z-20 w-72 max-w-[calc(100%-24px)] bg-white/95 text-navy-950 rounded-xl p-4 border border-stone-200 shadow-xl backdrop-blur-md text-xs space-y-1.5 ${
              isFullscreen ? "top-[142px] sm:top-[150px]" : "top-[72px] sm:top-[76px]"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-gold-600">
                {activeScene.label} 360°
              </span>
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                className="text-slate-400 hover:text-navy-950 font-semibold"
              >
                Close
              </button>
            </div>
            <p className="text-slate-600">{activeScene.description}</p>
            <p className="text-navy-900 pt-1.5 border-t border-stone-200/80">
              <span className="text-slate-500">Active Tile:</span> {activeProduct.name} ({activeProduct.productCode})
            </p>
            <p className="text-slate-500">
              Drag in any direction to look 360°, or scroll/pinch to zoom.
            </p>
          </div>
        )}

        {/* Bottom-Left Controls Hint */}
        <div
          className={`pointer-events-none absolute left-3 sm:left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 border border-stone-200/80 text-[11px] font-medium text-navy-900 shadow-sm backdrop-blur-md ${
            isFullscreen ? "bottom-[64px] sm:bottom-[68px]" : "bottom-3 sm:bottom-4"
          }`}
        >
          <Compass className="w-3.5 h-3.5 text-gold-600 shrink-0" />
          <span className="hidden sm:inline">Drag 360° to look around · Scroll to zoom</span>
          <span className="sm:hidden">Drag 360° · Zoom</span>
        </div>

        {/* In-Visualizer Tile Switcher Drawer (Lazy-loaded & paginated on demand) */}
        {tileSwitcherOpen && onSelectProduct && (
          <div
            className={`absolute right-3 w-72 max-w-[calc(100%-24px)] bg-white/95 border border-stone-200 rounded-xl p-3 flex flex-col backdrop-blur-md z-30 shadow-2xl ${
              isFullscreen ? "top-[76px] bottom-[64px]" : "top-3 bottom-3"
            }`}
          >
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-200/80 shrink-0">
              <span className="text-xs font-bold uppercase tracking-wider text-navy-950">
                Select Tile in 360° Room
              </span>
              <button
                type="button"
                onClick={() => setTileSwitcherOpen(false)}
                className="text-xs font-semibold text-slate-500 hover:text-navy-950"
              >
                Close
              </button>
            </div>
            <div className="flex-1 overflow-y-auto collections-scroll space-y-1.5 pr-1">
              {tilesLoading && availableProducts.length === 0 ? (
                <div className="py-12 flex justify-center">
                  <CenterTileLoader compact label="Loading Tiles..." />
                </div>
              ) : tilesError && availableProducts.length === 0 ? (
                <div className="py-10 px-3 text-center space-y-2.5">
                  <p className="text-xs text-rose-700 leading-relaxed">{tilesError}</p>
                  {onRetryTiles && (
                    <button
                      type="button"
                      onClick={onRetryTiles}
                      className="px-3 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800 transition-colors"
                    >
                      Retry
                    </button>
                  )}
                </div>
              ) : availableProducts.length === 0 ? (
                <div className="py-10 px-3 text-center text-xs text-slate-500">
                  No 360° tiles available yet.
                </div>
              ) : (
                availableProducts.map((tile) => {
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
                          ? "bg-gold-50 border border-gold-400/70"
                          : "hover:bg-stone-50 border border-transparent"
                      } ${tilesLoading ? "opacity-60" : ""}`}
                    >
                      <img
                        src={tile.primaryImageUrl}
                        alt={tile.name}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.style.visibility = "hidden";
                        }}
                        className="w-10 h-10 rounded-md object-cover bg-stone-100 border border-stone-200 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-navy-950 truncate">{tile.name}</p>
                        <p className="text-[10px] text-slate-500 truncate">
                          {tile.categoryName}
                          {tile.isOutOfStock ? " · Out of Stock" : ""}
                        </p>
                      </div>
                      {isCurrent && <Check className="w-4 h-4 text-gold-600 shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>
            {tilesPage && tilesPage.totalPages > 1 && onChangeTilesPage && (
              <div className="pt-2 mt-2 border-t border-stone-200/80 flex items-center justify-between text-[11px] shrink-0">
                <button
                  type="button"
                  disabled={!tilesPage.hasPreviousPage || tilesLoading}
                  onClick={() => onChangeTilesPage(Math.max(1, tilesPage.pageNumber - 1))}
                  className="px-2 py-1 rounded border border-stone-200 bg-white font-semibold text-navy-900 disabled:opacity-35"
                >
                  &lt;
                </button>
                <span className="font-mono text-slate-600">
                  {tilesPage.pageNumber} / {tilesPage.totalPages}
                </span>
                <button
                  type="button"
                  disabled={!tilesPage.hasNextPage || tilesLoading}
                  onClick={() => onChangeTilesPage(Math.min(tilesPage.totalPages, tilesPage.pageNumber + 1))}
                  className="px-2 py-1 rounded border border-stone-200 bg-white font-semibold text-navy-900 disabled:opacity-35"
                >
                  &gt;
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Room Switcher Bar — Floating Transparent Glass in Fullscreen, Light Frosted Inline */}
      <div
        className={`px-3 sm:px-5 py-2.5 flex items-center justify-between gap-3 ${
          isFullscreen
            ? "absolute bottom-0 left-0 right-0 z-30 bg-gradient-to-t from-black/35 via-black/15 to-transparent backdrop-blur-[2px] border-t border-white/10"
            : "border-t bg-stone-50/90 border-stone-200/80 backdrop-blur-md"
        }`}
      >
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto collections-scroll pb-0.5 min-w-0 flex-1">
          <span
            className={`text-[10px] uppercase tracking-wider font-bold shrink-0 mr-1 ${
              isFullscreen ? "text-white/90 drop-shadow-sm" : "text-slate-500"
            }`}
          >
            Room:
          </span>
          {SCENES.map((s) => {
            const active = sceneId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSceneId(s.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all shrink-0 border ${
                  active
                    ? isFullscreen
                      ? "bg-gold-500/90 backdrop-blur-md text-navy-950 border-gold-300/80 shadow-sm"
                      : "bg-navy-900 text-white border-navy-900 shadow-xs"
                    : isFullscreen
                    ? "bg-white/18 backdrop-blur-md text-white border-white/30 hover:bg-white/30 drop-shadow-sm"
                    : "bg-white text-slate-700 border-stone-200/90 hover:border-gold-400 hover:text-navy-950"
                }`}
              >
                {active && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isFullscreen ? "bg-navy-950" : "bg-gold-400"
                    }`}
                  />
                )}
                {s.label}
              </button>
            );
          })}
        </div>
        <p
          className={`text-[11px] shrink-0 hidden xl:block ${
            isFullscreen ? "text-white/90 drop-shadow-sm" : "text-slate-500"
          }`}
        >
          {activeScene.description}
        </p>
      </div>
    </div>
  );
}
