import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, FileCheck, Gauge, Fuel, Flame, Droplets, Battery, Download } from "lucide-react";
import { format } from "date-fns";
import { hu } from "date-fns/locale";

interface DamageRow {
  id: string;
  zone: string;
  description: string;
  severity: string;
  photos: string[];
}

const ZONE_LABELS: Record<string, string> = {
  front: "Elöl", rear: "Hátul", left: "Bal oldal",
  right: "Jobb oldal", roof: "Tető", interior: "Belső tér",
};

export default function InspectionView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ins, setIns] = useState<any>(null);
  const [damages, setDamages] = useState<DamageRow[]>([]);
  const [linkedIns, setLinkedIns] = useState<any>(null);
  const [linkedDamages, setLinkedDamages] = useState<DamageRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) load(id);
  }, [id]);

  const load = async (insId: string) => {
    const { data } = await supabase.from("inspections").select("*").eq("id", insId).single();
    if (!data) return;
    setIns(data);

    const { data: dmgs } = await supabase.from("inspection_damages").select("*").eq("inspection_id", insId);
    setDamages((dmgs || []) as DamageRow[]);

    if (data.linked_inspection_id) {
      const { data: linked } = await supabase.from("inspections").select("*").eq("id", data.linked_inspection_id).single();
      setLinkedIns(linked);
      const { data: lDmgs } = await supabase.from("inspection_damages").select("*").eq("inspection_id", data.linked_inspection_id);
      setLinkedDamages((lDmgs || []) as DamageRow[]);
    }

    setLoading(false);
  };

  if (loading) return <div className="py-12 text-center text-muted-foreground">Betöltés...</div>;
  if (!ins) return <div className="py-12 text-center text-muted-foreground">Nem található</div>;

  const isReturn = ins.type === "return";
  const accessories = (ins.accessories as any[]) || [];
  const linkedAccessories = linkedIns ? (linkedIns.accessories as any[]) || [] : [];

  const DiffValue = ({ label, current, original, unit }: { label: string; current: any; original?: any; unit?: string }) => {
    const changed = original !== undefined && original !== null && current !== original;
    return (
      <div className={`p-3 rounded-lg border ${changed ? "border-amber-400 bg-amber-50" : ""}`}>
        <p className="text-xs text-muted-foreground mb-1">{label}</p>
        <p className="font-mono font-bold">{current ?? "—"}{unit}</p>
        {changed && <p className="text-[10px] text-amber-600 mt-0.5">átadás: {original}{unit}</p>}
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/atadas-atvetel")}>
          <ArrowLeft size={20} />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <Badge className={isReturn ? "bg-violet-600" : "bg-sky-600"}>
              {isReturn ? "Visszavétel" : "Átadás"}
            </Badge>
            <h1 className="text-xl font-bold">{ins.vehicle_name}</h1>
            <span className="text-muted-foreground">({ins.vehicle_plate})</span>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            {ins.customer_name} · {format(new Date(ins.inspection_date), "yyyy. MMM d. HH:mm", { locale: hu })}
          </p>
        </div>
        <Badge variant="outline" className={
          ins.status === "signed" ? "text-emerald-600 border-emerald-300 bg-emerald-50" :
          ins.status === "completed" ? "text-blue-600 border-blue-300 bg-blue-50" :
          "text-amber-600 border-amber-300 bg-amber-50"
        }>
          {ins.status === "signed" ? "Aláírva" : ins.status === "completed" ? "Kitöltve" : "Piszkozat"}
        </Badge>
      </div>

      {/* Readings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2"><Gauge size={18} /> Műszaki adatok</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <DiffValue label="Km állás" current={ins.km_reading?.toLocaleString()} original={linkedIns?.km_reading?.toLocaleString()} unit=" km" />
            <DiffValue label="Üzemanyag" current={ins.fuel_level} original={linkedIns?.fuel_level} unit="%" />
            <DiffValue label="Gáz" current={ins.gas_level} original={linkedIns?.gas_level} unit="%" />
            <DiffValue label="Víz" current={ins.water_level} original={linkedIns?.water_level} unit="%" />
            <DiffValue label="Akku" current={ins.battery_level} original={linkedIns?.battery_level} unit="%" />
          </div>
        </CardContent>
      </Card>

      {/* Damages */}
      {damages.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">⚠️ Rögzített hibák ({damages.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {damages.map(d => {
              const isNew = isReturn && !linkedDamages.some(ld => ld.zone === d.zone && ld.description === d.description);
              return (
                <div key={d.id} className={`border rounded-lg p-3 ${isNew ? "border-red-400 bg-red-50/50" : ""}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline">{ZONE_LABELS[d.zone] || d.zone}</Badge>
                    <Badge className={
                      d.severity === "súlyos" ? "bg-red-600" :
                      d.severity === "közepes" ? "bg-amber-500" : "bg-blue-500"
                    }>{d.severity}</Badge>
                    {isNew && <Badge className="bg-red-600">ÚJ</Badge>}
                  </div>
                  <p className="text-sm">{d.description}</p>
                  {d.photos.length > 0 && (
                    <div className="flex gap-2 mt-2">
                      {d.photos.map((url, i) => (
                        <img key={i} src={url} alt="damage" className="w-24 h-24 object-cover rounded-lg border" />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Accessories */}
      {accessories.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">🧰 Tartozékok</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-1">
              {accessories.map((acc: any, i: number) => {
                const linkedAcc = linkedAccessories[i];
                const isDiff = linkedAcc && linkedAcc.checked !== acc.checked;
                return (
                  <div key={i} className={`flex items-center gap-2 p-1.5 rounded text-sm ${isDiff ? "bg-amber-50 text-amber-800" : ""}`}>
                    <span>{acc.checked ? "✅" : "❌"}</span>
                    <span>{acc.name}</span>
                    {isDiff && <span className="text-[10px] text-amber-600 ml-auto">módosult</span>}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notes */}
      {ins.notes && (
        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-medium mb-1">📝 Megjegyzések</p>
            <p className="text-sm text-muted-foreground">{ins.notes}</p>
          </CardContent>
        </Card>
      )}

      {/* Signature */}
      {ins.signature_data && (
        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-medium mb-2">✍️ Aláírás</p>
            <img src={ins.signature_data} alt="Aláírás" className="max-h-24 border rounded-lg" />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
