import { Card, CardContent } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";

export default function Reports() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Riportok</h1>
        <p className="text-sm text-muted-foreground mt-1">Vezetői dashboard és KPI-ok</p>
      </div>
      <Card>
        <CardContent className="py-16 flex flex-col items-center justify-center text-center">
          <BarChart3 size={48} className="text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-semibold text-foreground">Hamarosan elérhető</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-md">
            Árbevétel bontás, marzsok, cashflow, flottakihasználtság, műhely kapacitás és teljesítménymutatók – exportálható Excel/PDF formátumban.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
