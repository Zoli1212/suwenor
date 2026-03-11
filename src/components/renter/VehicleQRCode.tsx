import { QRCodeSVG } from "qrcode.react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import type { RentalVehicle } from "@/data/rentalMockData";

interface Props {
  vehicle: RentalVehicle;
  baseUrl?: string;
}

export default function VehicleQRCode({ vehicle, baseUrl }: Props) {
  const url = `${baseUrl || "https://synergysync-hub.lovable.app"}/berlo/${vehicle.id}`;

  const handleDownload = () => {
    const svg = document.getElementById(`qr-${vehicle.id}`)?.querySelector("svg");
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      ctx?.drawImage(img, 0, 0, 512, 512);
      const a = document.createElement("a");
      a.download = `qr-${vehicle.plate}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
    };
    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <Card>
      <CardContent className="p-4 flex flex-col items-center gap-3">
        <div id={`qr-${vehicle.id}`}>
          <QRCodeSVG value={url} size={160} level="H" includeMargin />
        </div>
        <div className="text-center">
          <p className="font-semibold text-sm">{vehicle.name}</p>
          <p className="text-xs text-muted-foreground">{vehicle.plate}</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleDownload} className="gap-1.5">
          <Download size={14} /> QR letöltése
        </Button>
      </CardContent>
    </Card>
  );
}
