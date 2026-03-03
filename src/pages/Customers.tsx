import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Phone, Mail, Building2, User } from "lucide-react";

type Customer = {
  id: number;
  name: string;
  type: "magánszemély" | "cég";
  email: string;
  phone: string;
  status: string;
  lastContact: string;
  deals: number;
};

const mockCustomers: Customer[] = [
  { id: 1, name: "Kovács József", type: "magánszemély", email: "kovacs.j@email.hu", phone: "+36 30 123 4567", status: "Aktív ajánlat", lastContact: "2026-03-01", deals: 2 },
  { id: 2, name: "ABC Kft.", type: "cég", email: "info@abc.hu", phone: "+36 1 234 5678", status: "Szerződés alatt", lastContact: "2026-02-28", deals: 1 },
  { id: 3, name: "Nagy Anna", type: "magánszemély", email: "nagy.anna@email.hu", phone: "+36 70 987 6543", status: "Érdeklődő", lastContact: "2026-02-25", deals: 0 },
  { id: 4, name: "Szabó Péter", type: "magánszemély", email: "szabo.p@email.hu", phone: "+36 20 555 1234", status: "Átadás folyamatban", lastContact: "2026-03-02", deals: 3 },
  { id: 5, name: "Lakóautó Center Bt.", type: "cég", email: "center@lakoauto.hu", phone: "+36 1 555 9999", status: "Érdeklődő", lastContact: "2026-02-20", deals: 0 },
  { id: 6, name: "Tóth Béla", type: "magánszemély", email: "toth.bela@email.hu", phone: "+36 30 444 7777", status: "Aktív ajánlat", lastContact: "2026-03-03", deals: 1 },
];

const statusColors: Record<string, string> = {
  "Érdeklődő": "bg-info/10 text-info",
  "Aktív ajánlat": "bg-accent/10 text-accent-foreground",
  "Szerződés alatt": "bg-warning/10 text-warning",
  "Átadás folyamatban": "bg-success/10 text-success",
};

export default function Customers() {
  const [search, setSearch] = useState("");
  const filtered = mockCustomers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Ügyfelek / CRM</h1>
          <p className="text-sm text-muted-foreground mt-1">{mockCustomers.length} ügyfél a rendszerben</p>
        </div>
        <Button className="gap-2">
          <Plus size={16} />
          Új ügyfél
        </Button>
      </div>

      {/* Pipeline summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {["Érdeklődő", "Aktív ajánlat", "Szerződés alatt", "Átadás folyamatban"].map((stage) => {
          const count = mockCustomers.filter((c) => c.status === stage).length;
          return (
            <Card key={stage} className="card-hover cursor-pointer">
              <CardContent className="py-3 px-4">
                <p className="text-xs text-muted-foreground">{stage}</p>
                <p className="text-xl font-bold text-foreground mt-1">{count}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Ügyfél keresése..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Customer list */}
      <Card>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Ügyfél</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Elérhetőség</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Státusz</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Utolsó kapcsolat</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Ügyletek</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((customer) => (
                <tr key={customer.id} className="border-b border-border last:border-0 hover:bg-secondary/50 transition-colors cursor-pointer">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        {customer.type === "cég" ? (
                          <Building2 size={14} className="text-primary" />
                        ) : (
                          <User size={14} className="text-primary" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{customer.name}</p>
                        <p className="text-xs text-muted-foreground">{customer.type}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Mail size={12} /> {customer.email}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Phone size={12} /> {customer.phone}
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <Badge variant="secondary" className={`text-[10px] ${statusColors[customer.status] || ""}`}>
                      {customer.status}
                    </Badge>
                  </td>
                  <td className="p-4 text-sm text-muted-foreground">{customer.lastContact}</td>
                  <td className="p-4 text-sm font-medium text-foreground">{customer.deals}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
