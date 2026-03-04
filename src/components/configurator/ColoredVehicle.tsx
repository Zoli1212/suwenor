import { cn } from "@/lib/utils";
import { useMemo } from "react";

type Props = {
  src: string;
  alt: string;
  colorHex?: string;
  className?: string;
  imgClassName?: string;
};

/**
 * Convert hex to HSL, then compute CSS filter values to tint image.
 * Uses sepia + hue-rotate + saturate to colorize only the image pixels,
 * leaving the container background unchanged.
 */
function hexToHSL(hex: string): { h: number; s: number; l: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return null;
  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function getColorFilter(hex: string): string {
  const hsl = hexToHSL(hex);
  if (!hsl) return "none";
  // sepia gives a baseline warm tint (~30° hue), then rotate to target
  const hueRotate = hsl.h - 30; // sepia baseline is ~30°
  const saturate = Math.max(hsl.s / 50, 0.5); // boost saturation
  const brightness = 0.6 + (hsl.l / 100) * 0.8; // map lightness to brightness
  return `sepia(100%) hue-rotate(${hueRotate}deg) saturate(${saturate * 200}%) brightness(${brightness})`;
}

export default function ColoredVehicle({ src, alt, colorHex, className, imgClassName }: Props) {
  const isWhite = !colorHex || colorHex === "#F5F5F5";

  const filterStyle = useMemo(() => {
    if (isWhite) return {};
    return { filter: getColorFilter(colorHex!) };
  }, [colorHex, isWhite]);

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-muted/30 rounded-xl",
        className
      )}
    >
      <img
        src={src}
        alt={alt}
        className={cn(
          "w-full h-full object-contain transition-all duration-500",
          imgClassName
        )}
        style={filterStyle}
      />
    </div>
  );
}
