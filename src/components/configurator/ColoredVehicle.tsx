import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  src: string;
  alt: string;
  colorHex?: string;
  className?: string;
  imgClassName?: string;
};

function hexToRgb(hex: string) {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!match) return null;
  return {
    r: parseInt(match[1], 16),
    g: parseInt(match[2], 16),
    b: parseInt(match[3], 16),
  };
}

export default function ColoredVehicle({ src, alt, colorHex, className, imgClassName }: Props) {
  const [processedSrc, setProcessedSrc] = useState(src);

  useEffect(() => {
    const isWhite = !colorHex || colorHex === "#F5F5F5";
    if (isWhite) {
      setProcessedSrc(src);
      return;
    }

    const target = hexToRgb(colorHex);
    if (!target) {
      setProcessedSrc(src);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;

    img.onload = () => {
      if (cancelled) return;

      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) {
        setProcessedSrc(src);
        return;
      }

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const w = canvas.width;
      const h = canvas.height;
      const size = w * h;

      // 1) Background mask: flood-fill from edges on near-white pixels
      const bg = new Uint8Array(size);
      const queue = new Int32Array(size);
      let qStart = 0;
      let qEnd = 0;

      const idx = (x: number, y: number) => y * w + x;

      const isNearWhite = (p: number) => {
        const i = p * 4;
        const a = data[i + 3];
        if (a < 8) return true;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        return r > 228 && g > 228 && b > 228 && max - min < 26;
      };

      const pushIfBg = (x: number, y: number) => {
        if (x < 0 || y < 0 || x >= w || y >= h) return;
        const p = idx(x, y);
        if (bg[p]) return;
        if (!isNearWhite(p)) return;
        bg[p] = 1;
        queue[qEnd++] = p;
      };

      // seed from all borders
      for (let x = 0; x < w; x++) {
        pushIfBg(x, 0);
        pushIfBg(x, h - 1);
      }
      for (let y = 0; y < h; y++) {
        pushIfBg(0, y);
        pushIfBg(w - 1, y);
      }

      while (qStart < qEnd) {
        const p = queue[qStart++];
        const x = p % w;
        const y = (p - x) / w;
        pushIfBg(x + 1, y);
        pushIfBg(x - 1, y);
        pushIfBg(x, y + 1);
        pushIfBg(x, y - 1);
      }

      // 2) Colorize only non-background (vehicle) pixels
      for (let p = 0; p < size; p++) {
        if (bg[p]) continue;
        const i = p * 4;
        const a = data[i + 3];
        if (a < 8) continue;

        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const tintedR = target.r * luma;
        const tintedG = target.g * luma;
        const tintedB = target.b * luma;

        // Keep realistic shadows/details from source
        const blend = 0.72;
        data[i] = Math.max(0, Math.min(255, Math.round(r * (1 - blend) + tintedR * blend)));
        data[i + 1] = Math.max(0, Math.min(255, Math.round(g * (1 - blend) + tintedG * blend)));
        data[i + 2] = Math.max(0, Math.min(255, Math.round(b * (1 - blend) + tintedB * blend)));
      }

      ctx.putImageData(imageData, 0, 0);
      const out = canvas.toDataURL("image/png");
      if (!cancelled) setProcessedSrc(out);
    };

    img.onerror = () => {
      if (!cancelled) setProcessedSrc(src);
    };

    return () => {
      cancelled = true;
    };
  }, [src, colorHex]);

  return (
    <div className={cn("relative overflow-hidden bg-muted/30 rounded-xl", className)}>
      <img src={processedSrc} alt={alt} className={cn("w-full h-full object-contain transition-all duration-500", imgClassName)} />
    </div>
  );
}
