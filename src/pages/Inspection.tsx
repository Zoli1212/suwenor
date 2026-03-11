import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, ClipboardCheck, Eye, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { hu } from "date-fns/locale";

interface InspectionRow {
  id: string;
  type: string;
  vehicle_name: string;
  vehicle_plate: string;
  customer_name: string;
  inspection_date: string;
  km_reading: number | null;
  status: string;
  linked_inspection_id: string | null;
}

export default function Inspection() {
  const navigate = useNavigate();
  const [inspections, setInspections] = useState<InspectionRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInspections();
  }, []);

  const loadInspections = async () => {
    const { data } = await supabase
      .from("inspections")
      .select("*")
      .order("inspection_date", { ascending: false });
    setInspections((data as InspectionRow[]) || []);
    setLoading(false);
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case "draft": return <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50">Piszkozat</Badge>;
      case "completed": return <Badge variant="outline" className="text-blue-600 border-blue-300 bg-blue-50">Kitöltve</Badge>;
      case "signed": return <Badge className="bg-emerald-600">Aláírva</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const typeBadge = (type: string) => {
    return type === "handover"
      ? <Badge className="bg-sky-600">Átadás</Badge>
      : <Badge className="bg-violet-600">Visszavétel</Badge>;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Átadás-átvétel</h1>
          <p className="text-sm text-muted-foreground mt-1">Járműállapot felmérés és dokumentálás</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => navigate("/atadas-atvetel/uj")} className="gap-2">
            <Plus size={18} />
            Átadás
          </Button>
          <Button onClick={() => navigate("/atadas-atvetel/uj?type=return")} variant="outline" className="gap-2 text-violet-600 border-violet-300">
            <Plus size={18} />
            Visszavétel
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Betöltés...</div>
      ) : inspections.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
            <ClipboardCheck size={48} className="text-muted-foreground/40" />
            <p className="text-muted-foreground">Még nincs rögzített jegyzőkönyv</p>
            <Button onClick={() => navigate("/atadas-atvetel/uj")} variant="outline" className="gap-2">
              <Plus size={16} /> Első jegyzőkönyv létrehozása
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {inspections.map((ins) => (
            <Card key={ins.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate(`/atadas-atvetel/${ins.id}`)}>
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      {typeBadge(ins.type)}
                      <span className="font-semibold">{ins.vehicle_name}</span>
                      <span className="text-sm text-muted-foreground">({ins.vehicle_plate})</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {ins.customer_name} · {format(new Date(ins.inspection_date), "yyyy. MMM d.", { locale: hu })}
                      {ins.km_reading && ` · ${ins.km_reading.toLocaleString()} km`}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {statusBadge(ins.status)}
                  {ins.type === "handover" && !ins.linked_inspection_id && ins.status === "signed" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1 text-violet-600 border-violet-300"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/atadas-atvetel/uj?type=return&linked=${ins.id}`);
                      }}
                    >
                      Visszavétel <ArrowRight size={14} />
                    </Button>
                  )}
                  <Eye size={18} className="text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
