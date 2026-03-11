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
  BedDouble,
  Armchair,
  Calendar as CalendarIconLucide,
} from "lucide-react";
import { Button } from "@/components/ui/button";

// Vehicle images
import knausBoxlife from "@/assets/vehicles/knaus-boxlife.png";
import weinsbergXcursion from "@/assets/vehicles/weinsberg-xcursion.png";
import sunlivingS70 from "@/assets/vehicles/sunliving-s70.png";
import chaussonFirstline from "@/assets/vehicles/chausson-firstline.png";
import knausVanti from "@/assets/vehicles/knaus-vanti.png";
import knausLive from "@/assets/vehicles/knaus-live.png";
import adriaAltea from "@/assets/vehicles/adria-altea.png";
import knausSport from "@/assets/vehicles/knaus-sport.png";
import weinsbergPepper from "@/assets/vehicles/weinsberg-pepper.png";

const vehicleImageMap: Record<string, string> = {
  "knaus-boxlife": knausBoxlife,
  "weinsberg-xcursion": weinsbergXcursion,
  "sunliving-s70": sunlivingS70,
  "chausson-firstline": chaussonFirstline,
  "knaus-vanti": knausVanti,
  "knaus-live": knausLive,
  "adria-altea": adriaAltea,
  "knaus-sport": knausSport,
  "weinsberg-pepper": weinsbergPepper,
};
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { rentalVehicles, rentalBookings } from "@/data/rentalMockData";
import { rentalExtraCategories } from "@/data/rentalExtras";
import { toast } from "sonner";

export default function NewBooking() {
  const navigate = useNavigate();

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

  const availableVehicles = useMemo(() => {
    let vehicles = rentalVehicles;
    if (category !== "all") {
      vehicles = vehicles.filter((v) => v.category === category);
    }
    return vehicles.map((vehicle) => {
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
    toast.success("Foglalás sikeresen rögzítve!");
    navigate("/berles");
  };

  const selectedVehicle = rentalVehicles.find((v) => v.id === selectedVehicleId);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/berles")} className="rounded-full">
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Új foglalás</h1>
          <p className="text-sm text-muted-foreground">Válassz járművet és add meg a foglalás részleteit</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Booking form */}
        <div className="lg:col-span-7 lg:order-1">
          <div className="rounded-2xl border border-border bg-card shadow-lg overflow-hidden sticky top-4">
            {/* Form header with gradient */}
            <div className="bg-gradient-to-r from-primary to-primary/80 px-6 py-5">
              <h2 className="text-lg font-bold text-primary-foreground">Foglalás adatai</h2>
              <p className="text-xs text-primary-foreground/70 mt-0.5">Töltsd ki az alábbi mezőket</p>
            </div>

            <div className="p-6 space-y-5">
              {/* Customer */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold">Ügyfél neve <span className="text-destructive">*</span></Label>
                <Input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="pl. Kovács Péter"
                  className="h-11 rounded-lg text-sm"
                />
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">Kezdés <span className="text-destructive">*</span></Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn("w-full justify-start text-left font-normal h-11 rounded-lg", !startDate && "text-muted-foreground")}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                        {startDate ? format(startDate, "yyyy.MM.dd.", { locale: hu }) : "Válassz dátumot"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar mode="single" selected={startDate} onSelect={setStartDate} initialFocus className="p-3 pointer-events-auto" disabled={(date) => isWeekend(date)} />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">Befejezés <span className="text-destructive">*</span></Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn("w-full justify-start text-left font-normal h-11 rounded-lg", !endDate && "text-muted-foreground")}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                        {endDate ? format(endDate, "yyyy.MM.dd.", { locale: hu }) : "Válassz dátumot"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar mode="single" selected={endDate} onSelect={setEndDate} initialFocus className="p-3 pointer-events-auto" disabled={(date) => isWeekend(date)} />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              {rentalDays > 0 && (
                <div className="flex items-center gap-2 rounded-xl bg-info/10 border border-info/20 px-4 py-3 text-sm text-info">
                  <CalendarIconLucide className="h-4 w-4" />
                  <span className="font-semibold">{rentalDays} nap</span>
                  <span className="text-info/70">bérlési időszak</span>
                </div>
              )}

              {/* Passengers */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm font-semibold">
                  <Users className="h-4 w-4 text-primary" /> Utasok száma
                </Label>
                <Input
                  type="number"
                  min={1}
                  max={8}
                  value={passengers}
                  onChange={(e) => setPassengers(e.target.value)}
                  placeholder="pl. 4"
                  className="h-11 rounded-lg text-sm"
                />
              </div>

              <Separator />

              {/* Extras */}
              <div className="space-y-4">
                <Label className="text-sm font-semibold">Extrák & Kiegészítők</Label>
                {rentalExtraCategories.map((cat) => (
                  <div key={cat.id} className="space-y-2">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{cat.name}</div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {cat.items.map((item) => {
                        const checked = selectedExtras.includes(item.id);
                        return (
                          <label
                            key={item.id}
                            className={cn(
                              "flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-all",
                              checked
                                ? "border-primary/40 bg-primary/5 shadow-sm"
                                : "border-border hover:border-primary/20 hover:bg-secondary/50"
                            )}
                          >
                            <Checkbox checked={checked} onCheckedChange={() => toggleExtra(item.id)} />
                            <span className="text-lg">{item.icon}</span>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-foreground">{item.name}</div>
                            </div>
                            <span className="text-xs font-bold text-primary whitespace-nowrap">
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
                <div className="rounded-xl bg-accent/10 border border-accent/20 px-4 py-3 text-sm">
                  <div className="font-bold text-foreground">
                    Extrák: {(extrasDailyTotal * rentalDays).toLocaleString("hu-HU")} Ft
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {extrasDailyTotal.toLocaleString("hu-HU")} Ft/nap × {rentalDays} nap
                  </div>
                </div>
              )}

              <Separator />

              {/* Notes */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold">Megjegyzés</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Egyéb kérések, megjegyzések..."
                  rows={3}
                  className="rounded-lg text-sm"
                />
              </div>

              {/* Selected vehicle summary */}
              {selectedVehicle && (
                <div className="rounded-xl border-2 border-primary/30 bg-primary/5 p-4 flex items-center gap-3">
                  {selectedVehicle.image && (
                    <img src={selectedVehicle.image} alt={selectedVehicle.name} className="h-10 w-14 object-contain rounded" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-muted-foreground">Kiválasztott jármű</div>
                    <div className="font-bold text-sm text-foreground truncate">{selectedVehicle.name}</div>
                    <div className="text-xs text-muted-foreground">{selectedVehicle.plate} · {selectedVehicle.year}</div>
                  </div>
                  <Check className="h-5 w-5 text-primary shrink-0" />
                </div>
              )}

              {/* Submit */}
              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1 h-12 rounded-xl text-sm font-semibold" onClick={() => navigate("/berles")}>
                  Mégse
                </Button>
                <Button
                  className="flex-1 h-12 rounded-xl text-sm font-semibold bg-primary hover:bg-primary/90"
                  onClick={handleSubmit}
                  disabled={!selectedVehicleId || !customerName || !startDate || !endDate}
                >
                  Foglalás mentése
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Vehicle list */}
        <div className="lg:col-span-5 lg:order-2 space-y-4">
          {/* Category filter bar */}
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-sm font-semibold text-foreground">Típus:</span>
            <div className="flex rounded-xl border border-border overflow-hidden text-sm shadow-sm">
              {(["all", "Lakóautó", "Lakókocsi"] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => { setCategory(cat); setSelectedVehicleId(""); }}
                  className={cn(
                    "px-4 py-2 transition-all font-medium",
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
              <div className="flex gap-2 ml-auto">
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-200 px-3 py-1">
                  {availableCount} szabad
                </Badge>
                {unavailableCount > 0 && (
                  <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20 px-3 py-1">
                    {unavailableCount} foglalt
                  </Badge>
                )}
              </div>
            )}
          </div>

          {/* Vehicle cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {availableVehicles.map((vehicle) => {
              const isSelected = selectedVehicleId === vehicle.id;
              const Icon = vehicle.category === "Lakóautó" ? Truck : CaravanIcon;

              return (
                <button
                  key={vehicle.id}
                  onClick={() => vehicle.available && setSelectedVehicleId(vehicle.id)}
                  disabled={!vehicle.available}
                  className={cn(
                    "relative rounded-2xl border p-0 text-left transition-all overflow-hidden group",
                    "hover:shadow-lg hover:-translate-y-0.5",
                    isSelected
                      ? "border-primary bg-card ring-2 ring-primary/30 shadow-lg"
                      : vehicle.available
                        ? "border-border bg-card hover:border-primary/40"
                        : "border-border bg-muted/40 opacity-50 cursor-not-allowed"
                  )}
                >
                  {/* Selection indicator */}
                  {isSelected && (
                    <div className="absolute top-3 right-3 z-10 h-7 w-7 rounded-full bg-primary flex items-center justify-center shadow-md">
                      <Check className="h-4 w-4 text-primary-foreground" />
                    </div>
                  )}

                  {/* Image area */}
                  <div className={cn(
                    "h-24 flex items-center justify-center px-4 transition-colors",
                    isSelected ? "bg-primary/5" : "bg-secondary/50 group-hover:bg-primary/5"
                  )}>
                    {vehicle.vehicleImage && vehicleImageMap[vehicle.vehicleImage] ? (
                      <img
                        src={vehicleImageMap[vehicle.vehicleImage]}
                        alt={vehicle.name}
                        className="h-20 w-auto object-contain opacity-90 group-hover:opacity-100 transition-opacity"
                      />
                    ) : vehicle.image ? (
                      <img
                        src={vehicle.image}
                        alt={vehicle.name}
                        className="h-12 w-auto object-contain opacity-80 group-hover:opacity-100 transition-opacity"
                      />
                    ) : (
                      <Icon className="h-10 w-10 text-muted-foreground/40" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4 space-y-2">
                    <div>
                      <div className="font-bold text-sm text-foreground leading-tight">{vehicle.name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{vehicle.plate} · {vehicle.year}</div>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <Badge variant="secondary" className="text-[10px] font-semibold">{vehicle.category}</Badge>
                      {vehicle.beds && vehicle.beds > 0 && (
                        <span className="flex items-center gap-0.5">
                          <BedDouble className="h-3 w-3" /> {vehicle.beds}
                        </span>
                      )}
                      {vehicle.seats && vehicle.seats > 0 && (
                        <span className="flex items-center gap-0.5">
                          <Armchair className="h-3 w-3" /> {vehicle.seats}
                        </span>
                      )}
                    </div>

                    {vehicle.conflict && (
                      <div className="flex items-start gap-1.5 text-[11px] text-destructive bg-destructive/5 rounded-lg px-2 py-1.5">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <span className="leading-tight">{vehicle.conflict}</span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
