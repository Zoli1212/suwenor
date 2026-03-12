import { Card, CardContent } from "@/components/ui/card";
import { rentalVehicles } from "@/data/rentalMockData";

export default function Fleet() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Flotta</h1>
        <p className="text-sm text-muted-foreground mt-1">Járműpark kezelése és nyilvántartása</p>
      </div>

      <div className="grid gap-3">
        {rentalVehicles.map((v) => (
          <Card key={v.id}>
            <CardContent className="p-4 flex items-center gap-4">
              <img src={v.image} alt={v.name} className="w-10 h-10 object-contain" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{v.name}</p>
                <p className="text-xs text-muted-foreground">{v.plate} · {v.category} · {v.year}</p>
              </div>
              {v.hasIssue && (
                <span className="text-xs text-destructive font-medium">{v.issueNote}</span>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
