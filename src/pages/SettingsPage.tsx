import { Card, CardContent } from "@/components/ui/card";
import { Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Beállítások</h1>
        <p className="text-sm text-muted-foreground mt-1">Rendszer konfiguráció és jogosultságok</p>
      </div>
      <Card>
        <CardContent className="py-16 flex flex-col items-center justify-center text-center">
          <Settings size={48} className="text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-semibold text-foreground">Hamarosan elérhető</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-md">
            Felhasználói szerepkörök, jogosultságkezelés, sablon szerkesztés, integrációk (Számláz.hu, gyári rendszerek) és rendszerbeállítások.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
