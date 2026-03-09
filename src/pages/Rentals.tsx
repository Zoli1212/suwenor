import RentalCalendar from "@/components/rentals/RentalCalendar";

export default function Rentals() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Foglalások</h1>
        <p className="text-sm text-muted-foreground mt-1">Bérlési naptár és foglaláskezelés</p>
      </div>
      <RentalCalendar />
    </div>
  );
}
