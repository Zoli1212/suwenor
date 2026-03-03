import { Card, CardContent } from "@/components/ui/card";
import { Package } from "lucide-react";

export default function Inventory() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Raktár</h1>
        <p className="text-sm text-muted-foreground mt-1">Alkatrész készletgazdálkodás és beszerzés</p>
      </div>
      <Card>
        <CardContent className="py-16 flex flex-col items-center justify-center text-center">
          <Package size={48} className="text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-semibold text-foreground">Hamarosan elérhető</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-md">
            Készletnyilvántartás FIFO elvvel, munkalappal összekapcsolt alkatrész-foglalás, beszerzési listák és készletelőrejelzés.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
