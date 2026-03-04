import { ConfigState, calculateTotal, equipmentCategories } from "@/data/configuratorData";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { formatHuf } from "@/lib/formatCurrency";

type Props = {
  config: ConfigState;
  onChange: (c: Partial<ConfigState>) => void;
};

export default function StepSummary({ config, onChange }: Props) {
  const allItems = equipmentCategories.flatMap((c) => c.items);
  const selectedEquip = allItems.filter((i) => config.equipment.includes(i.id));
  const total = calculateTotal(config);

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-foreground tracking-tight uppercase">Összegzés</h2>
        <p className="text-sm text-muted-foreground mt-1">Ellenőrizze konfigurációját és adja meg az ügyfél adatait</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Configuration summary */}
        <Card>
          <CardContent className="p-5 space-y-4">
            <h3 className="text-sm font-bold uppercase text-muted-foreground tracking-wide">Konfiguráció</h3>

            {config.model && (
              <div className="flex items-center gap-4">
                <img src={config.model.image} alt="" className="w-20 h-14 object-contain bg-muted/50 rounded" />
                <div>
                  <p className="text-sm font-semibold text-foreground">{config.model.name}</p>
                  <p className="text-xs text-muted-foreground">{formatHuf(config.model.basePrice)}</p>
                </div>
              </div>
            )}

            <Separator />

            {config.layout && (
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-foreground">{config.layout.icon} {config.layout.name}</p>
                  <p className="text-xs text-muted-foreground">{config.layout.description}</p>
                </div>
                <span className="text-sm text-foreground font-medium">
                  {config.layout.price === 0 ? "—" : `+ ${formatHuf(config.layout.price)}`}
                </span>
              </div>
            )}

            <Separator />

            {config.color && (
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full border border-border" style={{ backgroundColor: config.color.hex }} />
                <span className="text-sm text-foreground">{config.color.name}</span>
                <span className="ml-auto text-sm text-foreground font-medium">
                  {config.color.price === 0 ? "—" : `+ ${formatHuf(config.color.price)}`}
                </span>
              </div>
            )}

            {selectedEquip.length > 0 && (
              <>
                <Separator />
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase text-muted-foreground">Extra felszerelések</p>
                  {selectedEquip.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-foreground">{item.name}</span>
                      <span className="text-foreground font-medium">+ {formatHuf(item.price)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            <Separator />

            <div className="flex justify-between items-center pt-2">
              <span className="text-base font-bold text-foreground">Végösszeg</span>
              <span className="text-xl font-bold text-primary">{formatHuf(total)}</span>
            </div>
          </CardContent>
        </Card>

        {/* Customer info */}
        <Card>
          <CardContent className="p-5 space-y-4">
            <h3 className="text-sm font-bold uppercase text-muted-foreground tracking-wide">Ügyfél adatok</h3>
            <div className="space-y-1.5">
              <Label>Ügyfél neve *</Label>
              <Input value={config.customerName} onChange={(e) => onChange({ customerName: e.target.value })} placeholder="Pl. Kovács János" />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" value={config.customerEmail} onChange={(e) => onChange({ customerEmail: e.target.value })} placeholder="email@pelda.hu" />
            </div>
            <div className="space-y-1.5">
              <Label>Telefon</Label>
              <Input value={config.customerPhone} onChange={(e) => onChange({ customerPhone: e.target.value })} placeholder="+36 20 123 4567" />
            </div>
            <div className="space-y-1.5">
              <Label>Megjegyzés</Label>
              <Textarea rows={3} value={config.notes} onChange={(e) => onChange({ notes: e.target.value })} placeholder="Különleges kérések, határidő..." />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
