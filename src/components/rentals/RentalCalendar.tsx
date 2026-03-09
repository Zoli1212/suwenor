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
  parseISO,
  addWeeks,
  subWeeks,
  addMonths,
  subMonths,
} from "date-fns";
import { hu } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Plus, CalendarDays, CalendarRange, Calendar as CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { RentalBooking, rentalVehicles, rentalBookings as initialBookings } from "@/data/rentalMockData";
import AddBookingDialog from "./AddBookingDialog";
import BookingDetailPopover from "./BookingDetailPopover";

type ViewMode = "day" | "week" | "month";

// Availability-based colors
const availabilityColors: Record<string, string> = {
  green: "bg-emerald-500 border-emerald-600",
  orange: "bg-amber-500 border-amber-600",
  grey: "bg-slate-400 border-slate-500",
  red: "bg-red-500 border-red-600",
};

const availabilityLabels: Record<string, string> = {
  green: "Van csere + szabad jármű",
  orange: "OK, de nincs csere jármű",
  grey: "Feltételhez kötött",
  red: "Nem elérhető",
};

export default function RentalCalendar() {
  const [viewMode, setViewMode] = useState<ViewMode>("week");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [bookings, setBookings] = useState<RentalBooking[]>(initialBookings);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<RentalBooking | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>("all");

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

  const filteredVehicles = useMemo(
    () => filterCategory === "all" ? rentalVehicles : rentalVehicles.filter((v) => v.category === filterCategory),
    [filterCategory]
  );

  const navigate = (dir: -1 | 1) => {
    if (viewMode === "day") setCurrentDate((d) => dir === 1 ? addDays(d, 1) : subDays(d, 1));
    else if (viewMode === "week") setCurrentDate((d) => dir === 1 ? addWeeks(d, 1) : subWeeks(d, 1));
    else setCurrentDate((d) => dir === 1 ? addMonths(d, 1) : subMonths(d, 1));
  };

  const goToday = () => setCurrentDate(new Date());

  const getBookingsForVehicle = (vehicleName: string) =>
    bookings.filter((b) => b.vehicleName === vehicleName);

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

  const isBookingVisible = (booking: RentalBooking) => {
    const bStart = parseISO(booking.startDate);
    const bEnd = parseISO(booking.endDate);
    return bEnd >= days[0] && bStart <= days[days.length - 1];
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

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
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

          <Button size="sm" className="h-8 gap-1" onClick={() => setAddDialogOpen(true)}>
            <Plus className="h-4 w-4" />
            Foglalás
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
        {/* Day headers */}
        <div className="flex border-b border-border sticky top-0 z-20 bg-card">
          <div className="w-52 min-w-[208px] shrink-0 px-3 py-2 bg-muted/50 border-r border-border">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Jármű</span>
          </div>
          <div className="flex-1 flex">
            {days.map((day) => (
              <div
                key={day.toISOString()}
                className={cn(
                  "flex-1 min-w-0 text-center py-2 border-r border-border last:border-r-0 transition-colors",
                  isToday(day) && "bg-accent/10"
                )}
              >
                <div className="text-[10px] uppercase text-muted-foreground font-medium">
                  {format(day, "EEE", { locale: hu })}
                </div>
                <div
                  className={cn(
                    "text-sm font-semibold mt-0.5 inline-flex items-center justify-center",
                    isToday(day)
                      ? "bg-accent text-accent-foreground rounded-full w-6 h-6 text-xs"
                      : "text-foreground"
                  )}
                >
                  {format(day, "d")}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Vehicle rows */}
        <div className="max-h-[600px] overflow-y-auto">
          <AnimatePresence>
            {filteredVehicles.map((vehicle, idx) => {
              const vehicleBookings = getBookingsForVehicle(vehicle.name).filter(isBookingVisible);
              const rowHeight = vehicleBookings.length > 1 ? 28 * vehicleBookings.length + 16 : 52;
              return (
                <motion.div
                  key={vehicle.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.02 }}
                  className={cn(
                    "flex border-b border-border last:border-b-0",
                    idx % 2 === 0 ? "bg-card" : "bg-muted/15"
                  )}
                >
                  {/* Vehicle name */}
                  <div className="w-52 min-w-[208px] shrink-0 px-3 py-2 border-r border-border flex flex-col justify-center">
                    <span className="text-[13px] font-medium text-foreground leading-tight truncate">
                      {vehicle.name}
                    </span>
                    <span className="text-[10px] text-muted-foreground mt-0.5">
                      {vehicle.plate} · {vehicle.category}
                    </span>
                  </div>

                  {/* Timeline */}
                  <div className="flex-1 relative" style={{ minHeight: rowHeight }}>
                    {/* Grid lines */}
                    <div className="absolute inset-0 flex pointer-events-none">
                      {days.map((day) => (
                        <div
                          key={day.toISOString()}
                          className={cn(
                            "flex-1 border-r border-border/40 last:border-r-0",
                            isToday(day) && "bg-accent/5"
                          )}
                        />
                      ))}
                    </div>

                    {/* Today line */}
                    {days.some((d) => isToday(d)) && (
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-accent z-10 opacity-60"
                        style={{
                          left: `${(differenceInDays(new Date(), days[0]) / days.length) * 100 + 100 / days.length / 2}%`,
                        }}
                      />
                    )}

                    {/* Booking bars - stacked if multiple */}
                    {vehicleBookings.map((booking, bIdx) => {
                      const barStyle = getBarStyle(booking);
                      const topOffset = vehicleBookings.length > 1 ? 6 + bIdx * 28 : 8;
                      return (
                        <Tooltip key={booking.id}>
                          <TooltipTrigger asChild>
                            <motion.div
                              initial={{ opacity: 0, scaleX: 0.85 }}
                              animate={{ opacity: 1, scaleX: 1 }}
                              className={cn(
                                "absolute rounded-md border cursor-pointer",
                                "flex items-center gap-1 px-2 overflow-hidden",
                                "hover:shadow-lg hover:brightness-110 transition-all",
                                "h-[24px]",
                                availabilityColors[booking.availability]
                              )}
                              style={{
                                left: barStyle.left,
                                width: barStyle.width,
                                top: topOffset,
                              }}
                              onClick={() => setSelectedBooking(booking)}
                            >
                              <span className="text-[10px] font-bold text-white truncate drop-shadow-sm">
                                {booking.vehicleName}
                              </span>
                              <span className="text-[10px] text-white/80 truncate drop-shadow-sm hidden sm:inline">
                                – {booking.customerName}
                              </span>
                            </motion.div>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="text-xs max-w-[220px]">
                            <div className="font-semibold">{booking.vehicleName}</div>
                            <div>{booking.customerName}</div>
                            <div className="text-muted-foreground">
                              {format(parseISO(booking.startDate), "MM.dd.")} – {format(parseISO(booking.endDate), "MM.dd.")}
                            </div>
                            <div className="flex items-center gap-1 mt-1">
                              <div className={cn("w-2 h-2 rounded-full", availabilityColors[booking.availability])} />
                              <span>{availabilityLabels[booking.availability]}</span>
                            </div>
                            {booking.notes && (
                              <div className="text-muted-foreground mt-1 italic">{booking.notes}</div>
                            )}
                          </TooltipContent>
                        </Tooltip>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 px-1">
        {Object.entries(availabilityLabels).map(([key, label]) => (
          <div key={key} className="flex items-center gap-1.5">
            <div className={cn("w-3.5 h-3.5 rounded-sm border", availabilityColors[key])} />
            <span className="text-xs text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Összes jármű", value: rentalVehicles.length, color: "text-foreground" },
          { label: "Aktív bérlés", value: bookings.filter((b) => b.status === "in-progress").length, color: "text-success" },
          { label: "Függő foglalás", value: bookings.filter((b) => b.status === "pending").length, color: "text-warning" },
          { label: "Megerősített", value: bookings.filter((b) => b.status === "confirmed").length, color: "text-info" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg border border-border bg-card p-3 text-center">
            <div className={cn("text-2xl font-bold", stat.color)}>{stat.value}</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      <AddBookingDialog open={addDialogOpen} onOpenChange={setAddDialogOpen} onAdd={handleAddBooking} />
      <BookingDetailPopover booking={selectedBooking} onClose={() => setSelectedBooking(null)} />
    </div>
  );
}
