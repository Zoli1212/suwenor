import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Eye, Copy, FileSignature, MoreHorizontal } from "lucide-react";

type Quote = {
  id: string;
  customer: string;
  vehicle: string;
  total: string;
  margin: string;
  status: "Tervezet" | "Elküldve" | "Tárgyalás" | "Elfogadva" | "Elutasítva";
  version: number;
  date: string;
};

const mockQuotes: Quote[] = [
  { id: "AJ-2026-001", customer: "Kovács József", vehicle: "Adria Compact Plus SL", total: "28 500 000 Ft", margin: "12%", status: "Elküldve", version: 2, date: "2026-03-01" },
  { id: "AJ-2026-002", customer: "ABC Kft.", vehicle: "Knaus Sport 500 FDK", total: "19 200 000 Ft", margin: "15%", status: "Tárgyalás", version: 1, date: "2026-02-28" },
  { id: "AJ-2026-003", customer: "Nagy Anna", vehicle: "Knaus Sport 500 FDK", total: "18 900 000 Ft", margin: "14%", status: "Elfogadva", version: 3, date: "2026-02-25" },
  { id: "AJ-2026-004", customer: "Tóth Béla", vehicle: "Weinsberg CaraCompact 600 MEG", total: "22 100 000 Ft", margin: "11%", status: "Tervezet", version: 1, date: "2026-03-03" },
  { id: "AJ-2026-005", customer: "Molnár Éva", vehicle: "Adria Matrix Plus 670 SL", total: "35 800 000 Ft", margin: "13%", status: "Elfogadva", version: 2, date: "2026-02-20" },
];

const statusColors: Record<string, string> = {
  "Tervezet": "bg-muted text-muted-foreground",
  "Elküldve": "bg-info/10 text-info",
  "Tárgyalás": "bg-warning/10 text-warning",
  "Elfogadva": "bg-success/10 text-success",
  "Elutasítva": "bg-destructive/10 text-destructive",
};

export default function Quotes() {
  const [search, setSearch] = useState("");
  const filtered = mockQuotes.filter(
    (q) =>
      q.customer.toLowerCase().includes(search.toLowerCase()) ||
      q.id.toLowerCase().includes(search.toLowerCase()) ||
      q.vehicle.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Ajánlatok</h1>
          <p className="text-sm text-muted-foreground mt-1">Ajánlatok kezelése és nyomon követése</p>
        </div>
        <Button className="gap-2">
          <Plus size={16} />
          Új ajánlat
        </Button>
      </div>

      {/* Status summary */}
      <div className="flex gap-2 flex-wrap">
        {["Tervezet", "Elküldve", "Tárgyalás", "Elfogadva", "Elutasítva"].map((s) => {
          const count = mockQuotes.filter((q) => q.status === s).length;
          return (
            <Badge key={s} variant="outline" className="py-1.5 px-3 text-xs">
              {s}: {count}
            </Badge>
          );
        })}
      </div>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Ajánlat keresése..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      <Card>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Ajánlat</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Ügyfél</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Jármű</th>
                <th className="text-right p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Összeg</th>
                <th className="text-right p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Marzs</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Státusz</th>
                <th className="text-center p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Műveletek</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((quote) => (
                <tr key={quote.id} className="border-b border-border last:border-0 hover:bg-secondary/50 transition-colors">
                  <td className="p-4">
                    <p className="text-sm font-medium text-foreground">{quote.id}</p>
                    <p className="text-xs text-muted-foreground">v{quote.version} · {quote.date}</p>
                  </td>
                  <td className="p-4 text-sm text-foreground">{quote.customer}</td>
                  <td className="p-4 text-sm text-muted-foreground">{quote.vehicle}</td>
                  <td className="p-4 text-sm font-medium text-foreground text-right">{quote.total}</td>
                  <td className="p-4 text-sm text-muted-foreground text-right">{quote.margin}</td>
                  <td className="p-4">
                    <Badge variant="secondary" className={`text-[10px] ${statusColors[quote.status]}`}>
                      {quote.status}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" title="Megtekintés">
                        <Eye size={14} />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" title="Másolás">
                        <Copy size={14} />
                      </Button>
                      {quote.status === "Elfogadva" && (
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-success" title="Szerződés generálás">
                          <FileSignature size={14} />
                        </Button>
                      )}
                    </div>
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
