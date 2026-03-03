import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Truck } from "lucide-react";

export default function Rentals() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Foglalások</h1>
        <p className="text-sm text-muted-foreground mt-1">Bérlési naptár és foglaláskezelés</p>
      </div>
      <Card>
        <CardContent className="py-16 flex flex-col items-center justify-center text-center">
          <Calendar size={48} className="text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-semibold text-foreground">Hamarosan elérhető</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-md">
            A foglalási naptár és bérléskezelő modul fejlesztés alatt áll. Kategória alapú foglalás, naptárnézetek és automatikus szerződésgenerálás.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
