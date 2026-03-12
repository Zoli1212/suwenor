import { useState } from "react";
import { 
  TrendingUp, Users, FileText, ClipboardList, 
  ArrowUpRight, ArrowDownRight, Calendar, Clock, Truck, ShoppingBag, Wrench, BarChart3, Package
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { formatHuf } from "@/lib/formatCurrency";

type ViewMode = "sales" | "admin" | "manager";

function getStatusColor(status: string) {
  if (status.includes("Kész") || status.includes("aláírva") || status.includes("Elfogadva")) return "bg-success/10 text-success";
  if (status.includes("vár") || status.includes("Vizsgálandó") || status.includes("Tárgyalás")) return "bg-warning/10 text-warning";
  if (status.includes("késés") || status.includes("Kritikus")) return "bg-destructive/10 text-destructive";
  return "bg-info/10 text-info";
}

export default function Dashboard() {
  const [viewMode, setViewMode] = useState<ViewMode>("admin");

  const { data: customers = [] } = useQuery({
    queryKey: ["customers"],
    queryFn: async () => { const { data } = await supabase.from("customers").select("*"); return data || []; },
  });
  const { data: quotes = [] } = useQuery({
    queryKey: ["quotes"],
    queryFn: async () => { const { data } = await supabase.from("quotes").select("*"); return data || []; },
  });
  const { data: workOrders = [] } = useQuery({
    queryKey: ["work_orders"],
    queryFn: async () => { const { data } = await supabase.from("work_orders").select("*"); return data || []; },
  });
  const { data: contracts = [] } = useQuery({
    queryKey: ["contracts"],
    queryFn: async () => { const { data } = await supabase.from("contracts").select("*"); return data || []; },
  });

  const activeQuotes = quotes.filter((q) => !["Elfogadva", "Elutasítva"].includes(q.status)).length;
  const openWorkOrders = workOrders.filter((w) => w.status !== "Kész").length;
  const lateWorkOrders = workOrders.filter((w) => w.deadline && new Date(w.deadline) < new Date() && w.status !== "Kész").length;
  const monthlyRevenue = contracts.filter((c) => c.status === "Aktív").reduce((sum, c) => sum + c.amount, 0);
  const activeContracts = contracts.filter((c) => c.status === "Aktív");
  const acceptedQuotes = quotes.filter((q) => q.status === "Elfogadva").length;
  const totalQuoteValue = quotes.reduce((sum, q) => sum + q.total_amount, 0);

  // KPI cards per view
  const kpiMap: Record<ViewMode, Array<{ label: string; value: string; change: string; trend: "up" | "down"; icon: any }>> = {
    sales: [
      { label: "Aktív ajánlatok", value: String(activeQuotes), change: `${quotes.length} összesen`, trend: "up", icon: FileText },
      { label: "Elfogadott ajánlatok", value: String(acceptedQuotes), change: "konverzió", trend: "up", icon: TrendingUp },
      { label: "Ügyfelek", value: String(customers.length), change: "a rendszerben", trend: "up", icon: Users },
      { label: "Ajánlatok értéke", value: formatHuf(totalQuoteValue), change: `${activeQuotes} nyitott`, trend: "up", icon: ShoppingBag },
    ],
    admin: [
      { label: "Aktív ajánlatok", value: String(activeQuotes), change: `${quotes.length} összesen`, trend: "up", icon: FileText },
      { label: "Ügyfelek", value: String(customers.length), change: "a rendszerben", trend: "up", icon: Users },
      { label: "Nyitott munkalapok", value: String(openWorkOrders), change: `${lateWorkOrders} késésben`, trend: lateWorkOrders > 0 ? "down" : "up", icon: ClipboardList },
      { label: "Aktív szerződések értéke", value: formatHuf(monthlyRevenue), change: `${activeContracts.length} aktív`, trend: "up", icon: TrendingUp },
    ],
    manager: [
      { label: "Összbevétel (aktív)", value: formatHuf(monthlyRevenue), change: `${activeContracts.length} szerződés`, trend: "up", icon: BarChart3 },
      { label: "Nyitott munkalapok", value: String(openWorkOrders), change: `${lateWorkOrders} késésben`, trend: lateWorkOrders > 0 ? "down" : "up", icon: Wrench },
      { label: "Flotta kihasználtság", value: `${activeContracts.length} aktív`, change: "bérlés + értékesítés", trend: "up", icon: Truck },
      { label: "Ügyfélszám", value: String(customers.length), change: `${quotes.length} ajánlat`, trend: "up", icon: Users },
    ],
  };

  const kpiCards = kpiMap[viewMode];

  // Recent activities per view
  const recentActivitiesMap: Record<ViewMode, typeof recentAll> = (() => {
    const recentAll = [
      ...quotes.slice(0, 3).map((q) => ({ id: `q-${q.id}`, text: `Ajánlat – ${q.customer_name}, ${q.vehicle}`, time: q.quote_date, status: q.status })),
      ...contracts.slice(0, 3).map((c) => ({ id: `c-${c.id}`, text: `Szerződés – ${c.customer_name}, ${c.vehicle}`, time: c.contract_date, status: c.status })),
      ...workOrders.slice(0, 3).map((w) => ({ id: `w-${w.id}`, text: `Munkalap – ${w.order_number}, ${w.vehicle}`, time: w.deadline || "", status: w.status })),
    ];
    return {
      sales: [
        ...quotes.slice(0, 3).map((q) => ({ id: `q-${q.id}`, text: `Ajánlat – ${q.customer_name}, ${q.vehicle}`, time: q.quote_date, status: q.status })),
        ...contracts.slice(0, 2).map((c) => ({ id: `c-${c.id}`, text: `Szerződés – ${c.customer_name}, ${c.vehicle}`, time: c.contract_date, status: c.status })),
      ].slice(0, 5),
      admin: recentAll.slice(0, 5),
      manager: [
        ...workOrders.slice(0, 2).map((w) => ({ id: `w-${w.id}`, text: `Munkalap – ${w.order_number}, ${w.vehicle}`, time: w.deadline || "", status: w.status })),
        ...contracts.slice(0, 2).map((c) => ({ id: `c-${c.id}`, text: `Szerződés – ${c.customer_name}, ${c.vehicle}`, time: c.contract_date, status: c.status })),
        ...quotes.slice(0, 1).map((q) => ({ id: `q-${q.id}`, text: `Ajánlat – ${q.customer_name}, ${q.vehicle}`, time: q.quote_date, status: q.status })),
      ].slice(0, 5),
    };
  })();

  const recentActivities = recentActivitiesMap[viewMode];

  // Side panel per view
  const sidePanelConfig: Record<ViewMode, { title: string; icon: any }> = {
    sales: { title: "Legutóbbi ajánlatok", icon: FileText },
    admin: { title: "Aktív szerződések", icon: Calendar },
    manager: { title: "Késésben lévő munkalapok", icon: Wrench },
  };

  const sidePanelItems = (() => {
    switch (viewMode) {
      case "sales":
        return quotes.slice(0, 4).map((q) => ({
          id: q.id,
          line1: q.vehicle,
          line2: q.customer_name,
          value: formatHuf(q.total_amount),
          badge: q.status,
        }));
      case "admin":
        return activeContracts.slice(0, 4).map((d) => ({
          id: d.id,
          line1: d.vehicle,
          line2: d.customer_name,
          value: formatHuf(d.amount),
          badge: d.advance_status,
        }));
      case "manager":
        return workOrders.filter((w) => w.status !== "Kész").slice(0, 4).map((w) => ({
          id: w.id,
          line1: `${w.order_number} – ${w.vehicle}`,
          line2: w.assignee,
          value: w.deadline || "–",
          badge: w.status,
        }));
    }
  })();

  const viewLabels: Record<ViewMode, string> = {
    sales: "Értékesítő",
    admin: "Admin",
    manager: "Menedzser",
  };

  const greetings: Record<ViewMode, string> = {
    sales: "Értékesítési áttekintés – ajánlatok és ügyfelek.",
    admin: "Teljes rendszer áttekintés.",
    manager: "Üzleti és operatív mutatók.",
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Vezérlőpult</h1>
          <p className="text-sm text-muted-foreground mt-1">{greetings[viewMode]}</p>
        </div>
        <Select value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="sales">🛒 Értékesítő nézet</SelectItem>
            <SelectItem value="admin">🔧 Admin nézet</SelectItem>
            <SelectItem value="manager">📊 Menedzser nézet</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => (
          <Card key={kpi.label} className="card-hover">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{kpi.label}</p>
                  <p className="text-2xl font-bold mt-1 text-foreground">{kpi.value}</p>
                  <div className="flex items-center gap-1 mt-1.5">
                    {kpi.trend === "up" ? <ArrowUpRight size={14} className="text-success" /> : <ArrowDownRight size={14} className="text-destructive" />}
                    <span className={`text-xs ${kpi.trend === "up" ? "text-success" : "text-destructive"}`}>{kpi.change}</span>
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-accent/10"><kpi.icon size={20} className="text-accent" /></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Clock size={16} className="text-muted-foreground" />
                Legutóbbi tevékenységek
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentActivities.length === 0 && (
                <p className="text-sm text-muted-foreground py-4 text-center">Nincs megjeleníthető tevékenység.</p>
              )}
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start justify-between py-2 border-b border-border last:border-0">
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent mt-2" />
                    <div>
                      <p className="text-sm text-foreground">{activity.text}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{activity.time}</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className={`text-[10px] shrink-0 ${getStatusColor(activity.status)}`}>{activity.status}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              {(() => { const Icon = sidePanelConfig[viewMode].icon; return <Icon size={16} className="text-muted-foreground" />; })()}
              {sidePanelConfig[viewMode].title}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {sidePanelItems.length === 0 && (
              <p className="text-sm text-muted-foreground py-4 text-center">Nincs megjeleníthető elem.</p>
            )}
            {sidePanelItems.map((item) => (
              <div key={item.id} className="p-3 rounded-lg bg-secondary/50 space-y-1">
                <p className="text-sm font-medium text-foreground">{item.line1}</p>
                <p className="text-xs text-muted-foreground">{item.line2}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-muted-foreground">{item.value}</span>
                  <Badge variant="outline" className="text-[10px]">{item.badge}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
