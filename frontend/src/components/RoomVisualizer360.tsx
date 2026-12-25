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
import { useBranding } from "./BrandingContext";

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

const SCENES: SceneMeta[] = [
  {
    id: "living-room",
    label: "Living Room",
    fallbackPanoramaUrl: "/panoramas/living-room.webp",
    fallbackJpgUrl: "/panoramas/living-room.jpg",
    maskUrl: "/panoramas/masks/living-room.png",
    baseFloorLum: 0.42,
    description: "Sunlit modern living room 360° architectural panorama",
  },
  {
    id: "hall",
    label: "Grand Hall",
    fallbackPanoramaUrl: "/panoramas/hall.webp",
    fallbackJpgUrl: "/panoramas/hall.jpg",
    maskUrl: "/panoramas/masks/hall.png",
    baseFloorLum: 0.26,
    description: "Grand architectural hall & chandelier foyer 360° panorama",
  },
  {
    id: "kitchen",
    label: "Kitchen & Island",
    fallbackPanoramaUrl: "/panoramas/kitchen.webp",
    fallbackJpgUrl: "/panoramas/kitchen.jpg",
    maskUrl: "/panoramas/masks/kitchen.png",
    baseFloorLum: 0.5,
    description: "Open-plan modern kitchen & island 360° panorama",
  },
  {
    id: "bathroom",
    label: "Spa Bathroom",
    fallbackPanoramaUrl: "/panoramas/bathroom.webp",
    fallbackJpgUrl: "/panoramas/bathroom.jpg",
    maskUrl: "/panoramas/masks/bathroom.png",
    baseFloorLum: 0.34,
    description: "Tiled walk-in shower & soaking tub 360° panorama",
  },
  {
    id: "terrace",
    label: "Outdoor Terrace",
    fallbackPanoramaUrl: "/panoramas/terrace.webp",
    fallbackJpgUrl: "/panoramas/terrace.jpg",
    maskUrl: "/panoramas/masks/terrace.png",
    baseFloorLum: 0.38,
    description: "Stone-paved outdoor terrace & courtyard 360° panorama",
  },
  {
    id: "garden",
    label: "Garden Courtyard",
    fallbackPanoramaUrl: "/panoramas/garden.webp",
    fallbackJpgUrl: "/panoramas/garden.jpg",
    maskUrl: "/panoramas/masks/garden.png",
    baseFloorLum: 0.42,
    description: "Landscaped garden patio & walkways 360° panorama",
  },
  {
    id: "bedroom",
    label: "Master Bedroom",
    fallbackPanoramaUrl: "/panoramas/bedroom.webp",
    fallbackJpgUrl: "/panoramas/bedroom.jpg",
    maskUrl: "/panoramas/masks/bedroom.png",
    baseFloorLum: 0.62,
    description: "Luxury master bedroom suite 360° panorama",
  },
];

/**
 * Studio pre-rendered 4K WebP equirectangular panoramas mapped by
 * ProductCode -> RoomSceneId -> Panorama URL.
 * Original JPGs remain alongside as automatic fallback.
 * Any (Product, RoomSceneId) pair without an entry here projects the original
 * full-resolution product image onto the room's floor/surface in real time.
 */
const PRODUCT_PANORAMAS: Record<string, Partial<Record<RoomSceneId, string>>> = {
  "DT-MB-101": {
    "living-room": "/panoramas/products/DT-MB-101-living-room.webp",
    hall: "/panoramas/products/DT-MB-101-hall.webp",
    bathroom: "/panoramas/products/DT-MB-101-bathroom.webp",
  },
  "DT-MB-104": {
    "living-room": "/panoramas/products/DT-MB-104-living-room.webp",
    bathroom: "/panoramas/products/DT-MB-104-bathroom.webp",
  },
  "DT-WD-201": {
    kitchen: "/panoramas/products/DT-WD-201-kitchen.webp",
    "living-room": "/panoramas/products/DT-WD-201-living-room.webp",
    hall: "/panoramas/products/DT-WD-201-hall.webp",
    bedroom: "/panoramas/products/DT-WD-201-bedroom.webp",
  },
  "DT-WD-208": {
    bedroom: "/panoramas/products/DT-WD-208-bedroom.webp",
  },
  "DT-ST-301": {
    terrace: "/panoramas/products/DT-ST-301-terrace.webp",
    garden: "/panoramas/products/DT-ST-301-garden.webp",
  },
};

const MAX_CACHED_TEXTURES = 10;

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

function isPowerOfTwo(n: number): boolean {
  return n > 0 && (n & (n - 1)) === 0;
}

function nearestPowerOfTwo(n: number, minVal = 256, maxVal = 1024): number {
  const clamped = Math.max(minVal, Math.min(maxVal, n));
  return Math.pow(2, Math.round(Math.log2(clamped)));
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

function parseTileRepeat(dimensions?: string): [number, number] {
  if (!dimensions) return [1.25, 1.25];
  const matches = dimensions.match(/\d+(?:\.\d+)?/g);
  if (!matches || matches.length < 2) return [1.25, 1.25];
  const wMm = parseFloat(matches[0]);
  const hMm = parseFloat(matches[1]);
  if (!Number.isFinite(wMm) || !Number.isFinite(hMm) || wMm <= 0 || hMm <= 0) {
    return [1.25, 1.25];
  }
  const repX = Math.min(5.5, Math.max(0.45, 1000 / wMm));
  const repY = Math.min(5.5, Math.max(0.45, 1000 / hMm));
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
    vec3 rgb = texture2D(uTileTex, uv, -0.35).rgb;
    vec2 cell = fract(uv);
    float edgeDist = min(min(cell.x, 1.0 - cell.x), min(cell.y, 1.0 - cell.y));
    float grout = smoothstep(0.0, 0.018, edgeDist);
    return mix(rgb * 0.74, rgb, grout);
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
    if (mask < 0.01) {
      gl_FragColor = vec4(roomRgb, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return;
    }

    float lon = (vUv.x - 0.5) * 6.28318530718;
    float lat = (vUv.y - 0.5) * 3.14159265359;

    float sinLat = sin(lat);
    float cosLat = cos(lat);
    float t = 1.55 / max(-sinLat, 0.06);
    vec2 floorPos = vec2(cosLat * cos(lon), cosLat * sin(lon)) * t;
    vec2 floorUv = floorPos * uTileRepeat;
    vec2 wallUv = vec2(vUv.x * 7.5 * uTileRepeat.x, (vUv.y - 0.5) * 4.5 * uTileRepeat.y);

    float floorBlend = smoothstep(-0.02, -0.09, lat);
    vec3 tileWithGrout;
    if (floorBlend >= 0.995) {
      tileWithGrout = sampleWithGrout(floorUv);
    } else if (floorBlend <= 0.005) {
      tileWithGrout = sampleWithGrout(wallUv);
    } else {
      tileWithGrout = mix(sampleWithGrout(wallUv), sampleWithGrout(floorUv), floorBlend);
    }

    // Preserve contact shadows, sunlight beams, and glossy window reflections from base room
    float roomLum = dot(roomRgb, vec3(0.2126, 0.7152, 0.0722));
    float shade = clamp(roomLum / max(uBaseFloorLum, 0.08), 0.28, 1.28);
    float spec = max(0.0, roomLum - uBaseFloorLum * 1.18) * uGlossy * 0.44;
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
  tilesPage,
  onChangeTilesPage,
}: RoomVisualizer360Props) {
  const { logoUrl, companyName } = useBranding();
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
  const studioPanoramaUrl = hasCustomUpload
    ? undefined
    : PRODUCT_PANORAMAS[activeProduct.productCode]?.[sceneId];
  const studioPanoramaJpgFallback = studioPanoramaUrl
    ? studioPanoramaUrl.replace(/\.webp$/i, ".jpg")
    : activeScene.fallbackJpgUrl;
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

    const geometry = new THREE.SphereGeometry(50, 72, 48);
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
        Math.min(105, viewRef.current.fov + e.deltaY * 0.04)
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

      // For repeating tile textures, ensure power-of-two dimensions (<= 2048px) so
      // uploaded JPEGs/PNGs/WebPs render crisply with mipmaps across both WebGL1 & WebGL2
      if (
        options.repeat &&
        (!isPowerOfTwo(img.naturalWidth) ||
          !isPowerOfTwo(img.naturalHeight) ||
          img.naturalWidth > 2048 ||
          img.naturalHeight > 2048)
      ) {
        const targetW = nearestPowerOfTwo(img.naturalWidth, 256, 1024);
        const targetH = nearestPowerOfTwo(img.naturalHeight, 256, 1024);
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
        tex.anisotropy = rendererRef.current?.capabilities.getMaxAnisotropy() ?? 8;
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

    const roomPromise = loadPanoramaWithFallback();
    const maskPromise = useDynamicTile
      ? loadTex(activeScene.maskUrl, { srgb: false, isMask: true }).catch(() => null)
      : Promise.resolve(null);
    const tilePromise =
      useDynamicTile && normalizedPrimaryImageUrl
        ? loadTex(normalizedPrimaryImageUrl, { srgb: true, repeat: true }).catch(() => null)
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
    studioPanoramaJpgFallback,
    activeScene.maskUrl,
    activeScene.baseFloorLum,
    normalizedPrimaryImageUrl,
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

  const controlBtnClass = isFullscreen
    ? "p-2 rounded-lg border border-white/20 bg-white/10 text-stone-100 hover:bg-white/20 transition-colors"
    : "p-2 rounded-lg border border-stone-200/90 bg-white text-navy-900 hover:border-gold-400 hover:bg-stone-50 transition-colors shadow-2xs";

  return (
    <div
      id="visualizer-360"
      ref={wrapperRef}
      className={`overflow-hidden flex flex-col transition-colors ${
        isFullscreen
          ? "bg-navy-950 rounded-none border-0"
          : "bg-white rounded-2xl border border-stone-200/90 shadow-lg"
      }`}
    >
      {/* Top Bar — Blended Light Architectural Header */}
      <div
        className={`px-4 sm:px-5 py-3 border-b flex flex-wrap items-center justify-between gap-3 backdrop-blur-md ${
          isFullscreen
            ? "bg-navy-900/95 border-white/10 text-white"
            : "bg-white/95 border-stone-200/80 text-navy-950"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center shrink-0 ${
              isFullscreen
                ? "bg-gold-500/20 border-gold-400/40 text-gold-400"
                : "bg-gold-50 border-gold-300/60 text-gold-600"
            }`}
          >
            <Compass className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-widest ${
                  isFullscreen ? "text-gold-400" : "text-gold-600"
                }`}
              >
                360° Room Panorama
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                  isFullscreen
                    ? "bg-white/10 text-stone-200"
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
                isFullscreen ? "text-white" : "text-navy-950"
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
                  ? "border-gold-400/60 bg-gold-500/20 text-gold-300"
                  : "border-navy-900 bg-navy-900 text-white shadow-2xs"
                : isFullscreen
                ? "border-white/20 text-stone-200 hover:bg-white/10"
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
          isFullscreen ? "flex-1 min-h-0" : "h-[380px] sm:h-[490px] lg:h-[580px]"
        }`}
      >
        {webglFallback ? (
          <div className="h-full flex flex-col items-center justify-center p-6 sm:p-8 text-center text-navy-950 bg-stone-100">
            <img
              src={activePanoramaUrl}
              alt={`${activeProduct.name} in ${activeScene.label}`}
              onError={(e) => {
                e.currentTarget.src = studioPanoramaJpgFallback;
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

        {/* Top-Left Brand + Selected Tile Floating Glass Card */}
        <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 flex items-start gap-2 max-w-[calc(100%-24px)]">
          <div className="bg-white/92 backdrop-blur-md rounded-xl px-2.5 py-2 shadow-md border border-stone-200/80 flex items-center gap-2.5">
            {logoUrl ? (
              <>
                <img
                  src={logoUrl}
                  alt={companyName}
                  className="h-7 sm:h-8 w-auto object-contain shrink-0"
                />
                <div className="h-7 w-px bg-stone-200 shrink-0" />
              </>
            ) : (
              <>
                <span className="text-[11px] font-bold text-navy-950 shrink-0">{companyName}</span>
                <div className="h-7 w-px bg-stone-200 shrink-0" />
              </>
            )}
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
          <div className="absolute top-[72px] sm:top-[76px] left-3 sm:left-4 z-20 w-72 max-w-[calc(100%-24px)] bg-white/95 text-navy-950 rounded-xl p-4 border border-stone-200 shadow-xl backdrop-blur-md text-xs space-y-1.5">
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
        <div className="pointer-events-none absolute bottom-3 left-3 sm:bottom-4 sm:left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/88 border border-stone-200/80 text-[11px] font-medium text-navy-900 shadow-sm backdrop-blur-md">
          <Compass className="w-3.5 h-3.5 text-gold-600 shrink-0" />
          <span className="hidden sm:inline">Drag 360° to look around · Scroll to zoom</span>
          <span className="sm:hidden">Drag 360° · Zoom</span>
        </div>

        {/* In-Visualizer Tile Switcher Drawer (Lazy-loaded & paginated on demand) */}
        {tileSwitcherOpen && onSelectProduct && (
          <div className="absolute top-3 right-3 bottom-3 w-72 max-w-[calc(100%-24px)] bg-white/95 border border-stone-200 rounded-xl p-3 flex flex-col backdrop-blur-md z-20 shadow-2xl">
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

      {/* Room Switcher Bar — Light Frosted Strip Blending Naturally With Site */}
      <div
        className={`px-3 sm:px-5 py-2.5 border-t flex items-center justify-between gap-3 backdrop-blur-md ${
          isFullscreen
            ? "bg-navy-900/95 border-white/10"
            : "bg-stone-50/90 border-stone-200/80"
        }`}
      >
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto collections-scroll pb-0.5 min-w-0 flex-1">
          <span
            className={`text-[10px] uppercase tracking-wider font-bold shrink-0 mr-1 ${
              isFullscreen ? "text-stone-400" : "text-slate-500"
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
                      ? "bg-gold-500 text-navy-950 border-gold-400 shadow-xs"
                      : "bg-navy-900 text-white border-navy-900 shadow-xs"
                    : isFullscreen
                    ? "bg-white/10 text-stone-200 border-white/15 hover:bg-white/20"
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
            isFullscreen ? "text-stone-300" : "text-slate-500"
          }`}
        >
          {activeScene.description}
        </p>
      </div>
    </div>
  );
}
