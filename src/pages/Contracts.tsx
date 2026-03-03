import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Download, FileText } from "lucide-react";

const mockContracts = [
  { id: "SZ-2026-001", customer: "Nagy Anna", vehicle: "Knaus Sport 500 FDK", amount: "18 900 000 Ft", advance: "5 670 000 Ft", advanceStatus: "Beérkezett", status: "Aktív", date: "2026-02-26" },
  { id: "SZ-2026-002", customer: "Molnár Éva", vehicle: "Adria Matrix Plus 670 SL", amount: "35 800 000 Ft", advance: "10 740 000 Ft", advanceStatus: "Beérkezett", status: "Aktív", date: "2026-02-21" },
  { id: "SZ-2025-045", customer: "Horváth Gábor", vehicle: "Weinsberg 540 UE", amount: "16 500 000 Ft", advance: "4 950 000 Ft", advanceStatus: "Beérkezett", status: "Teljesítve", date: "2025-12-10" },
];

const statusColors: Record<string, string> = {
  "Aktív": "bg-success/10 text-success",
  "Teljesítve": "bg-muted text-muted-foreground",
};

const advanceColors: Record<string, string> = {
  "Beérkezett": "bg-success/10 text-success",
  "Várakozik": "bg-warning/10 text-warning",
  "Késedelmes": "bg-destructive/10 text-destructive",
};

export default function Contracts() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Szerződések</h1>
          <p className="text-sm text-muted-foreground mt-1">Elfogadott ajánlatokból generált szerződések</p>
        </div>
        <Button className="gap-2">
          <Plus size={16} />
          Új szerződés
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Szerződés</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Ügyfél</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Jármű</th>
                <th className="text-right p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Összeg</th>
                <th className="text-right p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Előleg (30%)</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Státusz</th>
                <th className="text-center p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Letöltés</th>
              </tr>
            </thead>
            <tbody>
              {mockContracts.map((c) => (
                <tr key={c.id} className="border-b border-border last:border-0 hover:bg-secondary/50 transition-colors">
                  <td className="p-4">
                    <p className="text-sm font-medium text-foreground">{c.id}</p>
                    <p className="text-xs text-muted-foreground">{c.date}</p>
                  </td>
                  <td className="p-4 text-sm text-foreground">{c.customer}</td>
                  <td className="p-4 text-sm text-muted-foreground">{c.vehicle}</td>
                  <td className="p-4 text-sm font-medium text-foreground text-right">{c.amount}</td>
                  <td className="p-4 text-right">
                    <p className="text-sm text-foreground">{c.advance}</p>
                    <Badge variant="secondary" className={`text-[10px] mt-1 ${advanceColors[c.advanceStatus]}`}>
                      {c.advanceStatus}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <Badge variant="secondary" className={`text-[10px] ${statusColors[c.status]}`}>{c.status}</Badge>
                  </td>
                  <td className="p-4 text-center">
                    <Button variant="ghost" size="icon" className="h-8 w-8" title="PDF letöltés">
                      <Download size={14} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
