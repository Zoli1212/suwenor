import { cn } from "@/lib/utils";

type Props = {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
};

export default function ColoredVehicle({ src, alt, className, imgClassName }: Props) {
  return (
    <div className={cn("relative overflow-hidden bg-muted/30 rounded-xl", className)}>
      <img src={src} alt={alt} className={cn("w-full h-full object-contain transition-all duration-500", imgClassName)} />
    </div>
  );
}
