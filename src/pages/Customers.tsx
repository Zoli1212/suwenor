import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Search, Phone, Mail, Building2, User, Pencil, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

type Customer = {
  id: string;
  name: string;
  type: string;
  email: string;
  phone: string;
  status: string;
  last_contact: string;
  deals: number;
};

const statusOptions = ["Érdeklődő", "Aktív ajánlat", "Szerződés alatt", "Átadás folyamatban"];
const typeOptions = [
  { value: "magánszemély", label: "Magánszemély" },
  { value: "cég", label: "Cég" },
];

const statusColors: Record<string, string> = {
  "Érdeklődő": "bg-info/10 text-info",
  "Aktív ajánlat": "bg-accent/10 text-accent-foreground",
  "Szerződés alatt": "bg-warning/10 text-warning",
  "Átadás folyamatban": "bg-success/10 text-success",
};

const emptyForm = { name: "", type: "magánszemély" as string, email: "", phone: "", status: "Érdeklődő", deals: 0 };

export default function Customers() {
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState(emptyForm);
  const queryClient = useQueryClient();

  const { data: customers = [], isLoading } = useQuery({
    queryKey: ["customers"],
    queryFn: async () => {
      const { data, error } = await supabase.from("customers").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data as Customer[];
    },
  });

  const upsert = useMutation({
    mutationFn: async () => {
      if (editing) {
        const { error } = await supabase.from("customers").update({ name: form.name, type: form.type, email: form.email, phone: form.phone, status: form.status, deals: form.deals }).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("customers").insert({ name: form.name, type: form.type, email: form.email, phone: form.phone, status: form.status, deals: form.deals });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      toast.success(editing ? "Ügyfél frissítve" : "Ügyfél létrehozva");
      closeDialog();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("customers").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      toast.success("Ügyfél törölve");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function openNew() { setEditing(null); setForm(emptyForm); setDialogOpen(true); }
  function openEdit(c: Customer) { setEditing(c); setForm({ name: c.name, type: c.type, email: c.email, phone: c.phone, status: c.status, deals: c.deals }); setDialogOpen(true); }
  function closeDialog() { setDialogOpen(false); setEditing(null); }

  const filtered = customers.filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Ügyfelek / CRM</h1>
          <p className="text-sm text-muted-foreground mt-1">{customers.length} ügyfél a rendszerben</p>
        </div>
        <Button className="gap-2" onClick={openNew}>
          <Plus size={16} />
          Új ügyfél
        </Button>
      </div>

      {/* Pipeline summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {statusOptions.map((stage) => {
          const count = customers.filter((c) => c.status === stage).length;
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

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Ügyfél keresése..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Betöltés...</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Ügyfél</th>
                  <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Elérhetőség</th>
                  <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Státusz</th>
                  <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Utolsó kapcsolat</th>
                  <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Ügyletek</th>
                  <th className="text-center p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Műveletek</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((customer) => (
                  <tr key={customer.id} className="border-b border-border last:border-0 hover:bg-secondary/50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          {customer.type === "cég" ? <Building2 size={14} className="text-primary" /> : <User size={14} className="text-primary" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{customer.name}</p>
                          <p className="text-xs text-muted-foreground">{customer.type}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Mail size={12} /> {customer.email}</div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Phone size={12} /> {customer.phone}</div>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge variant="secondary" className={`text-[10px] ${statusColors[customer.status] || ""}`}>{customer.status}</Badge>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">{customer.last_contact}</td>
                    <td className="p-4 text-sm font-medium text-foreground">{customer.deals}</td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(customer)}><Pencil size={14} /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => remove.mutate(customer.id)}><Trash2 size={14} /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Ügyfél szerkesztése" : "Új ügyfél"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Név</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Típus</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{typeOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Telefon</Label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Státusz</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{statusOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Mégse</Button>
            <Button onClick={() => upsert.mutate()} disabled={!form.name.trim()}>{editing ? "Mentés" : "Létrehozás"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
