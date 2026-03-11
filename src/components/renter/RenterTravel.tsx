import { MapPin, Tent, UtensilsCrossed, Mountain, Baby } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import RenterChat from "./RenterChat";

interface Props {
  vehicleInfo: string;
}

const QUICK_DESTINATIONS = [
  { name: "Balaton", icon: "🏖️", desc: "Kempingek, strandok, borvidék" },
  { name: "Horvát tengerpart", icon: "🇭🇷", desc: "Isztriai & dalmát kempingek" },
  { name: "Ausztria / Alpok", icon: "🏔️", desc: "Hegyi túrák, tavak, családi programok" },
  { name: "Szlovénia", icon: "🇸🇮", desc: "Bled, Bohinj, barlangok" },
];

export default function RenterTravel({ vehicleInfo }: Props) {
  return (
    <div className="flex flex-col flex-1 mt-3" style={{ minHeight: 0 }}>
      <div className="space-y-2 mb-3">
        <p className="text-sm text-muted-foreground">Népszerű úti célok lakóautósoknak 🗺️</p>
        <div className="grid grid-cols-2 gap-2">
          {QUICK_DESTINATIONS.map((d) => (
            <Card key={d.name} className="cursor-pointer hover:shadow-md transition-shadow active:scale-[0.98]">
              <CardContent className="p-3 text-center">
                <span className="text-2xl">{d.icon}</span>
                <p className="font-medium text-sm mt-1">{d.name}</p>
                <p className="text-[11px] text-muted-foreground">{d.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="border-t pt-2 flex-1 flex flex-col">
        <p className="text-sm font-medium mb-1 flex items-center gap-1.5">
          <MapPin size={14} /> Kérdezd az AI utazási tanácsadót!
        </p>
        <RenterChat vehicleInfo={vehicleInfo} mode="travel" />
      </div>
    </div>
  );
}
