import { format, parseISO, differenceInDays } from "date-fns";
import { hu } from "date-fns/locale";
import { X, User, Calendar, Truck, FileText } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { RentalBooking } from "@/data/rentalMockData";

const statusLabels: Record<string, string> = {
  confirmed: "Megerősítve",
  pending: "Függőben",
  "in-progress": "Folyamatban",
  completed: "Befejezve",
  cancelled: "Lemondva",
};

const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  confirmed: "default",
  pending: "secondary",
  "in-progress": "default",
  completed: "outline",
  cancelled: "destructive",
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
            <Badge variant={statusVariant[booking.status]}>{statusLabels[booking.status]}</Badge>
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="flex items-start gap-2">
            <User className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <div className="text-sm font-medium text-foreground">{booking.customerName}</div>
              <div className="text-xs text-muted-foreground">Ügyfél</div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Truck className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <div className="text-sm font-medium text-foreground">{booking.vehicleName}</div>
              <div className="text-xs text-muted-foreground">{booking.vehicleCategory}</div>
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
