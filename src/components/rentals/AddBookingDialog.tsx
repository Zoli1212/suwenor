import { useState } from "react";
import { format, isWeekend } from "date-fns";
import { hu } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { RentalBooking, rentalVehicles } from "@/data/rentalMockData";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (booking: RentalBooking) => void;
}

export default function AddBookingDialog({ open, onOpenChange, onAdd }: Props) {
  const [vehicleId, setVehicleId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [availability, setAvailability] = useState<string>("green");
  const [notes, setNotes] = useState("");

  const handleSubmit = () => {
    if (!vehicleId || !customerName || !startDate || !endDate) return;
    const vehicle = rentalVehicles.find((v) => v.id === vehicleId);
    if (!vehicle) return;

    onAdd({
      id: `b-${Date.now()}`,
      vehicleName: vehicle.name,
      vehiclePlate: vehicle.plate,
      vehicleCategory: vehicle.category,
      customerName,
      startDate: format(startDate, "yyyy-MM-dd"),
      endDate: format(endDate, "yyyy-MM-dd"),
      availability: availability as RentalBooking["availability"],
      status: "pending",
      notes: notes || undefined,
    });

    setVehicleId("");
    setCustomerName("");
    setStartDate(undefined);
    setEndDate(undefined);
    setAvailability("green");
    setNotes("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Új foglalás</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Jármű</Label>
            <Select value={vehicleId} onValueChange={setVehicleId}>
              <SelectTrigger><SelectValue placeholder="Válassz járművet..." /></SelectTrigger>
              <SelectContent>
                {rentalVehicles.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.name} ({v.plate})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Ügyfél neve</Label>
            <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="pl. Kovács Péter" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Kezdés</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !startDate && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {startDate ? format(startDate, "MM.dd.", { locale: hu }) : "Dátum"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={startDate} onSelect={setStartDate} initialFocus className="p-3 pointer-events-auto" disabled={(date) => isWeekend(date)} />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-1.5">
              <Label>Befejezés</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !endDate && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {endDate ? format(endDate, "MM.dd.", { locale: hu }) : "Dátum"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={endDate} onSelect={setEndDate} initialFocus className="p-3 pointer-events-auto" disabled={(date) => isWeekend(date)} />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Elérhetőség</Label>
            <Select value={availability} onValueChange={setAvailability}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="green">🟢 Van csere + szabad jármű</SelectItem>
                <SelectItem value="orange">🟠 OK, de nincs csere / feltételhez kötött</SelectItem>
                <SelectItem value="grey">⚪ Előleg befizetése szükséges</SelectItem>
                <SelectItem value="red">🔴 Nem elérhető</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Megjegyzés (opcionális)</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="pl. 4 fő, háziállat..." rows={2} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Mégse</Button>
          <Button onClick={handleSubmit} disabled={!vehicleId || !customerName || !startDate || !endDate}>
            Foglalás mentése
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
