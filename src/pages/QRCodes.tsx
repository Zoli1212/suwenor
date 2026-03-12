import { rentalVehicles } from "@/data/rentalMockData";
import VehicleQRCode from "@/components/renter/VehicleQRCode";
import { QrCode } from "lucide-react";

export default function QRCodes() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">QR kódok / Útmutató linkek</h1>
        <p className="text-sm text-muted-foreground mt-1">Bérlői útmutató QR kódok járművenként</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {rentalVehicles.map((v) => (
          <VehicleQRCode key={v.id} vehicle={v} />
        ))}
      </div>
    </div>
  );
}
