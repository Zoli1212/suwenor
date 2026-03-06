import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Search, Pencil, Trash2, FileText } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { formatHuf } from "@/lib/formatCurrency";
import ContractGenerateDialog from "@/components/sales/ContractGenerateDialog";

const statusOptions = ["Tervezet", "Elküldve", "Tárgyalás", "Elfogadva", "Elutasítva"];
const statusColors: Record<string, string> = {
  "Tervezet": "bg-muted text-muted-foreground",
  "Elküldve": "bg-info/10 text-info",
  "Tárgyalás": "bg-warning/10 text-warning",
  "Elfogadva": "bg-success/10 text-success",
  "Elutasítva": "bg-destructive/10 text-destructive",
};

const emptyForm = { quote_number: "", customer_name: "", vehicle: "", total_amount: 0, margin_percent: 0, status: "Tervezet", version: 1, quote_date: new Date().toISOString().slice(0, 10) };

export default function Quotes() {
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(emptyForm);
  const [contractDialogOpen, setContractDialogOpen] = useState(false);
  const [selectedQuoteForContract, setSelectedQuoteForContract] = useState<any>(null);
  const qc = useQueryClient();
  const navigate = useNavigate();

  const { data: quotes = [], isLoading } = useQuery({
    queryKey: ["quotes"],
    queryFn: async () => {
      const { data, error } = await supabase.from("quotes").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const upsert = useMutation({
    mutationFn: async () => {
      const payload = { ...form };
      if (editing) {
        const { error } = await supabase.from("quotes").update(payload).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("quotes").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["quotes"] }); toast.success(editing ? "Ajánlat frissítve" : "Ajánlat létrehozva"); closeDialog(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("quotes").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["quotes"] }); toast.success("Ajánlat törölve"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const generateContract = useMutation({
    mutationFn: async (data: { contract_number: string; customer_name: string; vehicle: string; amount: number; advance: number; advance_status: string }) => {
      // Create contract
      const { error: contractError } = await supabase.from("contracts").insert(data);
      if (contractError) throw contractError;
      // Update quote status to "Elfogadva" if not already
      if (selectedQuoteForContract) {
        const { error: quoteError } = await supabase.from("quotes").update({ status: "Elfogadva" }).eq("id", selectedQuoteForContract.id);
        if (quoteError) throw quoteError;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["quotes"] });
      qc.invalidateQueries({ queryKey: ["contracts"] });
      toast.success("Szerződés és díjbekérő sikeresen létrehozva!");
      setContractDialogOpen(false);
      setSelectedQuoteForContract(null);
      navigate("/szerzdesek");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function openNew() { setEditing(null); setForm(emptyForm); setDialogOpen(true); }
  function openEdit(q: any) { setEditing(q); setForm({ quote_number: q.quote_number, customer_name: q.customer_name, vehicle: q.vehicle, total_amount: q.total_amount, margin_percent: q.margin_percent, status: q.status, version: q.version, quote_date: q.quote_date }); setDialogOpen(true); }
  function closeDialog() { setDialogOpen(false); setEditing(null); }

  function openContractDialog(quote: any) {
    setSelectedQuoteForContract(quote);
    setContractDialogOpen(true);
  }

  const filtered = quotes.filter((q) =>
    q.customer_name.toLowerCase().includes(search.toLowerCase()) ||
    q.quote_number.toLowerCase().includes(search.toLowerCase()) ||
    q.vehicle.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Ajánlatok</h1>
          <p className="text-sm text-muted-foreground mt-1">Ajánlatok kezelése és nyomon követése</p>
        </div>
        <Button className="gap-2" onClick={() => navigate("/konfigurator")}><Plus size={16} />Új ajánlat</Button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {statusOptions.map((s) => {
          const count = quotes.filter((q) => q.status === s).length;
          return <Badge key={s} variant="outline" className="py-1.5 px-3 text-xs">{s}: {count}</Badge>;
        })}
      </div>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Ajánlat keresése..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? <div className="p-8 text-center text-muted-foreground">Betöltés...</div> : (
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
                      <p className="text-sm font-medium text-foreground">{quote.quote_number}</p>
                      <p className="text-xs text-muted-foreground">v{quote.version} · {quote.quote_date}</p>
                    </td>
                    <td className="p-4 text-sm text-foreground">{quote.customer_name}</td>
                    <td className="p-4 text-sm text-muted-foreground">{quote.vehicle}</td>
                    <td className="p-4 text-sm font-medium text-foreground text-right">{formatHuf(quote.total_amount)}</td>
                    <td className="p-4 text-sm text-muted-foreground text-right">{quote.margin_percent}%</td>
                    <td className="p-4"><Badge variant="secondary" className={`text-[10px] ${statusColors[quote.status]}`}>{quote.status}</Badge></td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-1">
                        {(quote.status === "Elfogadva" || quote.status === "Elküldve" || quote.status === "Tárgyalás") && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-primary"
                            title="Szerződés generálása"
                            onClick={() => openContractDialog(quote)}
                          >
                            <FileText size={14} />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(quote)}><Pencil size={14} /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => remove.mutate(quote.id)}><Trash2 size={14} /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Edit/Create dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Ajánlat szerkesztése" : "Új ajánlat"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5"><Label>Ajánlat szám</Label><Input value={form.quote_number} onChange={(e) => setForm({ ...form, quote_number: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Ügyfél</Label><Input value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Jármű</Label><Input value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Összeg (Ft)</Label><Input type="number" value={form.total_amount} onChange={(e) => setForm({ ...form, total_amount: Number(e.target.value) })} /></div>
              <div className="space-y-1.5"><Label>Marzs (%)</Label><Input type="number" value={form.margin_percent} onChange={(e) => setForm({ ...form, margin_percent: Number(e.target.value) })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Státusz</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{statusOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label>Verzió</Label><Input type="number" value={form.version} onChange={(e) => setForm({ ...form, version: Number(e.target.value) })} /></div>
            </div>
            <div className="space-y-1.5"><Label>Dátum</Label><Input type="date" value={form.quote_date} onChange={(e) => setForm({ ...form, quote_date: e.target.value })} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Mégse</Button>
            <Button onClick={() => upsert.mutate()} disabled={!form.quote_number.trim() || !form.customer_name.trim()}>{editing ? "Mentés" : "Létrehozás"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Contract generation dialog */}
      <ContractGenerateDialog
        open={contractDialogOpen}
        onOpenChange={setContractDialogOpen}
        quote={selectedQuoteForContract}
        onGenerate={(data) => generateContract.mutate(data)}
        generating={generateContract.isPending}
      />
    </div>
  );
}
