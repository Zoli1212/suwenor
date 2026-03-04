import { vanModels, type VanModel } from "@/data/configuratorData";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Bed, Ruler } from "lucide-react";
import { formatHuf } from "@/lib/formatCurrency";
import { cn } from "@/lib/utils";

type Props = {
  selected: VanModel | null;
  onSelect: (m: VanModel) => void;
};

export default function StepModel({ selected, onSelect }: Props) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-foreground tracking-tight uppercase">Modellválasztás 2026</h2>
        <p className="text-sm text-muted-foreground mt-1">Válassza ki az Önnek legmegfelelőbb lakóautó modellt</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {vanModels.map((model) => {
          const isSelected = selected?.id === model.id;
          return (
            <Card
              key={model.id}
              className={cn(
                "overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-xl hover:-translate-y-1 group",
                isSelected ? "ring-2 ring-primary shadow-xl" : "hover:ring-1 hover:ring-border"
              )}
              onClick={() => onSelect(model)}
            >
              <div className="bg-muted/50 p-4 flex items-center justify-center h-48 overflow-hidden">
                <img
                  src={model.image}
                  alt={model.name}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-5 space-y-3">
                <div className="border-t-2 border-primary w-12" />
                <h3 className="text-lg font-bold text-foreground tracking-tight">{model.name}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{model.description}</p>
                <p className="text-base font-semibold text-foreground">
                  <span className="text-xs text-muted-foreground font-normal">tól </span>
                  {formatHuf(model.basePrice)}
                </p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
                  <span className="flex items-center gap-1"><Bed size={14} /> {model.sleeps}</span>
                  <span className="flex items-center gap-1"><Users size={14} /> {model.seats}</span>
                  <span className="flex items-center gap-1"><Ruler size={14} /> {model.length}</span>
                </div>
                <Button
                  variant={isSelected ? "default" : "outline"}
                  className="w-full mt-2"
                  onClick={(e) => { e.stopPropagation(); onSelect(model); }}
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
