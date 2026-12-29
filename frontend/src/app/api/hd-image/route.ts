import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";

const BACKEND_URL = process.env.BACKEND_URL || "http://127.0.0.1:5150";
const PUBLIC_DIR = path.resolve(process.cwd(), "public");

// Bounded in-memory LRU cache so repeated HD image requests return in < 2ms
const MAX_CACHE_ITEMS = 180;
const imageCache = new Map<string, { buffer: Buffer; contentType: string }>();

function setCache(key: string, value: { buffer: Buffer; contentType: string }) {
  imageCache.delete(key);
  imageCache.set(key, value);
  while (imageCache.size > MAX_CACHE_ITEMS) {
    const oldest = imageCache.keys().next().value;
    if (!oldest) break;
    imageCache.delete(oldest);
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawSrc = (searchParams.get("src") || "").trim();
  const widthParam = Number.parseInt(searchParams.get("w") || "1200", 10);
  const qualityParam = Number.parseInt(searchParams.get("q") || "85", 10);

  if (!rawSrc) {
    return new NextResponse("Missing src", { status: 400 });
  }

  const width = Number.isFinite(widthParam) ? Math.min(2048, Math.max(120, widthParam)) : 1200;
  const quality = Number.isFinite(qualityParam) ? Math.min(95, Math.max(55, qualityParam)) : 85;

  const accept = req.headers.get("accept") || "";
  const format = accept.includes("image/avif")
    ? "avif"
    : accept.includes("image/webp")
    ? "webp"
    : "jpeg";

  const cacheKey = `${rawSrc}|w=${width}|q=${quality}|fmt=${format}`;
  const cached = imageCache.get(cacheKey);
  if (cached) {
    imageCache.delete(cacheKey);
    imageCache.set(cacheKey, cached);
    return new NextResponse(new Uint8Array(cached.buffer), {
      status: 200,
      headers: {
        "Content-Type": cached.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Image-Cache": "HIT",
      },
    });
  }

  try {
    let sourceBuf: Buffer | null = null;

    if (rawSrc.startsWith("/images/") || rawSrc.startsWith("/panoramas/")) {
      const normalizedRel = path.normalize(rawSrc).replace(/^([/\\])+/, "");
      const absPath = path.resolve(PUBLIC_DIR, normalizedRel);
      if (!absPath.startsWith(PUBLIC_DIR)) {
        return new NextResponse("Forbidden path", { status: 403 });
      }
      sourceBuf = await fs.readFile(absPath);
    } else if (rawSrc.startsWith("/uploads/")) {
      const upstream = await fetch(`${BACKEND_URL}${rawSrc}`, { cache: "no-store" });
      if (!upstream.ok) {
        return new NextResponse("Upstream image not found", { status: upstream.status });
      }
      sourceBuf = Buffer.from(await upstream.arrayBuffer());
    } else {
      return new NextResponse("Unsupported src", { status: 400 });
    }

    const pipeline = sharp(sourceBuf, { failOn: "none" })
      .rotate()
      .resize({
        width,
        withoutEnlargement: true,
        fit: "inside",
      });

    let outBuf: Buffer;
    let contentType: string;

    if (format === "avif") {
      outBuf = await pipeline.avif({ quality: Math.max(55, quality - 8), effort: 2 }).toBuffer();
      contentType = "image/avif";
    } else if (format === "webp") {
      outBuf = await pipeline.webp({ quality, effort: 3 }).toBuffer();
      contentType = "image/webp";
    } else {
      outBuf = await pipeline.jpeg({ quality, mozjpeg: true }).toBuffer();
      contentType = "image/jpeg";
    }

    setCache(cacheKey, { buffer: outBuf, contentType });

    return new NextResponse(new Uint8Array(outBuf), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Image-Cache": "MISS",
      },
    });
  } catch {
    return new NextResponse("Image optimization failed", { status: 404 });
  }
}
