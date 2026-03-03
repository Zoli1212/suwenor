import { 
  TrendingUp, Users, FileText, ClipboardList, AlertTriangle, 
  ArrowUpRight, ArrowDownRight, Calendar, Clock
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const kpiCards = [
  { label: "Aktív ajánlatok", value: "23", change: "+3 e héten", trend: "up", icon: FileText },
  { label: "Ügyfelek", value: "187", change: "+12 e hónapban", trend: "up", icon: Users },
  { label: "Nyitott munkalapok", value: "8", change: "2 késésben", trend: "down", icon: ClipboardList },
  { label: "Havi árbevétel", value: "24.5M Ft", change: "+18% vs. előző hó", trend: "up", icon: TrendingUp },
];

const recentActivities = [
  { id: 1, type: "ajanlat", text: "Új ajánlat – Kovács József, Adria Compact Plus", time: "12 perce", status: "Ajánlat elküldve" },
  { id: 2, type: "valtozas", text: "Módosítás – Szabó Péter, extra napelem kérés", time: "43 perce", status: "Jóváhagyásra vár" },
  { id: 3, type: "szerzodes", text: "Szerződés aláírva – Nagy Anna, Knaus Sport 500", time: "2 órája", status: "Szerződés kész" },
  { id: 4, type: "munkalap", text: "Munkalap lezárva – #ML-2024-089, Weinsberg 600", time: "3 órája", status: "Kész" },
  { id: 5, type: "figyelmeztetes", text: "Eltérés: szerződés vs. megrendelés – Tóth Béla", time: "5 órája", status: "Vizsgálandó" },
];

const upcomingDeliveries = [
  { vehicle: "Adria Matrix Plus 670 SL", customer: "Kiss László", date: "2026-03-10", status: "Gyártásban" },
  { vehicle: "Knaus Sport 500 FDK", customer: "Molnár Éva", date: "2026-03-15", status: "Szállítás alatt" },
  { vehicle: "Weinsberg 600 MEG", customer: "Varga Tamás", date: "2026-03-22", status: "Gyártásban" },
];

function getStatusColor(status: string) {
  if (status.includes("Kész") || status.includes("aláírva")) return "bg-success/10 text-success";
  if (status.includes("vár") || status.includes("Vizsgálandó")) return "bg-warning/10 text-warning";
  if (status.includes("késés")) return "bg-destructive/10 text-destructive";
  return "bg-info/10 text-info";
}

export default function Dashboard() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Vezérlőpult</h1>
        <p className="text-sm text-muted-foreground mt-1">Jó reggelt! Itt az aktuális áttekintés.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => (
          <Card key={kpi.label} className="card-hover">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{kpi.label}</p>
                  <p className="text-2xl font-bold mt-1 text-foreground">{kpi.value}</p>
                  <div className="flex items-center gap-1 mt-1.5">
                    {kpi.trend === "up" ? (
                      <ArrowUpRight size={14} className="text-success" />
                    ) : (
                      <ArrowDownRight size={14} className="text-destructive" />
                    )}
                    <span className={`text-xs ${kpi.trend === "up" ? "text-success" : "text-destructive"}`}>
                      {kpi.change}
                    </span>
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-accent/10">
                  <kpi.icon size={20} className="text-accent" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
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
                    {activity.type === "figyelmeztetes" ? (
                      <AlertTriangle size={16} className="text-warning mt-0.5" />
                    ) : (
                      <div className="w-1.5 h-1.5 rounded-full bg-accent mt-2" />
                    )}
                    <div>
                      <p className="text-sm text-foreground">{activity.text}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{activity.time}</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className={`text-[10px] shrink-0 ${getStatusColor(activity.status)}`}>
                    {activity.status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Deliveries */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Calendar size={16} className="text-muted-foreground" />
              Közelgő érkezések
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcomingDeliveries.map((d, i) => (
              <div key={i} className="p-3 rounded-lg bg-secondary/50 space-y-1">
                <p className="text-sm font-medium text-foreground">{d.vehicle}</p>
                <p className="text-xs text-muted-foreground">{d.customer}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-muted-foreground">{d.date}</span>
                  <Badge variant="outline" className="text-[10px]">{d.status}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
