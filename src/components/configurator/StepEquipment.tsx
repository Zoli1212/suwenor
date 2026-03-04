import { equipmentCategories } from "@/data/configuratorData";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { formatHuf } from "@/lib/formatCurrency";
import { cn } from "@/lib/utils";

type Props = {
  selected: string[];
  onToggle: (id: string) => void;
};

export default function StepEquipment({ selected, onToggle }: Props) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-foreground tracking-tight uppercase">Felszereltség</h2>
        <p className="text-sm text-muted-foreground mt-1">Válassza ki a kívánt extra felszereléseket</p>
      </div>

      <div className="space-y-6 max-w-4xl mx-auto">
        {equipmentCategories.map((cat) => (
          <Card key={cat.id} className="overflow-hidden">
            <div className="bg-muted/50 px-5 py-3 border-b border-border">
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wide">{cat.name}</h3>
            </div>
            <div className="divide-y divide-border">
              {cat.items.map((item) => {
                const checked = item.included || selected.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={cn(
                      "flex items-center gap-4 px-5 py-4 cursor-pointer transition-colors",
                      checked ? "bg-primary/5" : "hover:bg-muted/30",
                      item.included && "opacity-70 cursor-default"
                    )}
                  >
                    <Checkbox
                      checked={checked}
                      disabled={item.included}
                      onCheckedChange={() => !item.included && onToggle(item.id)}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-foreground">{item.name}</span>
                        {item.included && <Badge variant="secondary" className="text-[10px]">Alapfelszerelés</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
                    </div>
                    <span className="text-sm font-semibold text-foreground whitespace-nowrap">
                      {item.included ? "—" : item.price === 0 ? "Ingyenes" : `+ ${formatHuf(item.price)}`}
                    </span>
                  </label>
                );
              })}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
