import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { rentalVehicles } from "@/data/rentalMockData";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Play, MessageCircle, MapPin } from "lucide-react";
import RenterTutorials from "@/components/renter/RenterTutorials";
import RenterChat from "@/components/renter/RenterChat";
import RenterTravel from "@/components/renter/RenterTravel";

export default function RenterApp() {
  const { vehicleId } = useParams();
  const vehicle = rentalVehicles.find((v) => v.id === vehicleId);
  const [tab, setTab] = useState("tutorials");

  if (!vehicle) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center space-y-2">
          <h1 className="text-xl font-bold">Jármű nem található</h1>
          <p className="text-muted-foreground text-sm">Kérjük, olvassa be újra a QR kódot.</p>
        </div>
      </div>
    );
  }

  const vehicleInfo = `Jármű: ${vehicle.name}
Rendszám: ${vehicle.plate}
Kategória: ${vehicle.category}
Évjárat: ${vehicle.year || "N/A"}
Felszereltség: ${vehicle.equipmentLevel || "N/A"}
Hossz: ${vehicle.lengthM || "?"}m, Szélesség: ${vehicle.widthM || "?"}m
Tömeg: ${vehicle.weightKg || "?"}kg
Fűtés: ${vehicle.heating ? "Van" : "Nincs"}
Gázrendszer: ${vehicle.gasSystem ? "Van" : "Nincs"}
Melegvíz: ${vehicle.hotWater ? "Van" : "Nincs"}
Tisztavíz tartály: ${vehicle.freshWater ? "Van" : "Nincs"}
Szürkevíz tartály: ${vehicle.wasteWater ? "Van" : "Nincs"}
Garázs: ${vehicle.garage ? "Van" : "Nincs"}
Ágyak: ${vehicle.beds || "?"}
Ülőhelyek: ${vehicle.seats || "?"}`;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="bg-primary text-primary-foreground p-4 pb-2">
        <div className="flex items-center gap-3">
          <img src={vehicle.image} alt={vehicle.name} className="w-10 h-10 object-contain bg-white/20 rounded-lg p-1" />
          <div>
            <h1 className="font-bold text-lg leading-tight">{vehicle.name}</h1>
            <p className="text-primary-foreground/70 text-xs">{vehicle.plate} · {vehicle.category}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={setTab} className="flex-1 flex flex-col">
        <TabsList className="grid grid-cols-3 mx-4 mt-2 sticky top-0 z-10">
          <TabsTrigger value="tutorials" className="gap-1.5 text-xs">
            <Play size={14} /> Kezelés
          </TabsTrigger>
          <TabsTrigger value="chat" className="gap-1.5 text-xs">
            <MessageCircle size={14} /> Chat
          </TabsTrigger>
          <TabsTrigger value="travel" className="gap-1.5 text-xs">
            <MapPin size={14} /> Programok
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tutorials" className="flex-1 px-4 pb-4">
          <RenterTutorials vehicle={vehicle} />
        </TabsContent>

        <TabsContent value="chat" className="flex-1 flex flex-col px-4 pb-4">
          <RenterChat vehicleInfo={vehicleInfo} mode="tutorial" />
        </TabsContent>

        <TabsContent value="travel" className="flex-1 flex flex-col px-4 pb-4">
          <RenterTravel vehicleInfo={vehicleInfo} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
