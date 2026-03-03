import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Wrench, Clock, AlertCircle, CheckCircle2 } from "lucide-react";

type WorkOrder = {
  id: string;
  vehicle: string;
  customer: string;
  type: "Utólagos extrák" | "Szerviz" | "Átadás előkészítés" | "Garanciális";
  tasks: { name: string; hours: number; done: boolean }[];
  status: "Tervezve" | "Folyamatban" | "Vár alkatrészre" | "Kész";
  deadline: string;
  assignee: string;
};

const mockWorkOrders: WorkOrder[] = [
  {
    id: "ML-2026-090",
    vehicle: "Adria Compact Plus SL",
    customer: "Kovács József",
    type: "Utólagos extrák",
    tasks: [
      { name: "Napelem felszerelés", hours: 3, done: true },
      { name: "Hátsó kamera beszerelés", hours: 2, done: false },
      { name: "Kerékpártartó felszerelés", hours: 1.5, done: false },
    ],
    status: "Folyamatban",
    deadline: "2026-03-08",
    assignee: "Németh Zoltán",
  },
  {
    id: "ML-2026-091",
    vehicle: "Knaus Sport 500 FDK",
    customer: "Nagy Anna",
    type: "Átadás előkészítés",
    tasks: [
      { name: "Teljes átvizsgálás", hours: 2, done: false },
      { name: "Tisztítás, polírozás", hours: 3, done: false },
    ],
    status: "Tervezve",
    deadline: "2026-03-14",
    assignee: "Kiss Tamás",
  },
  {
    id: "ML-2026-088",
    vehicle: "Weinsberg 600 MEG",
    customer: "Lakóautó Center Bt.",
    type: "Szerviz",
    tasks: [
      { name: "Klíma javítás", hours: 4, done: true },
      { name: "Tömítés csere", hours: 2, done: true },
    ],
    status: "Vár alkatrészre",
    deadline: "2026-03-05",
    assignee: "Németh Zoltán",
  },
];

const statusConfig: Record<string, { color: string; icon: typeof Clock }> = {
  "Tervezve": { color: "bg-muted text-muted-foreground", icon: Clock },
  "Folyamatban": { color: "bg-info/10 text-info", icon: Wrench },
  "Vár alkatrészre": { color: "bg-warning/10 text-warning", icon: AlertCircle },
  "Kész": { color: "bg-success/10 text-success", icon: CheckCircle2 },
};

export default function WorkOrders() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Munkalapok</h1>
          <p className="text-sm text-muted-foreground mt-1">Műhely feladatok és munkalapok kezelése</p>
        </div>
        <Button className="gap-2">
          <Plus size={16} />
          Új munkalap
        </Button>
      </div>

      {/* Status overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Object.entries(statusConfig).map(([status, config]) => {
          const count = mockWorkOrders.filter((w) => w.status === status).length;
          const Icon = config.icon;
          return (
            <Card key={status} className="card-hover cursor-pointer">
              <CardContent className="py-3 px-4 flex items-center gap-3">
                <Icon size={18} className="text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">{status}</p>
                  <p className="text-xl font-bold text-foreground">{count}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Work order cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {mockWorkOrders.map((wo) => {
          const completedTasks = wo.tasks.filter((t) => t.done).length;
          const totalHours = wo.tasks.reduce((sum, t) => sum + t.hours, 0);
          const isOverdue = new Date(wo.deadline) < new Date() && wo.status !== "Kész";

          return (
            <Card key={wo.id} className="card-hover">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-sm font-semibold">{wo.id}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">{wo.vehicle}</p>
                  </div>
                  <Badge variant="secondary" className={`text-[10px] ${statusConfig[wo.status].color}`}>
                    {wo.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{wo.customer}</span>
                  <Badge variant="outline" className="text-[10px]">{wo.type}</Badge>
                </div>

                {/* Tasks */}
                <div className="space-y-1.5">
                  {wo.tasks.map((task, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${task.done ? "bg-success border-success" : "border-border"}`}>
                        {task.done && <CheckCircle2 size={10} className="text-success-foreground" />}
                      </div>
                      <span className={task.done ? "line-through text-muted-foreground" : "text-foreground"}>
                        {task.name}
                      </span>
                      <span className="ml-auto text-muted-foreground">{task.hours}ó</span>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {completedTasks}/{wo.tasks.length} feladat · {totalHours}ó
                  </span>
                  <span className={isOverdue ? "text-destructive font-medium" : "text-muted-foreground"}>
                    {isOverdue ? "⚠ " : ""}Határidő: {wo.deadline}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">Felelős: {wo.assignee}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
