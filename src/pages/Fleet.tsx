import { Card, CardContent } from "@/components/ui/card";
import { Truck, QrCode } from "lucide-react";
import { rentalVehicles } from "@/data/rentalMockData";
import VehicleQRCode from "@/components/renter/VehicleQRCode";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function Fleet() {
  const [showQR, setShowQR] = useState(false);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Flotta</h1>
          <p className="text-sm text-muted-foreground mt-1">Járműpark kezelése és nyilvántartása</p>
        </div>
        <Button variant={showQR ? "default" : "outline"} onClick={() => setShowQR(!showQR)} className="gap-2">
          <QrCode size={16} />
          {showQR ? "Lista nézet" : "QR kódok"}
        </Button>
      </div>

      {showQR ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {rentalVehicles.map((v) => (
            <VehicleQRCode key={v.id} vehicle={v} />
          ))}
        </div>
      ) : (
        <div className="grid gap-3">
          {rentalVehicles.map((v) => (
            <Card key={v.id}>
              <CardContent className="p-4 flex items-center gap-4">
                <img src={v.image} alt={v.name} className="w-10 h-10 object-contain" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{v.name}</p>
                  <p className="text-xs text-muted-foreground">{v.plate} · {v.category} · {v.year}</p>
                </div>
                {v.hasIssue && (
                  <span className="text-xs text-destructive font-medium">{v.issueNote}</span>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
