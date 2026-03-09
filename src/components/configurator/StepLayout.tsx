import { layoutOptions, type LayoutOption, type VanModel } from "@/data/configuratorData";
import { layoutImages } from "@/data/layoutImages";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bed } from "lucide-react";
import { formatHuf } from "@/lib/formatCurrency";
import { cn } from "@/lib/utils";

type Props = {
  model: VanModel;
  selected: LayoutOption | null;
  onSelect: (l: LayoutOption) => void;
};

export default function StepLayout({ model, selected, onSelect }: Props) {
  const layouts = layoutOptions[model.id] ?? [];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-foreground tracking-tight uppercase">Alaprajz választás</h2>
        <p className="text-sm text-muted-foreground mt-1">{model.name} — Válassza ki a belső elrendezést</p>
      </div>

      <div className="flex items-center justify-center mb-4">
        <div className="bg-muted/50 rounded-xl p-6 inline-block">
          <img src={model.image} alt={model.name} className="h-40 object-contain" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
         {layouts.map((layout) => {
           const isSelected = selected?.id === layout.id;
           const layoutImage = layoutImages[layout.id];
           return (
             <Card
               key={layout.id}
               className={cn(
                 "p-8 cursor-pointer transition-all hover:shadow-lg",
                 isSelected ? "ring-2 ring-primary bg-primary/5" : "hover:ring-1 hover:ring-border"
               )}
               onClick={() => onSelect(layout)}
             >
              <div className="text-center space-y-4">
                {layoutImage && (
                  <div className="mb-4">
                    <img src={layoutImage} alt={layout.name} className="h-48 object-contain mx-auto" />
                  </div>
                )}
                <h3 className="text-xl font-bold text-foreground">{layout.name}</h3>
                <p className="text-sm text-muted-foreground">{layout.description}</p>
                <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                  <Bed size={14} /> {layout.sleeps} fő
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {layout.price === 0 ? "Alapár tartalmazza" : `+ ${formatHuf(layout.price)}`}
                </p>
                <Button
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  className="w-full"
                  onClick={(e) => { e.stopPropagation(); onSelect(layout); }}
                >
                  {isSelected ? "✓ Kiválasztva" : "Kiválasztás"}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
