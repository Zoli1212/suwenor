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
  isSameDay,
  isWithinInterval,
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

const statusColors: Record<string, string> = {
  confirmed: "bg-info/90 border-info",
  pending: "bg-warning/80 border-warning",
  "in-progress": "bg-success/90 border-success",
  completed: "bg-muted-foreground/40 border-muted-foreground/60",
  cancelled: "bg-destructive/60 border-destructive",
};

const statusLabels: Record<string, string> = {
  confirmed: "Megerősítve",
  pending: "Függőben",
  "in-progress": "Folyamatban",
  completed: "Befejezve",
  cancelled: "Lemondva",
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
      return eachDayOfInterval({
        start: subDays(currentDate, 1),
        end: addDays(currentDate, 5),
      });
    }
    if (viewMode === "week") {
      const start = startOfWeek(currentDate, { weekStartsOn: 1 });
      const end = endOfWeek(currentDate, { weekStartsOn: 1 });
      return eachDayOfInterval({ start, end });
    }
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    return eachDayOfInterval({ start, end });
  }, [viewMode, currentDate]);

  const filteredVehicles = useMemo(
    () =>
      filterCategory === "all"
        ? rentalVehicles
        : rentalVehicles.filter((v) => v.category === filterCategory),
    [filterCategory]
  );

  const navigate = (dir: -1 | 1) => {
    if (viewMode === "day") setCurrentDate((d) => (dir === 1 ? addDays(d, 1) : subDays(d, 1)));
    else if (viewMode === "week") setCurrentDate((d) => (dir === 1 ? addWeeks(d, 1) : subWeeks(d, 1)));
    else setCurrentDate((d) => (dir === 1 ? addMonths(d, 1) : subMonths(d, 1)));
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

    const left = (startOffset / totalDays) * 100;
    const width = (duration / totalDays) * 100;

    return { left: `${left}%`, width: `${width}%` };
  };

  const isBookingVisible = (booking: RentalBooking) => {
    const bStart = parseISO(booking.startDate);
    const bEnd = parseISO(booking.endDate);
    const rangeStart = days[0];
    const rangeEnd = days[days.length - 1];
    return bEnd >= rangeStart && bStart <= rangeEnd;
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
          {/* Category filter */}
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
          {/* Navigation */}
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => navigate(-1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="text-xs h-8 px-2" onClick={goToday}>
              Ma
            </Button>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => navigate(1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <span className="text-sm font-semibold text-foreground min-w-[160px] text-center">
            {headerLabel}
          </span>

          {/* View mode */}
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
        <div className="flex border-b border-border">
          <div className="w-48 min-w-[192px] shrink-0 px-3 py-2 bg-muted/50 border-r border-border">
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
        <AnimatePresence>
          {filteredVehicles.map((vehicle, idx) => {
            const vehicleBookings = getBookingsForVehicle(vehicle.name).filter(isBookingVisible);
            return (
              <motion.div
                key={vehicle.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className={cn(
                  "flex border-b border-border last:border-b-0 group",
                  idx % 2 === 0 ? "bg-card" : "bg-muted/20"
                )}
              >
                {/* Vehicle name */}
                <div className="w-48 min-w-[192px] shrink-0 px-3 py-3 border-r border-border flex flex-col justify-center">
                  <span className="text-sm font-medium text-foreground leading-tight truncate">
                    {vehicle.name}
                  </span>
                  <span className="text-[10px] text-muted-foreground mt-0.5">
                    {vehicle.plate} · {vehicle.category}
                  </span>
                </div>

                {/* Timeline */}
                <div className="flex-1 relative" style={{ minHeight: 52 }}>
                  {/* Grid lines */}
                  <div className="absolute inset-0 flex pointer-events-none">
                    {days.map((day) => (
                      <div
                        key={day.toISOString()}
                        className={cn(
                          "flex-1 border-r border-border/50 last:border-r-0",
                          isToday(day) && "bg-accent/5"
                        )}
                      />
                    ))}
                  </div>

                  {/* Today line */}
                  {days.some((d) => isToday(d)) && (
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-accent z-10"
                      style={{
                        left: `${((differenceInDays(new Date(), days[0])) / days.length) * 100 + 100 / days.length / 2}%`,
                      }}
                    />
                  )}

                  {/* Booking bars */}
                  {vehicleBookings.map((booking) => {
                    const barStyle = getBarStyle(booking);
                    return (
                      <Tooltip key={booking.id}>
                        <TooltipTrigger asChild>
                          <motion.div
                            layoutId={booking.id}
                            initial={{ opacity: 0, scaleX: 0.8 }}
                            animate={{ opacity: 1, scaleX: 1 }}
                            className={cn(
                              "absolute top-2 bottom-2 rounded-md border cursor-pointer",
                              "flex items-center px-2 overflow-hidden",
                              "hover:shadow-md hover:brightness-110 transition-all",
                              statusColors[booking.status]
                            )}
                            style={{
                              left: barStyle.left,
                              width: barStyle.width,
                            }}
                            onClick={() => setSelectedBooking(booking)}
                          >
                            <span className="text-[11px] font-medium text-white truncate drop-shadow-sm">
                              {booking.customerName}
                            </span>
                          </motion.div>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-xs">
                          <div className="font-semibold">{booking.customerName}</div>
                          <div className="text-muted-foreground">
                            {format(parseISO(booking.startDate), "MM.dd.")} – {format(parseISO(booking.endDate), "MM.dd.")}
                          </div>
                          <Badge variant="outline" className="mt-1 text-[10px]">
                            {statusLabels[booking.status]}
                          </Badge>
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

      {/* Legend */}
      <div className="flex flex-wrap gap-3 px-1">
        {Object.entries(statusLabels).map(([key, label]) => (
          <div key={key} className="flex items-center gap-1.5">
            <div className={cn("w-3 h-3 rounded-sm", statusColors[key])} />
            <span className="text-[11px] text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Összes jármű", value: rentalVehicles.length, color: "text-foreground" },
          { label: "Aktív bérlés", value: bookings.filter((b) => b.status === "in-progress").length, color: "text-success" },
          { label: "Jövőbeni foglalás", value: bookings.filter((b) => b.status === "confirmed" || b.status === "pending").length, color: "text-info" },
          { label: "Szabad most", value: rentalVehicles.length - bookings.filter((b) => b.status === "in-progress").length, color: "text-accent" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg border border-border bg-card p-3 text-center">
            <div className={cn("text-2xl font-bold", stat.color)}>{stat.value}</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      <AddBookingDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        onAdd={handleAddBooking}
      />

      <BookingDetailPopover
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
      />
    </div>
  );
}
