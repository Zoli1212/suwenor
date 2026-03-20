import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { format, isWeekend, differenceInDays, parseISO, eachDayOfInterval } from "date-fns";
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
  Filter,
  Droplets,
  Flame,
  Thermometer,
  Warehouse,
  Ruler,
  Weight,
  Settings2,
  ChevronDown,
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
import { rentalVehicles, rentalBookings } from "@/data/rentalMockData";
import { rentalExtraCategories } from "@/data/rentalExtras";
import { getVehiclePricingKey, getDailyRate, priceTiers, VAT_RATE, isPeakSeason } from "@/data/rentalPricing";
import { toast } from "sonner";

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
// B. Kiegészítők és szolgáltatások (from Kalkulációs lap)
const serviceItems = [
  { id: "svc-prep", name: "Felkészítési díj", unitPrice: 35000, unit: "db", defaultQty: 1, icon: "🔧", alwaysOn: true },
  { id: "svc-gas", name: "Gázpalack", unitPrice: 12000, unit: "db", defaultQty: 1, icon: "🔥" },
  { id: "svc-km", name: "Km díj", unitPrice: 80, unit: "km", defaultQty: 0, icon: "🛣️", note: "Napi 300 km ingyenes" },
  { id: "svc-camping", name: "Camping szett", unitPrice: 15000, unit: "db", defaultQty: 1, icon: "⛺" },
  { id: "svc-elektro", name: "Elektromos szett", unitPrice: 12000, unit: "db", defaultQty: 1, icon: "🔌" },
  { id: "svc-inverter", name: "Inverter", unitPrice: 3000, unit: "db", defaultQty: 1, icon: "⚡" },
];

export default function NewBooking() {
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState("");
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [dateType, setDateType] = useState<"fix" | "rugalmas">("fix");
  const [passengers, setPassengers] = useState("");
  const [category, setCategory] = useState<"all" | "Lakóautó" | "Lakókocsi">("all");
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [selectedServices, setSelectedServices] = useState<string[]>(["svc-prep"]); // felkészítési díj default
  const [estimatedKm, setEstimatedKm] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [showRequirements, setShowRequirements] = useState(false);

  // Requirements filters
  const [reqSeats, setReqSeats] = useState("");
  const [reqBeds, setReqBeds] = useState("");
  const [reqFreshWater, setReqFreshWater] = useState(false);
  const [reqWasteWater, setReqWasteWater] = useState(false);
  const [reqHeating, setReqHeating] = useState(false);
  const [reqGasSystem, setReqGasSystem] = useState(false);
  const [reqHotWater, setReqHotWater] = useState(false);
  const [reqGarage, setReqGarage] = useState(false);

  const rentalDays = useMemo(() => {
    if (!startDate || !endDate) return 0;
    return Math.max(differenceInDays(endDate, startDate) + 1, 0);
  }, [startDate, endDate]);

  // Check if any requirement filters are active
  const hasActiveFilters = reqSeats || reqBeds || reqFreshWater || reqWasteWater || reqHeating || reqGasSystem || reqHotWater || reqGarage;

  const availableVehicles = useMemo(() => {
    let vehicles = rentalVehicles;
    if (category !== "all") {
      vehicles = vehicles.filter((v) => v.category === category);
    }

    return vehicles.map((vehicle) => {
      // Date-based availability
      let dateAvailable = true;
      let conflict: string | null = null;
      if (startDate && endDate) {
        const conflicts = rentalBookings.filter((b) => {
          if (b.vehiclePlate !== vehicle.plate) return false;
          if (b.status === "cancelled") return false;
          const bStart = parseISO(b.startDate);
          const bEnd = parseISO(b.endDate);
          return bStart <= endDate && bEnd >= startDate;
        });
        dateAvailable = conflicts.length === 0;
        conflict = conflicts.length > 0
          ? `Foglalt: ${conflicts.map((c) => `${c.customerName} (${format(parseISO(c.startDate), "MM.dd.")} – ${format(parseISO(c.endDate), "MM.dd.")})`).join(", ")}`
          : null;
      }

      // Requirements matching
      let reqMatch = true;
      const mismatches: string[] = [];
      if (reqSeats && vehicle.seats !== undefined && vehicle.seats < Number(reqSeats)) { reqMatch = false; mismatches.push(`Ülőhely: ${vehicle.seats} < ${reqSeats}`); }
      if (reqBeds && vehicle.beds !== undefined && vehicle.beds < Number(reqBeds)) { reqMatch = false; mismatches.push(`Alvóhely: ${vehicle.beds} < ${reqBeds}`); }
      if (reqFreshWater && !vehicle.freshWater) { reqMatch = false; mismatches.push("Nincs tiszta víz tartály"); }
      if (reqWasteWater && !vehicle.wasteWater) { reqMatch = false; mismatches.push("Nincs szenny víz tartály"); }
      if (reqHeating && !vehicle.heating) { reqMatch = false; mismatches.push("Nincs fűtés"); }
      if (reqGasSystem && !vehicle.gasSystem) { reqMatch = false; mismatches.push("Nincs gáz rendszer"); }
      if (reqHotWater && !vehicle.hotWater) { reqMatch = false; mismatches.push("Nincs melegvíz"); }
      if (reqGarage && !vehicle.garage) { reqMatch = false; mismatches.push("Nincs garázs"); }

      // Determine status color:
      // 🟢 green = available + matches requirements (or has substitute of same model)
      // 🟠 orange = available + matches but no substitute vehicle
      // 🔴 red = not available (date conflict) or has issue or doesn't match requirements
      let statusColor: "green" | "orange" | "red" = "green";
      let statusNote = "";

      if (vehicle.hasIssue) {
        statusColor = "red";
        statusNote = vehicle.issueNote || "Probléma van az járművel";
      } else if (!dateAvailable) {
        statusColor = "red";
        statusNote = conflict || "Foglalt";
      } else if (!reqMatch && hasActiveFilters) {
        statusColor = "red";
        statusNote = mismatches.join(", ");
      } else {
        // Check if there's a substitute (another vehicle of same name that's also available)
        const sameModelVehicles = rentalVehicles.filter(
          (v) => v.name === vehicle.name && v.id !== vehicle.id
        );
        const hasAvailableSubstitute = sameModelVehicles.some((v) => {
          if (startDate && endDate) {
            const subConflicts = rentalBookings.filter((b) => {
              if (b.vehiclePlate !== v.plate) return false;
              if (b.status === "cancelled") return false;
              const bStart = parseISO(b.startDate);
              const bEnd = parseISO(b.endDate);
              return bStart <= endDate && bEnd >= startDate;
            });
            return subConflicts.length === 0 && !v.hasIssue;
          }
          return !v.hasIssue;
        });

        if (hasAvailableSubstitute) {
          statusColor = "green";
          statusNote = "Van helyettesítő jármű";
        } else {
          statusColor = "orange";
          statusNote = "Nincs helyettesítő";
        }
      }

      return {
        ...vehicle,
        available: dateAvailable && reqMatch && !vehicle.hasIssue,
        conflict,
        statusColor,
        statusNote,
        mismatches,
      };
    });
  }, [category, startDate, endDate, reqSeats, reqBeds, reqFreshWater, reqWasteWater, reqHeating, reqGasSystem, reqHotWater, reqGarage, hasActiveFilters]);

  // Sort: green first, orange second, red last
  const sortedVehicles = useMemo(() => {
    const order = { green: 0, orange: 1, red: 2 };
    return [...availableVehicles].sort((a, b) => order[a.statusColor] - order[b.statusColor]);
  }, [availableVehicles]);

  const greenCount = availableVehicles.filter((v) => v.statusColor === "green").length;
  const orangeCount = availableVehicles.filter((v) => v.statusColor === "orange").length;
  const redCount = availableVehicles.filter((v) => v.statusColor === "red").length;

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

  // --- SERVICE ITEMS TOTAL ---
  const servicesNet = useMemo(() => {
    return serviceItems.reduce((sum, svc) => {
      if (!selectedServices.includes(svc.id)) return sum;
      if (svc.id === "svc-km") {
        const extraKm = Math.max(0, Number(estimatedKm) - (rentalDays * 300));
        return sum + extraKm * svc.unitPrice;
      }
      return sum + svc.unitPrice * svc.defaultQty;
    }, 0);
  }, [selectedServices, estimatedKm, rentalDays]);

  const toggleService = (id: string) => {
    const svc = serviceItems.find((s) => s.id === id);
    if (svc?.alwaysOn) return; // can't deselect
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  // --- PRICING CALCULATION ---
  const pricingBreakdown = useMemo(() => {
    if (!selectedVehicleId || !startDate || !endDate || rentalDays <= 0) return null;
    const vehicle = rentalVehicles.find((v) => v.id === selectedVehicleId);
    if (!vehicle) return null;

    const pricingKey = getVehiclePricingKey(vehicle.category, vehicle.equipmentLevel);
    const tier = priceTiers[pricingKey];
    if (!tier) return null;

    const days = eachDayOfInterval({ start: startDate, end: endDate });
    let peakDays = 0;
    let offDays = 0;
    let rentalNet = 0;
    days.forEach((d) => {
      const rate = getDailyRate(pricingKey, d);
      rentalNet += rate;
      if (isPeakSeason(d)) peakDays++; else offDays++;
    });

    const extrasNet = extrasDailyTotal * rentalDays;
    const svcNet = servicesNet;
    const totalNet = rentalNet + extrasNet + svcNet;
    const totalVat = Math.round(totalNet * VAT_RATE);
    const totalGross = totalNet + totalVat;
    const deposit = Math.round(totalGross * 0.4);

    return {
      tierLabel: tier.label,
      peakDays,
      offDays,
      peakRate: tier.peakSeasonPerDay,
      offRate: tier.offSeasonPerDay,
      rentalNet,
      extrasNet,
      servicesNet: svcNet,
      totalNet,
      totalVat,
      totalGross,
      deposit,
    };
  }, [selectedVehicleId, startDate, endDate, rentalDays, extrasDailyTotal, servicesNet]);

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
          <div className="rounded-2xl border border-border bg-card shadow-lg overflow-hidden">
            {/* Form header with gradient */}
            <div className="bg-gradient-to-r from-primary to-primary/80 px-6 py-5">
              <h2 className="text-lg font-bold text-primary-foreground">Foglalás adatai</h2>
              <p className="text-xs text-primary-foreground/70 mt-0.5">Töltsd ki az alábbi mezőket</p>
            </div>

            <div className="p-6 space-y-5">
              {/* 1. DÁTUM */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold flex items-center gap-2">
                  <CalendarIconLucide className="h-4 w-4 text-primary" />
                  Dátum <span className="text-destructive">*</span>
                </Label>

                {/* Fix / Rugalmas toggle */}
                <div className="flex rounded-xl border border-border overflow-hidden text-sm shadow-sm w-fit">
                  {(["fix", "rugalmas"] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => setDateType(type)}
                      className={cn(
                        "px-5 py-2.5 transition-all font-medium",
                        dateType === type
                          ? "bg-primary text-primary-foreground"
                          : "bg-card text-muted-foreground hover:bg-secondary"
                      )}
                    >
                      {type === "fix" ? "Fix" : "Rugalmas"}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Kezdés</Label>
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
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Befejezés</Label>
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
                  <div className="flex items-center gap-2 rounded-xl bg-info/10 border border-info/20 px-4 py-2.5 text-sm text-info">
                    <CalendarIconLucide className="h-4 w-4" />
                    <span className="font-semibold">{rentalDays} nap</span>
                    <span className="text-info/70">bérlési időszak</span>
                    {dateType === "rugalmas" && (
                      <Badge variant="outline" className="ml-auto text-[10px] border-info/30 text-info">± rugalmas</Badge>
                    )}
                  </div>
                )}

                {/* DYNAMIC PRICE SUMMARY BOX */}
                {(servicesNet > 0 || extrasDailyTotal > 0 || pricingBreakdown) && (
                  <div className="rounded-xl border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-card p-4 space-y-2.5">
                    <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                      <span>💰</span> Árkalkuláció
                      {pricingBreakdown && (
                        <Badge variant="secondary" className="text-[10px] ml-auto">{pricingBreakdown.tierLabel}</Badge>
                      )}
                    </div>

                    <div className="space-y-1">
                      {pricingBreakdown && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">
                            A. Bérleti díj ({rentalDays} nap)
                            {pricingBreakdown.peakDays > 0 && (
                              <span className="text-[10px] text-warning ml-1">({pricingBreakdown.peakDays} főszezon)</span>
                            )}
                          </span>
                          <span className="font-semibold">{pricingBreakdown.rentalNet.toLocaleString("hu-HU")} Ft</span>
                        </div>
                      )}
                      {servicesNet > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">B. Szolgáltatások</span>
                          <span className="font-semibold">{servicesNet.toLocaleString("hu-HU")} Ft</span>
                        </div>
                      )}
                      {extrasDailyTotal > 0 && rentalDays > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">C. Extrák ({extrasDailyTotal.toLocaleString("hu-HU")} Ft/nap × {rentalDays})</span>
                          <span className="font-semibold">{(extrasDailyTotal * rentalDays).toLocaleString("hu-HU")} Ft</span>
                        </div>
                      )}
                    </div>

                    {pricingBreakdown ? (
                      <div className="space-y-1 pt-2 border-t border-primary/10">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Nettó</span>
                          <span>{pricingBreakdown.totalNet.toLocaleString("hu-HU")} Ft</span>
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>ÁFA (27%)</span>
                          <span>{pricingBreakdown.totalVat.toLocaleString("hu-HU")} Ft</span>
                        </div>
                        <div className="flex justify-between text-base font-bold text-primary pt-1">
                          <span>Bruttó összesen</span>
                          <span>{pricingBreakdown.totalGross.toLocaleString("hu-HU")} Ft</span>
                        </div>
                        <div className="flex justify-between text-sm text-warning font-medium pt-1">
                          <span>Előleg (40%)</span>
                          <span>{pricingBreakdown.deposit.toLocaleString("hu-HU")} Ft</span>
                        </div>
                      </div>
                    ) : (
                      <div className="pt-2 border-t border-primary/10">
                        <div className="flex justify-between text-sm font-bold">
                          <span className="text-muted-foreground">Részösszeg (nettó)</span>
                          <span className="text-foreground">{(servicesNet + extrasDailyTotal * Math.max(rentalDays, 0)).toLocaleString("hu-HU")} Ft</span>
                        </div>
                        <div className="text-[11px] text-muted-foreground mt-1 italic">Válassz járművet & dátumot a teljes kalkulációhoz</div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <Separator />

              {/* 2. LAKÓAUTÓ / LAKÓKOCSI */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold flex items-center gap-2">
                  <Truck className="h-4 w-4 text-primary" />
                  Lakóautó / Lakókocsi
                </Label>
                <div className="flex rounded-xl border border-border overflow-hidden text-sm shadow-sm">
                  {(["all", "Lakóautó", "Lakókocsi"] as const).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => { setCategory(cat); setSelectedVehicleId(""); }}
                      className={cn(
                        "flex-1 px-4 py-2.5 transition-all font-medium",
                        category === cat
                          ? "bg-primary text-primary-foreground"
                          : "bg-card text-muted-foreground hover:bg-secondary"
                      )}
                    >
                      {cat === "all" ? "Összes" : cat}
                    </button>
                  ))}
                </div>
              </div>

              <Separator />

              {/* 3. KÖVETELMÉNYEK (collapsible) */}
              <div className="space-y-3">
                <button
                  onClick={() => setShowRequirements(!showRequirements)}
                  className="flex items-center justify-between w-full group"
                >
                  <Label className="text-sm font-semibold flex items-center gap-2 cursor-pointer">
                    <Filter className="h-4 w-4 text-primary" />
                    Követelmények
                    <span className="text-[10px] text-muted-foreground font-normal ml-1">(Szűrők beállítása)</span>
                  </Label>
                  <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", showRequirements && "rotate-180")} />
                </button>

                {showRequirements && (
                  <div className="space-y-4 pt-1 animate-fade-in">
                    {/* Ülőhely / Alvóhely */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground flex items-center gap-1">
                          <Armchair className="h-3 w-3" /> Ülőhely
                        </Label>
                        <Input type="number" min={1} value={reqSeats} onChange={(e) => setReqSeats(e.target.value)} placeholder="min." className="h-9 rounded-lg text-sm" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground flex items-center gap-1">
                          <BedDouble className="h-3 w-3" /> Alvóhely
                        </Label>
                        <Input type="number" min={1} value={reqBeds} onChange={(e) => setReqBeds(e.target.value)} placeholder="min." className="h-9 rounded-lg text-sm" />
                      </div>
                    </div>

                    {/* Kategória / Felszereltség */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground flex items-center gap-1">
                          <Settings2 className="h-3 w-3" /> Kategória
                        </Label>
                        <select className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground">
                          <option value="">Összes</option>
                          <option value="premium">Prémium</option>
                          <option value="premium-plus">Prémium Plus</option>
                          <option value="luxus">Luxus</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground flex items-center gap-1">
                          <Settings2 className="h-3 w-3" /> Felszereltség
                        </Label>
                        <select className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground">
                          <option value="">Összes</option>
                          <option value="cab">Cab</option>
                          <option value="felepitmeny">Felépítmény</option>
                          <option value="integralt">Integrált</option>
                        </select>
                      </div>
                    </div>

                    {/* Hossz / Szélesség / Súly */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground flex items-center gap-1">
                          <Ruler className="h-3 w-3" /> Hossz (m)
                        </Label>
                        <Input type="number" step="0.1" placeholder="max." className="h-9 rounded-lg text-sm" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground flex items-center gap-1">
                          <Ruler className="h-3 w-3" /> Szélesség (m)
                        </Label>
                        <Input type="number" step="0.1" placeholder="max." className="h-9 rounded-lg text-sm" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground flex items-center gap-1">
                          <Weight className="h-3 w-3" /> Súly (kg)
                        </Label>
                        <Input type="number" placeholder="max." className="h-9 rounded-lg text-sm" />
                      </div>
                    </div>

                    {/* Technikai felszereltség checkboxes */}
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Technikai felszereltség</Label>
                      <div className="grid grid-cols-2 gap-1.5 pt-1">
                        {[
                          { id: "freshWater", label: "Tiszta víz tartály", icon: <Droplets className="h-3.5 w-3.5" />, checked: reqFreshWater, set: setReqFreshWater },
                          { id: "wasteWater", label: "Szenny víz tartály", icon: <Droplets className="h-3.5 w-3.5" />, checked: reqWasteWater, set: setReqWasteWater },
                          { id: "heating", label: "Fűtés rendszer", icon: <Thermometer className="h-3.5 w-3.5" />, checked: reqHeating, set: setReqHeating },
                          { id: "gas", label: "Gáz rendszer", icon: <Flame className="h-3.5 w-3.5" />, checked: reqGasSystem, set: setReqGasSystem },
                          { id: "hotWater", label: "Melegvíz rendszer", icon: <Thermometer className="h-3.5 w-3.5" />, checked: reqHotWater, set: setReqHotWater },
                          { id: "garage", label: "Garázs", icon: <Warehouse className="h-3.5 w-3.5" />, checked: reqGarage, set: setReqGarage },
                        ].map((item) => (
                          <label
                            key={item.id}
                            className={cn(
                              "flex items-center gap-2 rounded-lg border px-3 py-2 cursor-pointer transition-all text-sm",
                              item.checked
                                ? "border-primary/40 bg-primary/5"
                                : "border-border hover:border-primary/20 hover:bg-secondary/50"
                            )}
                          >
                            <Checkbox checked={item.checked} onCheckedChange={() => item.set(!item.checked)} />
                            <span className="text-muted-foreground">{item.icon}</span>
                            <span className="text-xs font-medium text-foreground">{item.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              {/* 4. KIEGÉSZÍTŐK ÉS SZOLGÁLTATÁSOK (from Kalkulációs lap) */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold flex items-center gap-2">
                  🔧 Kiegészítők és szolgáltatások
                </Label>
                <p className="text-[11px] text-muted-foreground -mt-1">
                  A bérleti díj napi 300 km ingyenes használatot tartalmaz, ezen felül minden további km 80 Ft + ÁFA.
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {serviceItems.map((svc) => {
                    const checked = selectedServices.includes(svc.id);
                    return (
                      <label
                        key={svc.id}
                        className={cn(
                          "flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-all",
                          svc.alwaysOn && "cursor-default",
                          checked
                            ? "border-primary/40 bg-primary/5 shadow-sm"
                            : "border-border hover:border-primary/20 hover:bg-secondary/50"
                        )}
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleService(svc.id)}
                          disabled={svc.alwaysOn}
                        />
                        <span className="text-lg">{svc.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-foreground">{svc.name}</div>
                          {svc.note && <div className="text-[10px] text-muted-foreground">{svc.note}</div>}
                        </div>
                        <span className="text-xs font-bold text-primary whitespace-nowrap">
                          {svc.unitPrice.toLocaleString("hu-HU")} Ft/{svc.unit}
                        </span>
                      </label>
                    );
                  })}
                </div>

                {/* Km input when km díj is selected */}
                {selectedServices.includes("svc-km") && (
                  <div className="flex items-center gap-3 rounded-xl bg-secondary/50 border border-border px-4 py-3">
                    <span className="text-sm text-muted-foreground">Becsült össz km:</span>
                    <Input
                      type="number"
                      min={0}
                      value={estimatedKm}
                      onChange={(e) => setEstimatedKm(e.target.value)}
                      placeholder={`${rentalDays * 300} (ingyenes)`}
                      className="h-8 w-32 rounded-lg text-sm"
                    />
                    {Number(estimatedKm) > rentalDays * 300 && rentalDays > 0 && (
                      <span className="text-xs text-warning font-medium">
                        +{(Number(estimatedKm) - rentalDays * 300).toLocaleString("hu-HU")} km felár
                      </span>
                    )}
                  </div>
                )}
              </div>

              <Separator />

              {/* 5. EXTRÁK */}
              <div className="space-y-4">
                <Label className="text-sm font-semibold flex items-center gap-2">
                  ✨ Extrák & Kiegészítők
                </Label>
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

              {/* Ügyfél & Megjegyzés */}
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">Ügyfél neve <span className="text-destructive">*</span></Label>
                  <Input
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="pl. Kovács Péter"
                    className="h-11 rounded-lg text-sm"
                  />
                </div>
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
              </div>

              {/* Selected vehicle summary */}
              {selectedVehicle && (
                <div className="rounded-xl border-2 border-primary/30 bg-primary/5 p-4 flex items-center gap-3">
                  {selectedVehicle.vehicleImage && vehicleImageMap[selectedVehicle.vehicleImage] ? (
                    <img src={vehicleImageMap[selectedVehicle.vehicleImage]} alt={selectedVehicle.name} className="h-12 w-16 object-contain rounded" />
                  ) : selectedVehicle.image ? (
                    <img src={selectedVehicle.image} alt={selectedVehicle.name} className="h-10 w-14 object-contain rounded" />
                  ) : null}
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
                  className="flex-1 h-12 rounded-xl text-sm font-semibold"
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
          {/* Status badges */}
          {/* Status badges */}
          <div className="flex gap-2 flex-wrap">
            <Badge variant="outline" className="bg-success/10 text-success border-success/20 px-3 py-1">
              🟢 {greenCount} elérhető
            </Badge>
            {orangeCount > 0 && (
              <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20 px-3 py-1">
                🟠 {orangeCount} nincs helyettesítő
              </Badge>
            )}
            {redCount > 0 && (
              <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20 px-3 py-1">
                🔴 {redCount} nem elérhető
              </Badge>
            )}
          </div>

          {/* Vehicle cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {sortedVehicles.map((vehicle) => {
              const isSelected = selectedVehicleId === vehicle.id;
              const Icon = vehicle.category === "Lakóautó" ? Truck : CaravanIcon;

              const borderColorClass = vehicle.statusColor === "green"
                ? "border-success ring-success/20"
                : vehicle.statusColor === "orange"
                  ? "border-warning ring-warning/20"
                  : "border-destructive ring-destructive/20";

              const statusDot = vehicle.statusColor === "green" ? "🟢" : vehicle.statusColor === "orange" ? "🟠" : "🔴";

              return (
                <button
                  key={vehicle.id}
                  onClick={() => vehicle.available && setSelectedVehicleId(vehicle.id)}
                  disabled={vehicle.statusColor === "red"}
                  className={cn(
                    "relative rounded-2xl border-2 p-0 text-left transition-all overflow-hidden group",
                    "hover:shadow-lg hover:-translate-y-0.5",
                    isSelected
                      ? "border-primary bg-card ring-2 ring-primary/30 shadow-lg"
                      : borderColorClass,
                    vehicle.statusColor === "red" && "opacity-60 cursor-not-allowed"
                  )}
                >
                  {/* Selection indicator */}
                  {isSelected && (
                    <div className="absolute top-3 right-3 z-10 h-7 w-7 rounded-full bg-primary flex items-center justify-center shadow-md">
                      <Check className="h-4 w-4 text-primary-foreground" />
                    </div>
                  )}

                  {/* Status dot */}
                  {!isSelected && (
                    <div className="absolute top-3 right-3 z-10 text-sm">
                      {statusDot}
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

                    {/* Status note */}
                    {vehicle.statusNote && (
                      <div className={cn(
                        "flex items-start gap-1.5 text-[11px] rounded-lg px-2 py-1.5",
                        vehicle.statusColor === "green" && "text-success bg-success/5",
                        vehicle.statusColor === "orange" && "text-warning bg-warning/5",
                        vehicle.statusColor === "red" && "text-destructive bg-destructive/5",
                      )}>
                        <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <span className="leading-tight">{vehicle.statusNote}</span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* STICKY BOTTOM PRICE BAR */}
      {(servicesNet > 0 || extrasDailyTotal > 0 || pricingBreakdown) && (
        <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
          <div className="max-w-screen-xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between gap-6 flex-wrap">
              <div className="flex items-center gap-4 flex-wrap text-sm">
                {pricingBreakdown && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-muted-foreground">Bérleti díj:</span>
                    <span className="font-semibold text-foreground">{pricingBreakdown.rentalNet.toLocaleString("hu-HU")} Ft</span>
                  </div>
                )}
                {servicesNet > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-muted-foreground">Szolgáltatások:</span>
                    <span className="font-semibold text-foreground">{servicesNet.toLocaleString("hu-HU")} Ft</span>
                  </div>
                )}
                {extrasDailyTotal > 0 && rentalDays > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-muted-foreground">Extrák:</span>
                    <span className="font-semibold text-foreground">{(extrasDailyTotal * rentalDays).toLocaleString("hu-HU")} Ft</span>
                  </div>
                )}
                {!pricingBreakdown && (extrasDailyTotal > 0 || servicesNet > 0) && (
                  <div className="text-xs text-muted-foreground italic">
                    Válassz járművet & dátumot a teljes kalkulációhoz
                  </div>
                )}
              </div>

              {pricingBreakdown ? (
                <div className="flex items-center gap-5">
                  <div className="text-right">
                    <div className="text-[11px] text-muted-foreground">Nettó</div>
                    <div className="text-sm font-semibold">{pricingBreakdown.totalNet.toLocaleString("hu-HU")} Ft</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-muted-foreground">ÁFA (27%)</div>
                    <div className="text-sm">{pricingBreakdown.totalVat.toLocaleString("hu-HU")} Ft</div>
                  </div>
                  <div className="text-right border-l-2 border-primary/30 pl-5">
                    <div className="text-[11px] text-muted-foreground">Bruttó összesen</div>
                    <div className="text-lg font-bold text-primary">{pricingBreakdown.totalGross.toLocaleString("hu-HU")} Ft</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-warning">Előleg (40%)</div>
                    <div className="text-sm font-bold text-warning">{pricingBreakdown.deposit.toLocaleString("hu-HU")} Ft</div>
                  </div>
                </div>
              ) : (
                <div className="text-right">
                  <div className="text-[11px] text-muted-foreground">Részösszeg (nettó)</div>
                  <div className="text-lg font-bold text-foreground">
                    {(servicesNet + extrasDailyTotal * Math.max(rentalDays, 0)).toLocaleString("hu-HU")} Ft
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
