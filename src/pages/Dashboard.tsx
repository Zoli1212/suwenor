import { 
  TrendingUp, Users, FileText, ClipboardList, AlertTriangle, 
  ArrowUpRight, ArrowDownRight, Calendar, Clock
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { formatHuf } from "@/lib/formatCurrency";

function getStatusColor(status: string) {
  if (status.includes("Kész") || status.includes("aláírva") || status.includes("Elfogadva")) return "bg-success/10 text-success";
  if (status.includes("vár") || status.includes("Vizsgálandó") || status.includes("Tárgyalás")) return "bg-warning/10 text-warning";
  if (status.includes("késés") || status.includes("Kritikus")) return "bg-destructive/10 text-destructive";
  return "bg-info/10 text-info";
}

export default function Dashboard() {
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

  const kpiCards = [
    { label: "Aktív ajánlatok", value: String(activeQuotes), change: `${quotes.length} összesen`, trend: "up" as const, icon: FileText },
    { label: "Ügyfelek", value: String(customers.length), change: "a rendszerben", trend: "up" as const, icon: Users },
    { label: "Nyitott munkalapok", value: String(openWorkOrders), change: `${lateWorkOrders} késésben`, trend: lateWorkOrders > 0 ? "down" as const : "up" as const, icon: ClipboardList },
    { label: "Aktív szerződések értéke", value: formatHuf(monthlyRevenue), change: `${contracts.filter(c => c.status === "Aktív").length} aktív`, trend: "up" as const, icon: TrendingUp },
  ];

  // Build recent activities from real data
  const recentActivities = [
    ...quotes.slice(0, 2).map((q) => ({ id: `q-${q.id}`, text: `Ajánlat – ${q.customer_name}, ${q.vehicle}`, time: q.quote_date, status: q.status })),
    ...contracts.slice(0, 2).map((c) => ({ id: `c-${c.id}`, text: `Szerződés – ${c.customer_name}, ${c.vehicle}`, time: c.contract_date, status: c.status })),
    ...workOrders.slice(0, 2).map((w) => ({ id: `w-${w.id}`, text: `Munkalap – ${w.order_number}, ${w.vehicle}`, time: w.deadline || "", status: w.status })),
  ].slice(0, 5);

  const activeContracts = contracts.filter((c) => c.status === "Aktív");

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Vezérlőpult</h1>
        <p className="text-sm text-muted-foreground mt-1">Jó reggelt! Itt az aktuális áttekintés.</p>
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
              <Calendar size={16} className="text-muted-foreground" />
              Aktív szerződések
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeContracts.map((d) => (
              <div key={d.id} className="p-3 rounded-lg bg-secondary/50 space-y-1">
                <p className="text-sm font-medium text-foreground">{d.vehicle}</p>
                <p className="text-xs text-muted-foreground">{d.customer_name}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-muted-foreground">{formatHuf(d.amount)}</span>
                  <Badge variant="outline" className="text-[10px]">{d.advance_status}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
