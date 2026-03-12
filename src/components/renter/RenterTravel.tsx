import { MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import RenterChat from "./RenterChat";

import destBalaton from "@/assets/renter/dest-balaton.jpg";
import destCroatia from "@/assets/renter/dest-croatia.jpg";
import destAustria from "@/assets/renter/dest-austria.jpg";
import destSlovenia from "@/assets/renter/dest-slovenia.jpg";

interface Props {
  vehicleInfo: string;
}

const QUICK_DESTINATIONS = [
  { name: "Balaton", desc: "Kempingek, strandok, borvidék", image: destBalaton },
  { name: "Horvát tengerpart", desc: "Isztriai & dalmát kempingek", image: destCroatia },
  { name: "Ausztria / Alpok", desc: "Hegyi túrák, tavak, családi programok", image: destAustria },
  { name: "Szlovénia", desc: "Bled, Bohinj, barlangok", image: destSlovenia },
];

export default function RenterTravel({ vehicleInfo }: Props) {
  return (
    <div className="flex flex-col flex-1 mt-3" style={{ minHeight: 0 }}>
      <div className="space-y-2 mb-3">
        <p className="text-sm text-muted-foreground">Népszerű úti célok lakóautósoknak 🗺️</p>
        <div className="grid grid-cols-2 gap-2">
          {QUICK_DESTINATIONS.map((d) => (
            <Card key={d.name} className="cursor-pointer hover:shadow-md transition-shadow active:scale-[0.98] overflow-hidden">
              <CardContent className="p-0">
                <div className="relative h-24">
                  <img src={d.image} alt={d.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-2 text-white">
                    <p className="font-semibold text-sm leading-tight">{d.name}</p>
                    <p className="text-[11px] text-white/80">{d.desc}</p>
                  </div>
                </div>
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
