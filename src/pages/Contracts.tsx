import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Pencil, Trash2, Check } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { formatHuf } from "@/lib/formatCurrency";

const statusOptions = ["Aktív", "Teljesítve"];
const advanceStatusOptions = ["Beérkezett", "Várakozik", "Késedelmes"];

const statusColors: Record<string, string> = { "Aktív": "bg-success/10 text-success", "Teljesítve": "bg-muted text-muted-foreground" };
const advanceColors: Record<string, string> = { "Beérkezett": "bg-success/10 text-success", "Várakozik": "bg-warning/10 text-warning", "Késedelmes": "bg-destructive/10 text-destructive" };

const emptyForm = { contract_number: "", customer_name: "", vehicle: "", amount: 0, advance: 0, advance_status: "Várakozik", status: "Aktív", contract_date: new Date().toISOString().slice(0, 10) };

export default function Contracts() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(emptyForm);
  const qc = useQueryClient();

  const { data: contracts = [], isLoading } = useQuery({
    queryKey: ["contracts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("contracts").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const upsert = useMutation({
    mutationFn: async () => {
      if (editing) {
        const { error } = await supabase.from("contracts").update(form).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("contracts").insert(form);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["contracts"] }); toast.success(editing ? "Szerződés frissítve" : "Szerződés létrehozva"); closeDialog(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("contracts").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["contracts"] }); toast.success("Szerződés törölve"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const markAdvancePaid = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("contracts").update({ advance_status: "Beérkezett" }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["contracts"] }); toast.success("Előleg beérkezettként jelölve"); },
    onError: (e: Error) => toast.error(e.message),
  });

  function openNew() { setEditing(null); setForm(emptyForm); setDialogOpen(true); }
  function openEdit(c: any) { setEditing(c); setForm({ contract_number: c.contract_number, customer_name: c.customer_name, vehicle: c.vehicle, amount: c.amount, advance: c.advance, advance_status: c.advance_status, status: c.status, contract_date: c.contract_date }); setDialogOpen(true); }
  function closeDialog() { setDialogOpen(false); setEditing(null); }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Szerződések</h1>
          <p className="text-sm text-muted-foreground mt-1">Elfogadott ajánlatokból generált szerződések</p>
        </div>
        <Button className="gap-2" onClick={openNew}><Plus size={16} />Új szerződés</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? <div className="p-8 text-center text-muted-foreground">Betöltés...</div> : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Szerződés</th>
                  <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Ügyfél</th>
                  <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Jármű</th>
                  <th className="text-right p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Összeg</th>
                  <th className="text-right p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Előleg</th>
                  <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Státusz</th>
                  <th className="text-center p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Műveletek</th>
                </tr>
              </thead>
              <tbody>
                {contracts.map((c) => (
                  <tr key={c.id} className="border-b border-border last:border-0 hover:bg-secondary/50 transition-colors">
                    <td className="p-4">
                      <p className="text-sm font-medium text-foreground">{c.contract_number}</p>
                      <p className="text-xs text-muted-foreground">{c.contract_date}</p>
                    </td>
                    <td className="p-4 text-sm text-foreground">{c.customer_name}</td>
                    <td className="p-4 text-sm text-muted-foreground">{c.vehicle}</td>
                    <td className="p-4 text-sm font-medium text-foreground text-right">{formatHuf(c.amount)}</td>
                    <td className="p-4 text-right">
                      <p className="text-sm text-foreground">{formatHuf(c.advance)}</p>
                      <Badge variant="secondary" className={`text-[10px] mt-1 ${advanceColors[c.advance_status]}`}>{c.advance_status}</Badge>
                    </td>
                    <td className="p-4"><Badge variant="secondary" className={`text-[10px] ${statusColors[c.status]}`}>{c.status}</Badge></td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-1">
                        {c.advance_status === "Várakozik" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-success"
                            title="Előleg beérkezett"
                            onClick={() => markAdvancePaid.mutate(c.id)}
                          >
                            <Check size={14} />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(c)}><Pencil size={14} /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => remove.mutate(c.id)}><Trash2 size={14} /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Szerződés szerkesztése" : "Új szerződés"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5"><Label>Szerződés szám</Label><Input value={form.contract_number} onChange={(e) => setForm({ ...form, contract_number: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Ügyfél</Label><Input value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Jármű</Label><Input value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Összeg (Ft)</Label><Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} /></div>
              <div className="space-y-1.5"><Label>Előleg (Ft)</Label><Input type="number" value={form.advance} onChange={(e) => setForm({ ...form, advance: Number(e.target.value) })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Előleg státusz</Label>
                <Select value={form.advance_status} onValueChange={(v) => setForm({ ...form, advance_status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{advanceStatusOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label>Státusz</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{statusOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5"><Label>Dátum</Label><Input type="date" value={form.contract_date} onChange={(e) => setForm({ ...form, contract_date: e.target.value })} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Mégse</Button>
            <Button onClick={() => upsert.mutate()} disabled={!form.contract_number.trim() || !form.customer_name.trim()}>{editing ? "Mentés" : "Létrehozás"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
