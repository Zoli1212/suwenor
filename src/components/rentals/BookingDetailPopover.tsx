import { format, parseISO, differenceInDays } from "date-fns";
import { hu } from "date-fns/locale";
import { User, Calendar, Truck, FileText, Info, ClipboardList } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { RentalBooking } from "@/data/rentalMockData";

const availabilityLabels: Record<string, string> = {
  green: "Van csere + szabad jármű",
  orange: "OK, de nincs csere / feltételhez kötött",
  grey: "Előleg befizetése szükséges",
  red: "Nem elérhető",
};

const availabilityDots: Record<string, string> = {
  green: "bg-emerald-500",
  orange: "bg-amber-500",
  grey: "bg-slate-400",
  red: "bg-red-500",
};

const statusLabels: Record<string, string> = {
  confirmed: "Megerősítve",
  pending: "Függőben",
  "in-progress": "Folyamatban",
  completed: "Befejezve",
  cancelled: "Lemondva",
};

interface Props {
  booking: RentalBooking | null;
  onClose: () => void;
}

export default function BookingDetailPopover({ booking, onClose }: Props) {
  if (!booking) return null;
  const days = differenceInDays(parseISO(booking.endDate), parseISO(booking.startDate)) + 1;

  return (
    <Dialog open={!!booking} onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Foglalás részletei
            <Badge variant="secondary">{statusLabels[booking.status]}</Badge>
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="flex items-start gap-2">
            <Truck className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <div className="text-sm font-medium text-foreground">{booking.vehicleName}</div>
              <div className="text-xs text-muted-foreground">{booking.vehicleCategory}</div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <User className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <div className="text-sm font-medium text-foreground">{booking.customerName}</div>
              <div className="text-xs text-muted-foreground">Ügyfél</div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <div className="text-sm font-medium text-foreground">
                {format(parseISO(booking.startDate), "yyyy. MMM d.", { locale: hu })} – {format(parseISO(booking.endDate), "MMM d.", { locale: hu })}
              </div>
              <div className="text-xs text-muted-foreground">{days} nap</div>
            </div>
          </div>
          {booking.requirements && (
            <div className="flex items-start gap-2">
              <ClipboardList className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <div className="text-sm font-medium text-foreground">{booking.requirements}</div>
                <div className="text-xs text-muted-foreground">Követelmények</div>
              </div>
            </div>
          )}
          <div className="flex items-start gap-2">
            <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <div className="flex items-center gap-1.5">
              <div className={cn("w-2.5 h-2.5 rounded-full", availabilityDots[booking.availability])} />
              <span className="text-sm text-foreground">{availabilityLabels[booking.availability]}</span>
            </div>
          </div>
          {booking.notes && (
            <div className="flex items-start gap-2">
              <FileText className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <div className="text-sm text-foreground">{booking.notes}</div>
                <div className="text-xs text-muted-foreground">Megjegyzés</div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
