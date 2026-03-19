import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  addDays,
  subDays,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  format,
  differenceInDays,
  isToday,
  isWeekend,
  parseISO,
  addWeeks,
  subWeeks,
  addMonths,
  subMonths,
} from "date-fns";
import { hu } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Plus, CalendarDays, CalendarRange, Calendar as CalendarIcon, Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { RentalBooking, rentalBookings as initialBookings, rentalVehicles } from "@/data/rentalMockData";
import BookingDetailPopover from "./BookingDetailPopover";

type ViewMode = "day" | "week" | "month";

const availabilityColors: Record<string, { bg: string; border: string; text: string }> = {
  green:  { bg: "bg-emerald-500", border: "border-emerald-600", text: "text-white" },
  orange: { bg: "bg-amber-500",   border: "border-amber-600",   text: "text-white" },
  grey:   { bg: "bg-slate-400",   border: "border-slate-500",   text: "text-white" },
  red:    { bg: "bg-red-500",     border: "border-red-600",     text: "text-white" },
};

const availabilityLabels: Record<string, string> = {
  green: "Van csere + szabad jármű",
  orange: "OK, de nincs csere / feltételhez kötött",
  grey: "Előleg befizetése szükséges",
  red: "Nem elérhető",
};

// Group bookings into non-overlapping rows
function layoutBookings(bookings: RentalBooking[]) {
  const sorted = [...bookings].sort((a, b) => a.startDate.localeCompare(b.startDate));
  const rows: RentalBooking[][] = [];

  for (const booking of sorted) {
    const bStart = parseISO(booking.startDate);
    let placed = false;
    for (const row of rows) {
      const lastInRow = row[row.length - 1];
      const lastEnd = parseISO(lastInRow.endDate);
      if (bStart > lastEnd) {
        row.push(booking);
        placed = true;
        break;
      }
    }
    if (!placed) {
      rows.push([booking]);
    }
  }
  return rows;
}

export default function RentalCalendar() {
  const router = useNavigate();
  const [viewMode, setViewMode] = useState<ViewMode>("week");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [bookings, setBookings] = useState<RentalBooking[]>(initialBookings);
  const [selectedBooking, setSelectedBooking] = useState<RentalBooking | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterPlate, setFilterPlate] = useState<string>("all");
  const [filterCustomer, setFilterCustomer] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Unique values for filters
  const uniquePlates = useMemo(() => [...new Set(bookings.map((b) => b.vehiclePlate))].sort(), [bookings]);
  const uniqueCustomers = useMemo(() => [...new Set(bookings.map((b) => b.customerName))].sort(), [bookings]);
  const days = useMemo(() => {
    if (viewMode === "day") {
      return eachDayOfInterval({ start: subDays(currentDate, 1), end: addDays(currentDate, 5) });
    }
    if (viewMode === "week") {
      const start = startOfWeek(currentDate, { weekStartsOn: 1 });
      return eachDayOfInterval({ start, end: endOfWeek(currentDate, { weekStartsOn: 1 }) });
    }
    return eachDayOfInterval({ start: startOfMonth(currentDate), end: endOfMonth(currentDate) });
  }, [viewMode, currentDate]);

  const navigate = (dir: -1 | 1) => {
    if (viewMode === "day") setCurrentDate((d) => dir === 1 ? addDays(d, 1) : subDays(d, 1));
    else if (viewMode === "week") setCurrentDate((d) => dir === 1 ? addWeeks(d, 1) : subWeeks(d, 1));
    else setCurrentDate((d) => dir === 1 ? addMonths(d, 1) : subMonths(d, 1));
  };

  const goToday = () => setCurrentDate(new Date());

  const visibleBookings = useMemo(() => {
    const rangeStart = days[0];
    const rangeEnd = days[days.length - 1];
    let filtered = bookings.filter((b) => {
      const bStart = parseISO(b.startDate);
      const bEnd = parseISO(b.endDate);
      return bEnd >= rangeStart && bStart <= rangeEnd;
    });
    if (filterCategory !== "all") {
      filtered = filtered.filter((b) => b.vehicleCategory === filterCategory);
    }
    if (filterPlate !== "all") {
      filtered = filtered.filter((b) => b.vehiclePlate === filterPlate);
    }
    if (filterCustomer !== "all") {
      filtered = filtered.filter((b) => b.customerName === filterCustomer);
    }
    if (filterStatus !== "all") {
      filtered = filtered.filter((b) => b.status === filterStatus);
    }
    return filtered;
  }, [bookings, days, filterCategory, filterPlate, filterCustomer, filterStatus]);

  const rows = useMemo(() => layoutBookings(visibleBookings), [visibleBookings]);

  const getBarStyle = (booking: RentalBooking) => {
    const bStart = parseISO(booking.startDate);
    const bEnd = parseISO(booking.endDate);
    const rangeStart = days[0];
    const rangeEnd = days[days.length - 1];
    const totalDays = days.length;
    const visibleStart = bStart < rangeStart ? rangeStart : bStart;
    const visibleEnd = bEnd > rangeEnd ? rangeEnd : bEnd;
    const startOffset = differenceInDays(visibleStart, rangeStart);
    const duration = differenceInDays(visibleEnd, visibleStart) + 1;
    return { left: `${(startOffset / totalDays) * 100}%`, width: `${(duration / totalDays) * 100}%` };
  };

  const handleAddBooking = (booking: RentalBooking) => {
    setBookings((prev) => [...prev, booking]);
  };

  const headerLabel = useMemo(() => {
    if (viewMode === "month") return format(currentDate, "yyyy. MMMM", { locale: hu });
    if (viewMode === "week") {
      const start = startOfWeek(currentDate, { weekStartsOn: 1 });
      const end = endOfWeek(currentDate, { weekStartsOn: 1 });
      return `${format(start, "MMM d.", { locale: hu })} – ${format(end, "MMM d.", { locale: hu })}`;
    }
    return format(currentDate, "yyyy. MMMM d. (EEEE)", { locale: hu });
  }, [viewMode, currentDate]);

  // Find plate for a booking
  const getPlate = (booking: RentalBooking) => {
    const { rentalVehicles } = require("@/data/rentalMockData");
    const match = rentalVehicles.find((v: any) => v.name === booking.vehicleName);
    return match?.plate || "";
  };

  const ROW_HEIGHT = 64;

  return (
    <div className="space-y-4">
      {/* Navigation header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-border overflow-hidden text-sm">
            {["all", "Lakóautó", "Lakókocsi"].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={cn(
                  "px-3 py-1.5 transition-colors",
                  filterCategory === cat
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:bg-secondary"
                )}
              >
                {cat === "all" ? "Összes" : cat}
              </button>
            ))}
          </div>

          <Button
            variant={showFilters ? "default" : "outline"}
            size="sm"
            className="h-8 gap-1.5 relative"
            onClick={() => setShowFilters((v) => !v)}
          >
            <Filter className="h-3.5 w-3.5" />
            Szűrők
            {(() => {
              const count = [filterPlate, filterCustomer, filterStatus].filter((f) => f !== "all").length;
              return count > 0 ? (
                <span className="ml-1 inline-flex items-center justify-center rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold w-4 h-4">
                  {count}
                </span>
              ) : null;
            })()}
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => navigate(-1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="text-xs h-8 px-2" onClick={goToday}>Ma</Button>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => navigate(1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <span className="text-sm font-semibold text-foreground min-w-[160px] text-center">{headerLabel}</span>

          <div className="flex rounded-lg border border-border overflow-hidden">
            {([
              { mode: "day" as ViewMode, icon: CalendarDays, label: "Napi" },
              { mode: "week" as ViewMode, icon: CalendarRange, label: "Heti" },
              { mode: "month" as ViewMode, icon: CalendarIcon, label: "Havi" },
            ]).map(({ mode, icon: Icon, label }) => (
              <Tooltip key={mode}>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setViewMode(mode)}
                    className={cn(
                      "p-1.5 transition-colors",
                      viewMode === mode
                        ? "bg-primary text-primary-foreground"
                        : "bg-card text-muted-foreground hover:bg-secondary"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>{label}</TooltipContent>
              </Tooltip>
            ))}
          </div>

          <Button size="sm" className="h-8 gap-1" onClick={() => router("/berles/uj")}>
            <Plus className="h-4 w-4" />
            Foglalás
          </Button>
        </div>
      </div>

      {/* Collapsible filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted/30 p-3">
              <Select value={filterPlate} onValueChange={setFilterPlate}>
                <SelectTrigger className="h-8 w-[150px] text-xs bg-background">
                  <SelectValue placeholder="Rendszám" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Összes rendszám</SelectItem>
                  {uniquePlates.map((plate) => (
                    <SelectItem key={plate} value={plate}>{plate}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filterCustomer} onValueChange={setFilterCustomer}>
                <SelectTrigger className="h-8 w-[170px] text-xs bg-background">
                  <SelectValue placeholder="Partner" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Összes partner</SelectItem>
                  {uniqueCustomers.map((name) => (
                    <SelectItem key={name} value={name}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="h-8 w-[150px] text-xs bg-background">
                  <SelectValue placeholder="Státusz" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Összes státusz</SelectItem>
                  <SelectItem value="confirmed">Megerősített</SelectItem>
                  <SelectItem value="pending">Függő</SelectItem>
                  <SelectItem value="in-progress">Aktív</SelectItem>
                  <SelectItem value="completed">Befejezett</SelectItem>
                  <SelectItem value="cancelled">Lemondott</SelectItem>
                </SelectContent>
              </Select>

              {(filterPlate !== "all" || filterCustomer !== "all" || filterStatus !== "all") && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-xs text-muted-foreground gap-1"
                  onClick={() => { setFilterPlate("all"); setFilterCustomer("all"); setFilterStatus("all"); }}
                >
                  <X className="h-3 w-3" />
                  Törlés
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Calendar Grid */}
      <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
        {/* Day headers */}
        <div className="flex border-b border-border bg-muted/40">
          {days.map((day) => (
            <div
              key={day.toISOString()}
              className={cn(
                "flex-1 min-w-0 text-center py-2.5 border-r border-border last:border-r-0 transition-colors",
               isToday(day) && "bg-accent/10",
                isWeekend(day) && "bg-destructive/8"
              )}
            >
              <div className={cn(
                "text-[10px] uppercase font-medium tracking-wide",
                isWeekend(day) ? "text-destructive" : "text-muted-foreground"
              )}>
                {format(day, "EEE", { locale: hu })}
              </div>
              {isWeekend(day) && (
                <div className="text-[8px] text-destructive font-medium mt-0.5">🚫</div>
              )}
              <div
                className={cn(
                  "text-sm font-semibold mt-0.5 inline-flex items-center justify-center",
                  isToday(day)
                    ? "bg-accent text-accent-foreground rounded-full w-7 h-7 text-xs"
                    : "text-foreground"
                )}
              >
                {format(day, "d")}
              </div>
            </div>
          ))}
        </div>

        {/* Booking area */}
        <div
          className="relative"
          style={{ minHeight: Math.max(rows.length * ROW_HEIGHT + 16, 120) }}
        >
          {/* Grid columns */}
          <div className="absolute inset-0 flex pointer-events-none">
            {days.map((day) => (
              <div
                key={day.toISOString()}
                className={cn(
                   "flex-1 border-r border-border/30 last:border-r-0",
                  isToday(day) && "bg-accent/5",
                  isWeekend(day) && "bg-destructive/5"
                )}
              />
            ))}
          </div>

          {/* Today line */}
          {days.some((d) => isToday(d)) && (
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-accent z-10 opacity-50"
              style={{
                left: `${(differenceInDays(new Date(), days[0]) / days.length) * 100 + 100 / days.length / 2}%`,
              }}
            />
          )}

          {/* Booking bars */}
          {rows.map((row, rowIdx) =>
            row.map((booking) => {
              const barStyle = getBarStyle(booking);
              const colors = availabilityColors[booking.availability];
              return (
                <Tooltip key={booking.id}>
                  <TooltipTrigger asChild>
                    <motion.div
                      initial={{ opacity: 0, scaleX: 0.9 }}
                      animate={{ opacity: 1, scaleX: 1 }}
                      transition={{ delay: rowIdx * 0.03 }}
                      className={cn(
                        "absolute rounded-lg border-l-4 cursor-pointer",
                        "flex flex-col justify-center px-2 py-1 overflow-hidden",
                        "hover:shadow-lg hover:brightness-105 transition-all",
                        "backdrop-blur-sm",
                        colors.bg, colors.border, colors.text
                      )}
                      style={{
                        left: barStyle.left,
                        width: barStyle.width,
                        top: 8 + rowIdx * ROW_HEIGHT,
                        height: ROW_HEIGHT - 6,
                      }}
                      onClick={() => setSelectedBooking(booking)}
                    >
                      <div className="flex items-center gap-1.5 min-w-0 leading-tight">
                        <span className="text-[11px] font-bold truncate opacity-95">
                          {booking.vehiclePlate} {booking.vehicleName}
                        </span>
                        <span className="text-[10px] opacity-70 truncate hidden md:inline">
                          — {booking.customerName}
                        </span>
                      </div>
                      {booking.requirements && (
                        <div className="flex items-center gap-0.5 min-w-0 leading-tight mt-0.5">
                          <span className="text-[9px] opacity-75 truncate">
                            📋 {booking.requirements}
                          </span>
                        </div>
                      )}
                      {(booking.availability === "orange" || booking.availability === "grey" || booking.availability === "red") && booking.notes && (
                        <div className="flex items-center gap-0.5 min-w-0 leading-tight mt-0.5">
                          <span className="text-[9px] opacity-85 truncate font-semibold">
                            ⚠️ {booking.notes}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center gap-1 min-w-0 leading-tight md:hidden">
                        <span className="text-[10px] font-medium truncate opacity-80">
                          {booking.customerName}
                        </span>
                      </div>
                    </motion.div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs max-w-[280px] space-y-1">
                    <div className="font-bold">{booking.vehiclePlate} – {booking.vehicleName}</div>
                    <div>👤 {booking.customerName}</div>
                    <div className="text-muted-foreground">
                      📅 {format(parseISO(booking.startDate), "MM.dd.")} – {format(parseISO(booking.endDate), "MM.dd.")}
                    </div>
                    {booking.requirements && <div>📋 {booking.requirements}</div>}
                    <div className="flex items-center gap-1.5">
                      <div className={cn("w-2 h-2 rounded-full", colors.bg)} />
                      <span>{availabilityLabels[booking.availability]}</span>
                    </div>
                    {booking.notes && <div className="italic text-muted-foreground">⚠️ {booking.notes}</div>}
                  </TooltipContent>
                </Tooltip>
              );
            })
          )}

          {/* Empty state */}
          {rows.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
              Nincs foglalás ebben az időszakban
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 px-1">
        {Object.entries(availabilityLabels).map(([key, label]) => (
          <div key={key} className="flex items-center gap-1.5">
            <div className={cn("w-3.5 h-3.5 rounded-sm border", availabilityColors[key].bg, availabilityColors[key].border)} />
            <span className="text-xs text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Összes foglalás", value: bookings.length, color: "text-foreground" },
          { label: "Aktív bérlés", value: bookings.filter((b) => b.status === "in-progress").length, color: "text-success" },
          { label: "Függő", value: bookings.filter((b) => b.status === "pending").length, color: "text-warning" },
          { label: "Megerősített", value: bookings.filter((b) => b.status === "confirmed").length, color: "text-info" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg border border-border bg-card p-3 text-center">
            <div className={cn("text-2xl font-bold", stat.color)}>{stat.value}</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      <BookingDetailPopover booking={selectedBooking} onClose={() => setSelectedBooking(null)} />
    </div>
  );
}
