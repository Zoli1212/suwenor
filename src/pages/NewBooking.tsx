import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { format, isWeekend, differenceInDays, parseISO } from "date-fns";
import { hu } from "date-fns/locale";
import {
  CalendarIcon,
  ChevronLeft,
  Users,
  Check,
  Truck,
  CaravanIcon,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { RentalBooking, rentalVehicles, rentalBookings } from "@/data/rentalMockData";
import { rentalExtraCategories } from "@/data/rentalExtras";
import { toast } from "sonner";

export default function NewBooking() {
  const navigate = useNavigate();

  // Form state
  const [customerName, setCustomerName] = useState("");
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [passengers, setPassengers] = useState("");
  const [category, setCategory] = useState<"all" | "Lakóautó" | "Lakókocsi">("all");
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");

  const rentalDays = useMemo(() => {
    if (!startDate || !endDate) return 0;
    return Math.max(differenceInDays(endDate, startDate) + 1, 0);
  }, [startDate, endDate]);

  // Filter vehicles: show availability based on date overlap with existing bookings
  const availableVehicles = useMemo(() => {
    let vehicles = rentalVehicles;
    if (category !== "all") {
      vehicles = vehicles.filter((v) => v.category === category);
    }

    return vehicles.map((vehicle) => {
      // Check if vehicle has conflicting bookings in selected date range
      if (!startDate || !endDate) {
        return { ...vehicle, available: true, conflict: null as string | null };
      }

      const conflicts = rentalBookings.filter((b) => {
        if (b.vehiclePlate !== vehicle.plate) return false;
        if (b.status === "cancelled") return false;
        const bStart = parseISO(b.startDate);
        const bEnd = parseISO(b.endDate);
        return bStart <= endDate && bEnd >= startDate;
      });

      return {
        ...vehicle,
        available: conflicts.length === 0,
        conflict: conflicts.length > 0
          ? `Foglalt: ${conflicts.map((c) => `${c.customerName} (${format(parseISO(c.startDate), "MM.dd.")} – ${format(parseISO(c.endDate), "MM.dd.")})`).join(", ")}`
          : null,
      };
    });
  }, [category, startDate, endDate]);

  const availableCount = availableVehicles.filter((v) => v.available).length;
  const unavailableCount = availableVehicles.filter((v) => !v.available).length;

  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  const extrasDailyTotal = useMemo(() => {
    const allItems = rentalExtraCategories.flatMap((c) => c.items);
    return selectedExtras.reduce((sum, id) => {
      const item = allItems.find((i) => i.id === id);
      return sum + (item?.pricePerDay ?? 0);
    }, 0);
  }, [selectedExtras]);

  const handleSubmit = () => {
    if (!selectedVehicleId || !customerName || !startDate || !endDate) {
      toast.error("Kérlek töltsd ki az összes kötelező mezőt és válassz járművet!");
      return;
    }

    const vehicle = rentalVehicles.find((v) => v.id === selectedVehicleId);
    if (!vehicle) return;

    const allExtras = rentalExtraCategories.flatMap((c) => c.items);
    const extraNames = selectedExtras
      .map((id) => allExtras.find((i) => i.id === id)?.name)
      .filter(Boolean)
      .join(", ");

    const requirements = [
      passengers ? `${passengers} fő` : "",
      extraNames,
    ]
      .filter(Boolean)
      .join(", ");

    toast.success("Foglalás sikeresen rögzítve!");
    navigate("/berles");
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/berles")}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Új foglalás</h1>
          <p className="text-sm text-muted-foreground">Válassz járművet és add meg a foglalás részleteit</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* RIGHT: Vehicle list - rendered second but shown right on desktop */}
        <div className="lg:col-span-3 lg:order-2 space-y-4">
          {/* Category filter */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">Típus:</span>
            <div className="flex rounded-lg border border-border overflow-hidden text-sm">
              {(["all", "Lakóautó", "Lakókocsi"] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => { setCategory(cat); setSelectedVehicleId(""); }}
                  className={cn(
                    "px-3 py-1.5 transition-colors",
                    category === cat
                      ? "bg-primary text-primary-foreground"
                      : "bg-card text-muted-foreground hover:bg-secondary"
                  )}
                >
                  {cat === "all" ? "Összes" : cat}
                </button>
              ))}
            </div>
            {startDate && endDate && (
              <div className="flex gap-2 ml-auto text-xs">
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-200">
                  {availableCount} szabad
                </Badge>
                {unavailableCount > 0 && (
                  <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">
                    {unavailableCount} foglalt
                  </Badge>
                )}
              </div>
            )}
          </div>

          {/* Vehicle cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {availableVehicles.map((vehicle) => {
              const isSelected = selectedVehicleId === vehicle.id;
              const Icon = vehicle.category === "Lakóautó" ? Truck : CaravanIcon;

              return (
                <button
                  key={vehicle.id}
                  onClick={() => vehicle.available && setSelectedVehicleId(vehicle.id)}
                  disabled={!vehicle.available}
                  className={cn(
                    "relative rounded-xl border p-4 text-left transition-all",
                    "hover:shadow-md",
                    isSelected
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20 shadow-md"
                      : vehicle.available
                        ? "border-border bg-card hover:border-primary/40"
                        : "border-border bg-muted/50 opacity-60 cursor-not-allowed"
                  )}
                >
                  {isSelected && (
                    <div className="absolute top-2 right-2 h-6 w-6 rounded-full bg-primary flex items-center justify-center">
                      <Check className="h-3.5 w-3.5 text-primary-foreground" />
                    </div>
                  )}

                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "h-10 w-10 rounded-lg flex items-center justify-center shrink-0",
                      vehicle.available ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                    )}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-sm text-foreground truncate">{vehicle.name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{vehicle.plate}</div>
                      <Badge variant="secondary" className="mt-1.5 text-[10px]">{vehicle.category}</Badge>

                      {vehicle.conflict && (
                        <div className="flex items-start gap-1 mt-2 text-[10px] text-destructive">
                          <AlertCircle className="h-3 w-3 shrink-0 mt-0.5" />
                          <span>{vehicle.conflict}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* LEFT: Booking form - rendered second but shown left on desktop */}
        <div className="lg:col-span-2 lg:order-1">
          <div className="rounded-xl border border-border bg-card p-5 space-y-5 sticky top-4">
            <h2 className="text-lg font-bold text-foreground">Foglalás adatai</h2>

            {/* Customer */}
            <div className="space-y-1.5">
              <Label>Ügyfél neve *</Label>
              <Input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="pl. Kovács Péter"
              />
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Kezdés *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal text-xs", !startDate && "text-muted-foreground")}
                    >
                      <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
                      {startDate ? format(startDate, "yyyy.MM.dd.", { locale: hu }) : "Dátum"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      initialFocus
                      className="p-3 pointer-events-auto"
                      disabled={(date) => isWeekend(date)}
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-1.5">
                <Label>Befejezés *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal text-xs", !endDate && "text-muted-foreground")}
                    >
                      <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
                      {endDate ? format(endDate, "yyyy.MM.dd.", { locale: hu }) : "Dátum"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      initialFocus
                      className="p-3 pointer-events-auto"
                      disabled={(date) => isWeekend(date)}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {rentalDays > 0 && (
              <div className="text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
                📅 {rentalDays} nap bérlés
              </div>
            )}

            {/* Passengers */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" /> Utasok száma
              </Label>
              <Input
                type="number"
                min={1}
                max={8}
                value={passengers}
                onChange={(e) => setPassengers(e.target.value)}
                placeholder="pl. 4"
              />
            </div>

            <Separator />

            {/* Extras */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold">Extrák</Label>
              {rentalExtraCategories.map((cat) => (
                <div key={cat.id} className="space-y-2">
                  <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{cat.name}</div>
                  <div className="space-y-1.5">
                    {cat.items.map((item) => {
                      const checked = selectedExtras.includes(item.id);
                      return (
                        <label
                          key={item.id}
                          className={cn(
                            "flex items-center gap-3 rounded-lg border px-3 py-2 cursor-pointer transition-all text-sm",
                            checked
                              ? "border-primary/40 bg-primary/5"
                              : "border-border hover:border-primary/20"
                          )}
                        >
                          <Checkbox
                            checked={checked}
                            onCheckedChange={() => toggleExtra(item.id)}
                          />
                          <span className="text-base">{item.icon}</span>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium text-foreground">{item.name}</div>
                          </div>
                          <span className="text-[10px] font-semibold text-muted-foreground whitespace-nowrap">
                            {item.pricePerDay.toLocaleString("hu-HU")} Ft/nap
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {selectedExtras.length > 0 && rentalDays > 0 && (
              <div className="rounded-lg bg-accent/10 border border-accent/20 px-3 py-2 text-xs text-foreground">
                Extrák összesen: <span className="font-bold">{(extrasDailyTotal * rentalDays).toLocaleString("hu-HU")} Ft</span>
                <span className="text-muted-foreground ml-1">({extrasDailyTotal.toLocaleString("hu-HU")} Ft/nap × {rentalDays} nap)</span>
              </div>
            )}

            <Separator />

            {/* Notes */}
            <div className="space-y-1.5">
              <Label>Megjegyzés</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Egyéb kérések, megjegyzések..."
                rows={2}
              />
            </div>

            {/* Selected vehicle summary */}
            {selectedVehicleId && (
              <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
                <div className="text-xs text-muted-foreground">Kiválasztott jármű</div>
                <div className="font-semibold text-sm text-foreground mt-0.5">
                  {rentalVehicles.find((v) => v.id === selectedVehicleId)?.name}{" "}
                  <span className="text-muted-foreground font-normal">
                    ({rentalVehicles.find((v) => v.id === selectedVehicleId)?.plate})
                  </span>
                </div>
              </div>
            )}

            {/* Submit */}
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => navigate("/berles")}>
                Mégse
              </Button>
              <Button
                className="flex-1"
                onClick={handleSubmit}
                disabled={!selectedVehicleId || !customerName || !startDate || !endDate}
              >
                Foglalás mentése
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
