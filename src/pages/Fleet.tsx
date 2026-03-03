import { Card, CardContent } from "@/components/ui/card";
import { Truck } from "lucide-react";

export default function Fleet() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Flotta</h1>
        <p className="text-sm text-muted-foreground mt-1">Járműpark kezelése és nyilvántartása</p>
      </div>
      <Card>
        <CardContent className="py-16 flex flex-col items-center justify-center text-center">
          <Truck size={48} className="text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-semibold text-foreground">Hamarosan elérhető</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-md">
            Járműpark nyilvántartás, okmányérvényesség figyelés, karbantartási ütemezés és flottakihasználtsági riportok.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
