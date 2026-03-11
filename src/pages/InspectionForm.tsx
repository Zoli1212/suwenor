import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { rentalVehicles } from "@/data/rentalMockData";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { toast } from "@/hooks/use-toast";
import {
  Camera, Plus, Trash2, Save, CheckCircle2, PenTool,
  Car, Gauge, Fuel, Droplets, Flame, Battery, CircleDot,
  ChevronDown, ChevronUp, AlertTriangle, ArrowLeft, FileCheck,
  X
} from "lucide-react";

const ZONES = [
  { id: "front", label: "Elöl", icon: "🚗" },
  { id: "rear", label: "Hátul", icon: "🔙" },
  { id: "left", label: "Bal oldal", icon: "◀️" },
  { id: "right", label: "Jobb oldal", icon: "▶️" },
  { id: "roof", label: "Tető", icon: "☂️" },
  { id: "interior", label: "Belső tér", icon: "🛋️" },
];

const DEFAULT_ACCESSORIES = [
  { name: "Sátor / előtető", checked: false },
  { name: "Hátsó kerékpárszállító", checked: false },
  { name: "Kerékemelő / pótkerék", checked: false },
  { name: "Tűzoltó készülék", checked: false },
  { name: "Elsősegély csomag", checked: false },
  { name: "Elakadásjelző háromszög", checked: false },
  { name: "Gázpalack (db)", checked: false },
  { name: "Víztömlő", checked: false },
  { name: "Hosszabbító kábel (230V)", checked: false },
  { name: "Ékek / szintezők", checked: false },
  { name: "Edénykészlet", checked: false },
  { name: "Ágyneműgarnitúra", checked: false },
  { name: "Napellenző kar", checked: false },
  { name: "Távirányítók (ajtó/garázs)", checked: false },
  { name: "Okmányok / szervizkönyv", checked: false },
];

interface Damage {
  id: string;
  zone: string;
  description: string;
  severity: "enyhe" | "közepes" | "súlyos";
  photos: string[];
  photoFiles?: File[];
}

interface LinkedInspection {
  id: string;
  km_reading: number | null;
  fuel_level: number | null;
  gas_level: number | null;
  water_level: number | null;
  battery_level: number | null;
  accessories: any[];
  damages: Damage[];
  notes: string;
}

export default function InspectionForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isReturn = searchParams.get("type") === "return";
  const linkedId = searchParams.get("linked");

  // Basic info
  const [vehicleId, setVehicleId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [inspectionDateTime, setInspectionDateTime] = useState(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  });
  const [kmReading, setKmReading] = useState("");
  const [fuelLevel, setFuelLevel] = useState(100);
  const [gasLevel, setGasLevel] = useState(100);
  const [waterLevel, setWaterLevel] = useState(100);
  const [batteryLevel, setBatteryLevel] = useState(100);
  const [tirePressure, setTirePressure] = useState({
    front_left: "", front_right: "", rear_left: "", rear_right: ""
  });
  const [accessories, setAccessories] = useState(DEFAULT_ACCESSORIES);
  const [notes, setNotes] = useState("");
  const [damages, setDamages] = useState<Damage[]>([]);
  const [saving, setSaving] = useState(false);

  // Zones UI
  const [expandedZone, setExpandedZone] = useState<string | null>(null);

  // Signature
  const [showSignature, setShowSignature] = useState(false);
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);

  // Linked handover data for diff view
  const [linkedData, setLinkedData] = useState<LinkedInspection | null>(null);

  useEffect(() => {
    if (linkedId) {
      loadLinkedInspection(linkedId);
    }
  }, [linkedId]);

  const loadLinkedInspection = async (id: string) => {
    const { data: ins } = await supabase.from("inspections").select("*").eq("id", id).single();
    if (!ins) return;

    // Load damages
    const { data: dmgs } = await supabase.from("inspection_damages").select("*").eq("inspection_id", id);

    setLinkedData({
      id: ins.id,
      km_reading: ins.km_reading,
      fuel_level: ins.fuel_level,
      gas_level: ins.gas_level,
      water_level: ins.water_level,
      battery_level: ins.battery_level,
      accessories: (ins.accessories as any[]) || [],
      damages: (dmgs || []).map((d: any) => ({
        id: d.id, zone: d.zone, description: d.description,
        severity: d.severity, photos: d.photos || [],
      })),
      notes: ins.notes || "",
    });

    // Prefill vehicle & customer
    setVehicleId(rentalVehicles.find(v => v.name === ins.vehicle_name)?.id || "");
    setCustomerName(ins.customer_name);
    setAccessories((ins.accessories as any[]) || DEFAULT_ACCESSORIES);
    // Pre-fill existing damages
    setDamages((dmgs || []).map((d: any) => ({
      id: d.id, zone: d.zone, description: d.description,
      severity: d.severity, photos: d.photos || [],
    })));
  };

  const selectedVehicle = rentalVehicles.find(v => v.id === vehicleId);

  const addDamage = (zone: string) => {
    setDamages(prev => [...prev, {
      id: crypto.randomUUID(),
      zone,
      description: "",
      severity: "enyhe",
      photos: [],
    }]);
  };

  const updateDamage = (id: string, field: string, value: any) => {
    setDamages(prev => prev.map(d => d.id === id ? { ...d, [field]: value } : d));
  };

  const removeDamage = (id: string) => {
    setDamages(prev => prev.filter(d => d.id !== id));
  };

  const handlePhotoUpload = async (damageId: string, files: FileList) => {
    const uploadedUrls: string[] = [];
    for (const file of Array.from(files)) {
      const ext = file.name.split(".").pop();
      const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error } = await supabase.storage.from("inspection-photos").upload(path, file);
      if (!error) {
        const { data: urlData } = supabase.storage.from("inspection-photos").getPublicUrl(path);
        uploadedUrls.push(urlData.publicUrl);
      }
    }
    setDamages(prev => prev.map(d =>
      d.id === damageId ? { ...d, photos: [...d.photos, ...uploadedUrls] } : d
    ));
  };

  const removePhoto = (damageId: string, photoUrl: string) => {
    setDamages(prev => prev.map(d =>
      d.id === damageId ? { ...d, photos: d.photos.filter(p => p !== photoUrl) } : d
    ));
  };

  // Signature canvas
  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
  };

  useEffect(() => {
    if (showSignature) {
      setTimeout(initCanvas, 100);
    }
  }, [showSignature]);

  const getCanvasCoords = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    }
    return { x: (e as React.MouseEvent).clientX - rect.left, y: (e as React.MouseEvent).clientY - rect.top };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    isDrawing.current = true;
    const { x, y } = getCanvasCoords(e);
    const ctx = canvasRef.current?.getContext("2d");
    ctx?.beginPath();
    ctx?.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing.current) return;
    const { x, y } = getCanvasCoords(e);
    const ctx = canvasRef.current?.getContext("2d");
    ctx?.lineTo(x, y);
    ctx?.stroke();
  };

  const endDraw = () => {
    isDrawing.current = false;
  };

  const clearSignature = () => {
    initCanvas();
    setSignatureData(null);
  };

  const confirmSignature = () => {
    const data = canvasRef.current?.toDataURL("image/png");
    setSignatureData(data || null);
    setShowSignature(false);
  };

  const handleSave = async (finalize: boolean) => {
    if (!selectedVehicle || !customerName.trim()) {
      toast({ title: "Hiányzó adatok", description: "Válassz járművet és add meg az ügyfelet", variant: "destructive" });
      return;
    }
    setSaving(true);

    const inspectionPayload = {
      type: isReturn ? "return" : "handover",
      inspection_date: new Date(inspectionDateTime).toISOString(),
      vehicle_name: selectedVehicle.name,
      vehicle_plate: selectedVehicle.plate,
      customer_name: customerName,
      km_reading: kmReading ? parseInt(kmReading) : null,
      fuel_level: fuelLevel,
      gas_level: gasLevel,
      water_level: waterLevel,
      battery_level: batteryLevel,
      tire_pressure: tirePressure,
      accessories: accessories,
      notes,
      signature_data: signatureData,
      linked_inspection_id: linkedId || null,
      status: finalize ? (signatureData ? "signed" : "completed") : "draft",
    };

    const { data: ins, error } = await supabase
      .from("inspections")
      .insert(inspectionPayload)
      .select()
      .single();

    if (error || !ins) {
      toast({ title: "Hiba", description: "Nem sikerült menteni", variant: "destructive" });
      setSaving(false);
      return;
    }

    // Save damages
    if (damages.length > 0) {
      const damageRows = damages.map(d => ({
        inspection_id: ins.id,
        zone: d.zone,
        description: d.description,
        severity: d.severity,
        photos: d.photos,
      }));
      await supabase.from("inspection_damages").insert(damageRows);
    }

    toast({ title: finalize ? "Jegyzőkönyv lezárva" : "Mentve", description: "Sikeresen rögzítve" });
    setSaving(false);
    navigate("/atadas-atvetel");
  };

  const getDiffClass = (current: any, original: any) => {
    if (!linkedData || original === undefined || original === null) return "";
    if (current !== original) return "ring-2 ring-amber-400 bg-amber-50";
    return "";
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto pb-24">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/atadas-atvetel")}>
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isReturn ? "Visszavételi jegyzőkönyv" : "Átadási jegyzőkönyv"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isReturn ? "Jármű visszavételi állapotfelmérés" : "Jármű átadáskori állapotfelmérés"}
          </p>
        </div>
      </div>

      {/* Diff banner */}
      {linkedData && (
        <Card className="border-violet-300 bg-violet-50">
          <CardContent className="p-3 flex items-center gap-2 text-sm text-violet-700">
            <FileCheck size={16} />
            Az átadáskori értékek összehasonlításként megjelennek. A különbségek sárgán kiemelve.
          </CardContent>
        </Card>
      )}

      {/* Vehicle & Customer */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Car size={18} /> Jármű és ügyfél
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Jármű</Label>
            <Select value={vehicleId} onValueChange={setVehicleId} disabled={!!linkedId}>
              <SelectTrigger>
                <SelectValue placeholder="Válassz járművet..." />
              </SelectTrigger>
              <SelectContent>
                {rentalVehicles.map(v => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.name} ({v.plate})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Ügyfél neve</Label>
            <Input value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Ügyfél neve..." />
          </div>
          <div className="space-y-2">
            <Label>Dátum és idő</Label>
            <Input
              type="datetime-local"
              value={inspectionDateTime}
              onChange={e => setInspectionDateTime(e.target.value)}
              className="font-mono"
            />
          </div>
        </CardContent>
      </Card>

      {/* Readings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Gauge size={18} /> Műszaki adatok
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* KM */}
          <div className={`space-y-2 p-3 rounded-lg ${getDiffClass(kmReading, linkedData?.km_reading?.toString())}`}>
            <Label className="flex items-center gap-2">
              <Gauge size={14} /> Kilométeróra állás
              {linkedData?.km_reading && (
                <span className="text-xs text-muted-foreground ml-2">
                  (átadáskor: {linkedData.km_reading.toLocaleString()} km)
                </span>
              )}
            </Label>
            <Input type="number" value={kmReading} onChange={e => setKmReading(e.target.value)} placeholder="pl. 45230" className="text-lg font-mono" />
          </div>

          {/* Levels */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Üzemanyag", icon: Fuel, value: fuelLevel, set: setFuelLevel, linkedVal: linkedData?.fuel_level },
              { label: "Gáz", icon: Flame, value: gasLevel, set: setGasLevel, linkedVal: linkedData?.gas_level },
              { label: "Víztartály", icon: Droplets, value: waterLevel, set: setWaterLevel, linkedVal: linkedData?.water_level },
              { label: "Akkumulátor", icon: Battery, value: batteryLevel, set: setBatteryLevel, linkedVal: linkedData?.battery_level },
            ].map(({ label, icon: Icon, value, set, linkedVal }) => (
              <div key={label} className={`space-y-2 p-3 rounded-lg border ${getDiffClass(value, linkedVal)}`}>
                <Label className="flex items-center gap-1.5 text-xs">
                  <Icon size={14} /> {label}
                </Label>
                <Slider value={[value]} onValueChange={([v]) => set(v)} max={100} step={5} />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-mono font-bold text-foreground">{value}%</span>
                  {linkedVal !== undefined && linkedVal !== null && (
                    <span>átadás: {linkedVal}%</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Tire Pressure */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2"><CircleDot size={14} /> Guminyomás (bar)</Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { key: "front_left", label: "Bal első" },
                { key: "front_right", label: "Jobb első" },
                { key: "rear_left", label: "Bal hátsó" },
                { key: "rear_right", label: "Jobb hátsó" },
              ].map(({ key, label }) => (
                <div key={key} className="space-y-1">
                  <span className="text-xs text-muted-foreground">{label}</span>
                  <Input
                    type="number"
                    step="0.1"
                    value={(tirePressure as any)[key]}
                    onChange={e => setTirePressure(p => ({ ...p, [key]: e.target.value }))}
                    placeholder="2.5"
                    className="font-mono"
                  />
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Damage zones */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle size={18} /> Állapotfelmérés – Hibák
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {ZONES.map(zone => {
            const zoneDamages = damages.filter(d => d.zone === zone.id);
            const linkedZoneDamages = linkedData?.damages.filter(d => d.zone === zone.id) || [];
            const isExpanded = expandedZone === zone.id;
            const hasNewDamage = isReturn && zoneDamages.length > linkedZoneDamages.length;

            return (
              <div key={zone.id} className={`border rounded-lg overflow-hidden ${hasNewDamage ? "border-red-400 bg-red-50/50" : ""}`}>
                <button
                  className="w-full flex items-center justify-between p-3 hover:bg-muted/50 transition-colors text-left"
                  onClick={() => setExpandedZone(isExpanded ? null : zone.id)}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{zone.icon}</span>
                    <span className="font-medium">{zone.label}</span>
                    {zoneDamages.length > 0 && (
                      <Badge variant="outline" className="text-red-600 border-red-300 bg-red-50">
                        {zoneDamages.length} hiba
                      </Badge>
                    )}
                    {linkedZoneDamages.length > 0 && !isReturn && (
                      <Badge variant="outline" className="text-muted-foreground">
                        {linkedZoneDamages.length} korábbi
                      </Badge>
                    )}
                  </div>
                  {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>

                {isExpanded && (
                  <div className="border-t p-3 space-y-3 bg-background">
                    {/* Linked (handover) damages for reference */}
                    {isReturn && linkedZoneDamages.length > 0 && (
                      <div className="p-2 rounded bg-muted/50 space-y-2">
                        <p className="text-xs font-medium text-muted-foreground">📋 Átadáskor rögzített:</p>
                        {linkedZoneDamages.map((d, i) => (
                          <div key={i} className="text-xs text-muted-foreground flex items-center gap-2">
                            <Badge variant="outline" className="text-[10px]">{d.severity}</Badge>
                            {d.description}
                            {d.photos.length > 0 && (
                              <span className="text-[10px]">({d.photos.length} fotó)</span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Current damages */}
                    {zoneDamages.map(damage => (
                      <div key={damage.id} className="border rounded-lg p-3 space-y-3 bg-background">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 space-y-2">
                            <div className="flex gap-2">
                              <Select
                                value={damage.severity}
                                onValueChange={v => updateDamage(damage.id, "severity", v)}
                              >
                                <SelectTrigger className="w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="enyhe">Enyhe</SelectItem>
                                  <SelectItem value="közepes">Közepes</SelectItem>
                                  <SelectItem value="súlyos">Súlyos</SelectItem>
                                </SelectContent>
                              </Select>
                              <Input
                                className="flex-1"
                                placeholder="Hiba leírása..."
                                value={damage.description}
                                onChange={e => updateDamage(damage.id, "description", e.target.value)}
                              />
                            </div>

                            {/* Photos */}
                            <div className="flex flex-wrap gap-2">
                              {damage.photos.map((url, i) => (
                                <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border group">
                                  <img src={url} alt="damage" className="w-full h-full object-cover" />
                                  <button
                                    className="absolute top-0.5 right-0.5 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => removePhoto(damage.id, url)}
                                  >
                                    <X size={12} />
                                  </button>
                                </div>
                              ))}
                              <label className="w-20 h-20 rounded-lg border-2 border-dashed border-muted-foreground/30 flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 transition-colors">
                                <Camera size={20} className="text-muted-foreground/50" />
                                <span className="text-[10px] text-muted-foreground/50">Fotó</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  capture="environment"
                                  multiple
                                  className="hidden"
                                  onChange={e => e.target.files && handlePhotoUpload(damage.id, e.target.files)}
                                />
                              </label>
                            </div>
                          </div>
                          <Button variant="ghost" size="icon" className="text-red-500" onClick={() => removeDamage(damage.id)}>
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </div>
                    ))}

                    <Button variant="outline" size="sm" className="gap-1.5" onClick={() => addDamage(zone.id)}>
                      <Plus size={14} /> Hiba hozzáadása
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Accessories */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">🧰 Tartozékok checklist</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {accessories.map((acc, i) => {
              const linkedAcc = linkedData?.accessories?.[i];
              const isDiff = linkedAcc && linkedAcc.checked !== acc.checked;
              return (
                <label
                  key={i}
                  className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors ${isDiff ? "ring-2 ring-amber-400 bg-amber-50" : ""}`}
                >
                  <Checkbox
                    checked={acc.checked}
                    onCheckedChange={checked => {
                      const next = [...accessories];
                      next[i] = { ...next[i], checked: !!checked };
                      setAccessories(next);
                    }}
                  />
                  <span className="text-sm">{acc.name}</span>
                  {isDiff && <span className="text-[10px] text-amber-600 ml-auto">módosult</span>}
                </label>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">📝 Megjegyzések</CardTitle>
        </CardHeader>
        <CardContent>
          {linkedData?.notes && (
            <div className="p-2 mb-3 rounded bg-muted/50 text-xs text-muted-foreground">
              <strong>Átadáskori:</strong> {linkedData.notes}
            </div>
          )}
          <Textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Egyéb megjegyzések..."
            rows={3}
          />
        </CardContent>
      </Card>

      {/* Signature */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <PenTool size={18} /> Digitális aláírás
          </CardTitle>
        </CardHeader>
        <CardContent>
          {signatureData ? (
            <div className="space-y-2">
              <img src={signatureData} alt="Aláírás" className="border rounded-lg max-h-32" />
              <Button variant="outline" size="sm" onClick={() => { setSignatureData(null); setShowSignature(true); }}>
                Újra aláírás
              </Button>
            </div>
          ) : showSignature ? (
            <div className="space-y-3">
              <canvas
                ref={canvasRef}
                width={500}
                height={200}
                className="border rounded-lg w-full touch-none cursor-crosshair bg-white"
                onMouseDown={startDraw}
                onMouseMove={draw}
                onMouseUp={endDraw}
                onMouseLeave={endDraw}
                onTouchStart={startDraw}
                onTouchMove={draw}
                onTouchEnd={endDraw}
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={confirmSignature} className="gap-1">
                  <CheckCircle2 size={14} /> Elfogad
                </Button>
                <Button size="sm" variant="outline" onClick={clearSignature}>Törlés</Button>
                <Button size="sm" variant="ghost" onClick={() => setShowSignature(false)}>Mégse</Button>
              </div>
            </div>
          ) : (
            <Button variant="outline" onClick={() => setShowSignature(true)} className="gap-2">
              <PenTool size={16} /> Aláírás megnyitása
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Action bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-4 flex items-center justify-between gap-3 z-40">
        <Button variant="ghost" onClick={() => navigate("/atadas-atvetel")}>
          Mégse
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleSave(false)} disabled={saving} className="gap-1.5">
            <Save size={16} /> Mentés piszkozatként
          </Button>
          <Button onClick={() => handleSave(true)} disabled={saving} className="gap-1.5">
            <CheckCircle2 size={16} /> {isReturn ? "Visszavétel lezárása" : "Átadás lezárása"}
          </Button>
        </div>
      </div>
    </div>
  );
}
