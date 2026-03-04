import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AlertTriangle, CheckCircle2, Clock, Plus, Pencil, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const severityOptions = ["Kritikus", "Fontos", "Normál"];
const statusOptions = ["Nyitott", "Folyamatban", "Megoldva"];
const impactOptions = ["Munkalap", "Alkatrész", "Határidő", "Ár"];

const severityConfig: Record<string, { color: string; icon: typeof AlertTriangle }> = {
  "Kritikus": { color: "bg-destructive/10 text-destructive border-destructive/20", icon: AlertTriangle },
  "Fontos": { color: "bg-warning/10 text-warning border-warning/20", icon: Clock },
  "Normál": { color: "bg-info/10 text-info border-info/20", icon: CheckCircle2 },
};
const statusColors: Record<string, string> = { "Nyitott": "bg-destructive/10 text-destructive", "Folyamatban": "bg-warning/10 text-warning", "Megoldva": "bg-success/10 text-success" };
const impactColors: Record<string, string> = { "Munkalap": "bg-info/10 text-info", "Alkatrész": "bg-accent/10 text-accent-foreground", "Határidő": "bg-destructive/10 text-destructive", "Ár": "bg-warning/10 text-warning" };

const emptyForm = { title: "", description: "", source: "", customer_name: "-", vehicle: "", impact: [] as string[], severity: "Normál", status: "Nyitott", change_date: new Date().toISOString().slice(0, 10) };

export default function Changes() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(emptyForm);
  const qc = useQueryClient();

  const { data: changes = [], isLoading } = useQuery({
    queryKey: ["changes"],
    queryFn: async () => {
      const { data, error } = await supabase.from("changes").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const upsert = useMutation({
    mutationFn: async () => {
      if (editing) {
        const { error } = await supabase.from("changes").update(form).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("changes").insert(form);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["changes"] }); toast.success(editing ? "Változás frissítve" : "Változás rögzítve"); closeDialog(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("changes").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["changes"] }); toast.success("Változás törölve"); },
    onError: (e: Error) => toast.error(e.message),
  });

  function openNew() { setEditing(null); setForm(emptyForm); setDialogOpen(true); }
  function openEdit(c: any) { setEditing(c); setForm({ title: c.title, description: c.description, source: c.source, customer_name: c.customer_name, vehicle: c.vehicle, impact: c.impact || [], severity: c.severity, status: c.status, change_date: c.change_date }); setDialogOpen(true); }
  function closeDialog() { setDialogOpen(false); setEditing(null); }
  function toggleImpact(imp: string) {
    setForm({ ...form, impact: form.impact.includes(imp) ? form.impact.filter((i) => i !== imp) : [...form.impact, imp] });
  }

  const openCount = changes.filter((c) => c.status !== "Megoldva").length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Változáskövetés</h1>
          <p className="text-sm text-muted-foreground mt-1">{openCount} nyitott változás – semmi ne vesszen el</p>
        </div>
        <Button className="gap-2" onClick={openNew}><Plus size={16} />Új változás</Button>
      </div>

      {changes.some((c) => c.severity === "Kritikus" && c.status === "Nyitott") && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-destructive/5 border border-destructive/20">
          <AlertTriangle size={20} className="text-destructive shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-destructive">Kritikus eltérés észlelve!</p>
            <p className="text-xs text-muted-foreground">Egy vagy több kritikus változás azonnali beavatkozást igényel.</p>
          </div>
        </div>
      )}

      {isLoading ? <div className="p-8 text-center text-muted-foreground">Betöltés...</div> : (
        <div className="space-y-4">
          {changes.map((change) => {
            const config = severityConfig[change.severity] || severityConfig["Normál"];
            const Icon = config.icon;
            return (
              <Card key={change.id} className={`border ${change.status === "Nyitott" && change.severity === "Kritikus" ? "border-destructive/30 shadow-md" : ""}`}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className={`p-2 rounded-lg shrink-0 ${config.color}`}><Icon size={18} /></div>
                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-sm font-semibold text-foreground">{change.title}</h3>
                          <p className="text-xs text-muted-foreground mt-1">{change.description}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0 ml-4">
                          <Badge variant="secondary" className={`text-[10px] ${statusColors[change.status]}`}>{change.status}</Badge>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(change)}><Pencil size={12} /></Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => remove.mutate(change.id)}><Trash2 size={12} /></Button>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>Ügyfél: <strong className="text-foreground">{change.customer_name}</strong></span>
                        <span>Jármű: <strong className="text-foreground">{change.vehicle}</strong></span>
                        <span>{change.change_date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground mr-1">Hatás:</span>
                        {(change.impact || []).map((imp) => (
                          <Badge key={imp} variant="secondary" className={`text-[10px] ${impactColors[imp] || ""}`}>{imp} frissül</Badge>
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
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Változás szerkesztése" : "Új változás rögzítése"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto">
            <div className="space-y-1.5"><Label>Cím</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Leírás</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Ügyfél</Label><Input value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Jármű</Label><Input value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} /></div>
            </div>
            <div className="space-y-1.5"><Label>Forrás</Label><Input value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Súlyosság</Label>
                <Select value={form.severity} onValueChange={(v) => setForm({ ...form, severity: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{severityOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label>Státusz</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{statusOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Hatás területek</Label>
              <div className="flex gap-3 flex-wrap">
                {impactOptions.map((imp) => (
                  <label key={imp} className="flex items-center gap-1.5 text-sm cursor-pointer">
                    <Checkbox checked={form.impact.includes(imp)} onCheckedChange={() => toggleImpact(imp)} />
                    {imp}
                  </label>
                ))}
              </div>
            </div>
            <div className="space-y-1.5"><Label>Dátum</Label><Input type="date" value={form.change_date} onChange={(e) => setForm({ ...form, change_date: e.target.value })} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Mégse</Button>
            <Button onClick={() => upsert.mutate()} disabled={!form.title.trim()}>{editing ? "Mentés" : "Rögzítés"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
