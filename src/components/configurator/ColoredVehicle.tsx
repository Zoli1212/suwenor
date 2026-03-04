import { cn } from "@/lib/utils";

type Props = {
  src: string;
  alt: string;
  colorHex?: string;
  className?: string;
  imgClassName?: string;
};

/**
 * Vehicle image with dynamic color tinting.
 * Technique: colored background + grayscale image with mix-blend-mode: multiply.
 * White areas of the image take on the selected color, dark areas stay dark.
 */
export default function ColoredVehicle({ src, alt, colorHex, className, imgClassName }: Props) {
  const hasColor = colorHex && colorHex !== "#F5F5F5"; // skip for white

  return (
    <div
      className={cn("relative overflow-hidden transition-colors duration-700", className)}
      style={hasColor ? { backgroundColor: colorHex } : {}}
    >
      <img
        src={src}
        alt={alt}
        className={cn(
          "w-full h-full object-contain transition-all duration-500",
          imgClassName
        )}
        style={hasColor ? { filter: "grayscale(100%) brightness(1.15) contrast(1.1)", mixBlendMode: "multiply" } : {}}
      />
    </div>
  );
}
