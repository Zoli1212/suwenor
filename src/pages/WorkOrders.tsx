import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Wrench, Clock, AlertCircle, CheckCircle2, Pencil, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

type Task = { name: string; hours: number; done: boolean };

const statusOptions = ["Tervezve", "Folyamatban", "Vár alkatrészre", "Kész"];
const typeOptions = ["Utólagos extrák", "Szerviz", "Átadás előkészítés", "Garanciális"];

const statusConfig: Record<string, { color: string; icon: typeof Clock }> = {
  "Tervezve": { color: "bg-muted text-muted-foreground", icon: Clock },
  "Folyamatban": { color: "bg-info/10 text-info", icon: Wrench },
  "Vár alkatrészre": { color: "bg-warning/10 text-warning", icon: AlertCircle },
  "Kész": { color: "bg-success/10 text-success", icon: CheckCircle2 },
};

const emptyForm = { order_number: "", vehicle: "", customer_name: "", type: "Szerviz", status: "Tervezve", deadline: "", assignee: "", tasks: [] as Task[] };

export default function WorkOrders() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(emptyForm);
  const qc = useQueryClient();

  const { data: workOrders = [], isLoading } = useQuery({
    queryKey: ["work_orders"],
    queryFn: async () => {
      const { data, error } = await supabase.from("work_orders").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const upsert = useMutation({
    mutationFn: async () => {
      const payload = { ...form, tasks: form.tasks as any, deadline: form.deadline || null };
      if (editing) {
        const { error } = await supabase.from("work_orders").update(payload).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("work_orders").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["work_orders"] }); toast.success(editing ? "Munkalap frissítve" : "Munkalap létrehozva"); closeDialog(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("work_orders").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["work_orders"] }); toast.success("Munkalap törölve"); },
    onError: (e: Error) => toast.error(e.message),
  });

  function openNew() { setEditing(null); setForm(emptyForm); setDialogOpen(true); }
  function openEdit(wo: any) {
    setEditing(wo);
    setForm({ order_number: wo.order_number, vehicle: wo.vehicle, customer_name: wo.customer_name, type: wo.type, status: wo.status, deadline: wo.deadline || "", assignee: wo.assignee, tasks: (wo.tasks as Task[]) || [] });
    setDialogOpen(true);
  }
  function closeDialog() { setDialogOpen(false); setEditing(null); }
  function addTask() { setForm({ ...form, tasks: [...form.tasks, { name: "", hours: 1, done: false }] }); }
  function updateTask(idx: number, field: keyof Task, value: any) {
    const tasks = [...form.tasks];
    tasks[idx] = { ...tasks[idx], [field]: value };
    setForm({ ...form, tasks });
  }
  function removeTask(idx: number) { setForm({ ...form, tasks: form.tasks.filter((_, i) => i !== idx) }); }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Munkalapok</h1>
          <p className="text-sm text-muted-foreground mt-1">Műhely feladatok és munkalapok kezelése</p>
        </div>
        <Button className="gap-2" onClick={openNew}><Plus size={16} />Új munkalap</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Object.entries(statusConfig).map(([status, config]) => {
          const count = workOrders.filter((w) => w.status === status).length;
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

      {isLoading ? <div className="p-8 text-center text-muted-foreground">Betöltés...</div> : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {workOrders.map((wo) => {
            const tasks = (wo.tasks as unknown as Task[]) || [];
            const completedTasks = tasks.filter((t) => t.done).length;
            const totalHours = tasks.reduce((sum, t) => sum + t.hours, 0);
            const isOverdue = wo.deadline && new Date(wo.deadline) < new Date() && wo.status !== "Kész";

            return (
              <Card key={wo.id} className="card-hover">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-sm font-semibold">{wo.order_number}</CardTitle>
                      <p className="text-xs text-muted-foreground mt-0.5">{wo.vehicle}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Badge variant="secondary" className={`text-[10px] ${statusConfig[wo.status]?.color || ""}`}>{wo.status}</Badge>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(wo)}><Pencil size={12} /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => remove.mutate(wo.id)}><Trash2 size={12} /></Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{wo.customer_name}</span>
                    <Badge variant="outline" className="text-[10px]">{wo.type}</Badge>
                  </div>
                  <div className="space-y-1.5">
                    {tasks.map((task, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs">
                        <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${task.done ? "bg-success border-success" : "border-border"}`}>
                          {task.done && <CheckCircle2 size={10} className="text-success-foreground" />}
                        </div>
                        <span className={task.done ? "line-through text-muted-foreground" : "text-foreground"}>{task.name}</span>
                        <span className="ml-auto text-muted-foreground">{task.hours}ó</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{completedTasks}/{tasks.length} feladat · {totalHours}ó</span>
                    <span className={isOverdue ? "text-destructive font-medium" : "text-muted-foreground"}>
                      {isOverdue ? "⚠ " : ""}Határidő: {wo.deadline || "-"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">Felelős: {wo.assignee}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Munkalap szerkesztése" : "Új munkalap"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Munkalap szám</Label><Input value={form.order_number} onChange={(e) => setForm({ ...form, order_number: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Felelős</Label><Input value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })} /></div>
            </div>
            <div className="space-y-1.5"><Label>Jármű</Label><Input value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Ügyfél</Label><Input value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Típus</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{typeOptions.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label>Státusz</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{statusOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5"><Label>Határidő</Label><Input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} /></div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Feladatok</Label>
                <Button type="button" variant="outline" size="sm" onClick={addTask}>+ Feladat</Button>
              </div>
              {form.tasks.map((task, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Input className="flex-1" placeholder="Feladat neve" value={task.name} onChange={(e) => updateTask(i, "name", e.target.value)} />
                  <Input className="w-16" type="number" placeholder="óra" value={task.hours} onChange={(e) => updateTask(i, "hours", Number(e.target.value))} />
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => removeTask(i)}><Trash2 size={14} /></Button>
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Mégse</Button>
            <Button onClick={() => upsert.mutate()} disabled={!form.order_number.trim()}>{editing ? "Mentés" : "Létrehozás"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
