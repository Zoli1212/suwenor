import { colorOptions, type ColorOption, type VanModel } from "@/data/configuratorData";
import { getColorImage } from "@/data/colorImages";
import { Check } from "lucide-react";
import { formatHuf } from "@/lib/formatCurrency";
import { cn } from "@/lib/utils";

type Props = {
  model: VanModel;
  selected: ColorOption | null;
  onSelect: (c: ColorOption) => void;
};

export default function StepColor({ model, selected, onSelect }: Props) {
  const displayImage = (selected && getColorImage(model.id, selected.id)) || model.image;

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-foreground tracking-tight uppercase">Szín választás</h2>
        <p className="text-sm text-muted-foreground mt-1">Válassza ki kedvenc külső színét</p>
      </div>

      <div className="flex items-center justify-center">
        <div className="rounded-2xl p-8 inline-block bg-muted/30">
          <img src={displayImage} alt={model.name} className="h-48 object-contain transition-all duration-500" />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
        {colorOptions.map((color) => {
          const isSelected = selected?.id === color.id;
          return (
            <button
              key={color.id}
              onClick={() => onSelect(color)}
              className={cn(
                "flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all hover:shadow-md",
                isSelected ? "border-primary bg-primary/5 shadow-md" : "border-border hover:border-muted-foreground/40"
              )}
            >
              <div className="relative">
                <div
                  className="w-14 h-14 rounded-full border-2 border-border shadow-inner"
                  style={{ backgroundColor: color.hex }}
                />
                {isSelected && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-6 h-6 rounded-full bg-background/80 flex items-center justify-center">
                      <Check size={14} className="text-primary" />
                    </div>
                  </div>
                )}
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">{color.name}</p>
                <p className="text-xs text-muted-foreground">
                  {color.price === 0 ? "Alapszín" : `+ ${formatHuf(color.price)}`}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
