using SkiaSharp;

namespace DivyaTraders.Api.Extensions;

public sealed record OptimizedImageResult(
    byte[] Bytes,
    string Extension,
    int Width,
    int Height,
    long OriginalBytes,
    long CompressedBytes)
{
    public int SavedPercent =>
        OriginalBytes <= 0
            ? 0
            : (int)Math.Round(Math.Max(0, (OriginalBytes - CompressedBytes) * 100.0 / OriginalBytes));
}

/// <summary>
/// Compresses and normalizes uploaded raster images using SkiaSharp:
/// - Applies EXIF orientation (fixes sideways phone photos)
/// - Caps oversized dimensions without upscaling
/// - Targets ~520 KB max while preserving sharp visual quality
/// - Preserves transparency via WebP; encodes opaque images as optimized JPEG
/// </summary>
public static class ImageOptimizationHelper
{
    private const int TargetMaxBytes = 520 * 1024;
    private static readonly int[] QualitySteps = [82, 76, 70, 64, 58, 52];

    public static OptimizedImageResult? Optimize(byte[] rawBytes, string originalExt, int maxDimension = 1600)
    {
        using var data = SKData.CreateCopy(rawBytes);
        using var codec = SKCodec.Create(data);
        if (codec == null) return null;

        var info = new SKImageInfo(codec.Info.Width, codec.Info.Height, SKColorType.Rgba8888, SKAlphaType.Unpremul);
        using var decoded = new SKBitmap(info);
        var decodeResult = codec.GetPixels(info, decoded.GetPixels());
        if (decodeResult != SKCodecResult.Success && decodeResult != SKCodecResult.IncompleteInput)
            return null;

        var origin = codec.EncodedOrigin;
        using var oriented = ApplyExifOrientation(decoded, origin);
        var target = oriented ?? decoded;

        var needsResize = target.Width > maxDimension || target.Height > maxDimension;
        SKBitmap? resized = null;
        if (needsResize)
        {
            var scale = Math.Min((double)maxDimension / target.Width, (double)maxDimension / target.Height);
            var newW = Math.Max(1, (int)Math.Round(target.Width * scale));
            var newH = Math.Max(1, (int)Math.Round(target.Height * scale));
            var resizeInfo = new SKImageInfo(newW, newH, SKColorType.Rgba8888, SKAlphaType.Unpremul);
            resized = target.Resize(resizeInfo, new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.Linear));
        }

        try
        {
            var finalBitmap = resized ?? target;
            var hasTransparency = !originalExt.Equals(".jpg", StringComparison.OrdinalIgnoreCase)
                                  && !originalExt.Equals(".jpeg", StringComparison.OrdinalIgnoreCase)
                                  && HasVisibleTransparency(finalBitmap);

            var format = hasTransparency ? SKEncodedImageFormat.Webp : SKEncodedImageFormat.Jpeg;
            var outExt = hasTransparency ? ".webp" : ".jpg";

            byte[] bestBytes = [];
            using (var image = SKImage.FromBitmap(finalBitmap))
            {
                foreach (var quality in QualitySteps)
                {
                    using var encoded = image.Encode(format, quality);
                    if (encoded == null) continue;
                    bestBytes = encoded.ToArray();
                    if (bestBytes.Length <= TargetMaxBytes)
                        break;
                }

                // If an unusually huge/busy photo still exceeds target size after quality step-down,
                // resize one step tighter (max 1200px) so uploads consistently land near ~0.5 MB.
                if (bestBytes.Length > TargetMaxBytes && (finalBitmap.Width > 1200 || finalBitmap.Height > 1200))
                {
                    var tightScale = Math.Min(1200.0 / finalBitmap.Width, 1200.0 / finalBitmap.Height);
                    var tw = Math.Max(1, (int)Math.Round(finalBitmap.Width * tightScale));
                    var th = Math.Max(1, (int)Math.Round(finalBitmap.Height * tightScale));
                    using var tighter = finalBitmap.Resize(
                        new SKImageInfo(tw, th, SKColorType.Rgba8888, SKAlphaType.Unpremul),
                        new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.Linear));
                    if (tighter != null)
                    {
                        using var tightImage = SKImage.FromBitmap(tighter);
                        using var encoded = tightImage.Encode(format, 72);
                        if (encoded != null && encoded.Size < bestBytes.Length)
                        {
                            bestBytes = encoded.ToArray();
                            return new OptimizedImageResult(bestBytes, outExt, tw, th, rawBytes.Length, bestBytes.Length);
                        }
                    }
                }
            }

            if (bestBytes.Length == 0)
                return null;

            // Keep original bytes if already compact, within maxDimension, and properly oriented
            if (!needsResize && origin == SKEncodedOrigin.TopLeft && bestBytes.Length >= rawBytes.Length)
            {
                return new OptimizedImageResult(
                    rawBytes,
                    originalExt.ToLowerInvariant(),
                    target.Width,
                    target.Height,
                    rawBytes.Length,
                    rawBytes.Length);
            }

            return new OptimizedImageResult(
                bestBytes,
                outExt,
                finalBitmap.Width,
                finalBitmap.Height,
                rawBytes.Length,
                bestBytes.Length);
        }
        finally
        {
            resized?.Dispose();
        }
    }

    private static bool HasVisibleTransparency(SKBitmap bitmap)
    {
        var stepX = Math.Max(1, bitmap.Width / 64);
        var stepY = Math.Max(1, bitmap.Height / 64);
        for (var y = 0; y < bitmap.Height; y += stepY)
        {
            for (var x = 0; x < bitmap.Width; x += stepX)
            {
                if (bitmap.GetPixel(x, y).Alpha < 250)
                    return true;
            }
        }
        return false;
    }

    private static SKBitmap? ApplyExifOrientation(SKBitmap src, SKEncodedOrigin origin)
    {
        if (origin == SKEncodedOrigin.TopLeft || origin == SKEncodedOrigin.Default)
            return null;

        var swap = origin is SKEncodedOrigin.LeftTop
            or SKEncodedOrigin.RightTop
            or SKEncodedOrigin.RightBottom
            or SKEncodedOrigin.LeftBottom;

        var w = swap ? src.Height : src.Width;
        var h = swap ? src.Width : src.Height;
        var rotated = new SKBitmap(w, h, src.ColorType, src.AlphaType);

        using var canvas = new SKCanvas(rotated);
        switch (origin)
        {
            case SKEncodedOrigin.TopRight:
                canvas.Translate(w, 0);
                canvas.Scale(-1, 1);
                break;
            case SKEncodedOrigin.BottomRight:
                canvas.Translate(w, h);
                canvas.RotateDegrees(180);
                break;
            case SKEncodedOrigin.BottomLeft:
                canvas.Translate(0, h);
                canvas.Scale(1, -1);
                break;
            case SKEncodedOrigin.LeftTop:
                canvas.RotateDegrees(90);
                canvas.Scale(1, -1);
                break;
            case SKEncodedOrigin.RightTop:
                canvas.Translate(w, 0);
                canvas.RotateDegrees(90);
                break;
            case SKEncodedOrigin.RightBottom:
                canvas.Translate(w, h);
                canvas.RotateDegrees(90);
                canvas.Scale(-1, 1);
                break;
            case SKEncodedOrigin.LeftBottom:
                canvas.Translate(0, h);
                canvas.RotateDegrees(270);
                break;
        }

        using var srcImage = SKImage.FromBitmap(src);
        canvas.DrawImage(srcImage, 0, 0, new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.Linear));
        canvas.Flush();
        return rotated;
    }
}
