import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle2, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type Change = {
  id: number;
  title: string;
  description: string;
  source: string;
  customer: string;
  vehicle: string;
  impact: ("Munkalap" | "Alkatrész" | "Határidő" | "Ár")[];
  severity: "Kritikus" | "Fontos" | "Normál";
  status: "Nyitott" | "Folyamatban" | "Megoldva";
  date: string;
};

const mockChanges: Change[] = [
  {
    id: 1,
    title: "Kárpit szín eltérés – szerződés vs. megrendelés",
    description: "Az ügyfél szerződésben 'Manhattan szürke' szerepel, a gyári megrendelésen 'Palermo bézs' lett leadva.",
    source: "Rendszer (automatikus ellenőrzés)",
    customer: "Tóth Béla",
    vehicle: "Weinsberg CaraCompact 600 MEG",
    impact: ["Munkalap", "Határidő"],
    severity: "Kritikus",
    status: "Nyitott",
    date: "2026-03-03",
  },
  {
    id: 2,
    title: "Extra napelem kérés – átadás előtt 3 nappal",
    description: "Ügyfél telefonon kérte plusz 100W napelem felszerelését. Készleten van, de munkaidő kérdéses.",
    source: "Szabó Péter (értékesítő)",
    customer: "Szabó Péter",
    vehicle: "Adria Compact Plus SL",
    impact: ["Munkalap", "Alkatrész", "Ár"],
    severity: "Fontos",
    status: "Folyamatban",
    date: "2026-03-02",
  },
  {
    id: 3,
    title: "Klíma kivágás méret módosítás",
    description: "Gyártó értesített hogy a 2026-os modellévtől a klíma kivágás mérete változott. Jelenlegi sablonok frissítendők.",
    source: "Gyártói értesítés",
    customer: "-",
    vehicle: "Knaus Sport 500 FDK (összes)",
    impact: ["Munkalap"],
    severity: "Normál",
    status: "Megoldva",
    date: "2026-02-28",
  },
];

const severityConfig: Record<string, { color: string; icon: typeof AlertTriangle }> = {
  "Kritikus": { color: "bg-destructive/10 text-destructive border-destructive/20", icon: AlertTriangle },
  "Fontos": { color: "bg-warning/10 text-warning border-warning/20", icon: Clock },
  "Normál": { color: "bg-info/10 text-info border-info/20", icon: CheckCircle2 },
};

const statusColors: Record<string, string> = {
  "Nyitott": "bg-destructive/10 text-destructive",
  "Folyamatban": "bg-warning/10 text-warning",
  "Megoldva": "bg-success/10 text-success",
};

const impactColors: Record<string, string> = {
  "Munkalap": "bg-info/10 text-info",
  "Alkatrész": "bg-accent/10 text-accent-foreground",
  "Határidő": "bg-destructive/10 text-destructive",
  "Ár": "bg-warning/10 text-warning",
};

export default function Changes() {
  const openCount = mockChanges.filter((c) => c.status !== "Megoldva").length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Változáskövetés</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {openCount} nyitott változás – semmi ne vesszen el
          </p>
        </div>
      </div>

      {/* Alert banner for critical */}
      {mockChanges.some((c) => c.severity === "Kritikus" && c.status === "Nyitott") && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-destructive/5 border border-destructive/20">
          <AlertTriangle size={20} className="text-destructive shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-destructive">Kritikus eltérés észlelve!</p>
            <p className="text-xs text-muted-foreground">Egy vagy több kritikus változás azonnali beavatkozást igényel.</p>
          </div>
          <Button variant="outline" size="sm" className="border-destructive/30 text-destructive hover:bg-destructive/10">
            Ugrás
          </Button>
        </div>
      )}

      {/* Changes list */}
      <div className="space-y-4">
        {mockChanges.map((change) => {
          const config = severityConfig[change.severity];
          const Icon = config.icon;

          return (
            <Card key={change.id} className={`border ${change.status === "Nyitott" && change.severity === "Kritikus" ? "border-destructive/30 shadow-md" : ""}`}>
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-lg shrink-0 ${config.color}`}>
                    <Icon size={18} />
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-foreground">{change.title}</h3>
                        <p className="text-xs text-muted-foreground mt-1">{change.description}</p>
                      </div>
                      <Badge variant="secondary" className={`text-[10px] shrink-0 ml-4 ${statusColors[change.status]}`}>
                        {change.status}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>Ügyfél: <strong className="text-foreground">{change.customer}</strong></span>
                      <span>Jármű: <strong className="text-foreground">{change.vehicle}</strong></span>
                      <span>{change.date}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground mr-1">Hatás:</span>
                      {change.impact.map((imp) => (
                        <Badge key={imp} variant="secondary" className={`text-[10px] ${impactColors[imp]}`}>
                          {imp} frissül
                        </Badge>
                      ))}
                    </div>

                    <p className="text-xs text-muted-foreground">Forrás: {change.source}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
