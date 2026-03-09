import { useState, useCallback, useEffect } from "react";
import ColoredVehicle from "@/components/configurator/ColoredVehicle";
import AiChatBox from "@/components/configurator/AiChatBox";
import { getColorImage } from "@/data/colorImages";
import { layoutImages } from "@/data/layoutImages";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  ConfigState, initialConfig, calculateTotal, equipmentCategories,
  vanModels, layoutOptions, colorOptions, manufacturers,
  type VanModel, type LayoutOption, type ColorOption, type Manufacturer,
} from "@/data/configuratorData";
import { suwenorExtraCategories } from "@/data/suwenorExtras";
import { formatHuf } from "@/lib/formatCurrency";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import {
  Check, ChevronLeft, ChevronRight, Save, Users, Bed, Ruler,
  Settings2, Palette, FileText, Car, LayoutGrid, X, Factory, Star,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { label: "Gyártó", icon: Factory },
  { label: "Modell", icon: Car },
  { label: "Alaprajz", icon: LayoutGrid },
  { label: "Felszereltség", icon: Settings2 },
  { label: "Suwenor Extra", icon: Star },
  { label: "Szín", icon: Palette },
  { label: "Összegzés", icon: FileText },
];

const pageVariants = {
  enter: { opacity: 0, x: 60 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -60 },
};

export default function Configurator() {
  const [step, setStep] = useState(0);
  const [config, setConfig] = useState<ConfigState>(initialConfig);
  const [saving, setSaving] = useState(false);
  const [direction, setDirection] = useState(1);
  const navigate = useNavigate();

  const total = calculateTotal(config);

  const goTo = useCallback((s: number) => {
    setDirection(s > step ? 1 : -1);
    setStep(s);
  }, [step]);

  function next() {
    if (canProceed && step < 6) goTo(step + 1);
  }
  function prev() {
    if (step > 0) goTo(step - 1);
  }

  const canProceed = [
    !!config.manufacturer,
    !!config.model,
    !!config.layout,
    true,
    true,
    !!config.color,
    !!config.customerName.trim(),
  ][step];

  async function finish() {
    if (!config.model || !config.customerName.trim()) return;
    setSaving(true);
    try {
      const quoteNumber = `AJ-${Date.now().toString(36).toUpperCase()}`;
      const vehicle = `${config.model.name}${config.layout ? " / " + config.layout.name : ""}${config.color ? " / " + config.color.name : ""}`;
      const { error } = await supabase.from("quotes").insert({
        quote_number: quoteNumber,
        customer_name: config.customerName,
        vehicle,
        total_amount: total,
        margin_percent: 0,
        status: "Tervezet",
        version: 1,
        quote_date: new Date().toISOString().slice(0, 10),
      });
      if (error) throw error;
      toast.success("Ajánlat sikeresen létrehozva!");
      navigate("/ajanlatok");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  }

  // no longer needed - using ColoredVehicle component

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col bg-background">
      {/* Header with steps */}
      <div className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-14 z-30">
        <div className="max-w-7xl mx-auto">
          {/* Step indicators */}
          <div className="flex items-center px-4 py-3">
            <Button variant="ghost" size="sm" onClick={() => navigate("/ajanlatok")} className="mr-4 text-muted-foreground">
              <X size={16} className="mr-1" /> Bezárás
            </Button>
            <div className="flex items-center gap-0 flex-1 justify-center">
              {STEPS.map((s, i) => {
                const done = i < step;
                const active = i === step;
                const Icon = s.icon;
                const clickable = i <= step || (i === step + 1 && canProceed);
                return (
                  <div key={i} className="flex items-center">
                    <button
                      onClick={() => clickable && goTo(i)}
                      disabled={!clickable}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-sm font-medium",
                        active && "bg-primary text-primary-foreground shadow-md",
                        done && !active && "text-primary hover:bg-primary/10 cursor-pointer",
                        !done && !active && "text-muted-foreground/50",
                        clickable && !active && "cursor-pointer",
                      )}
                    >
                      <div className={cn(
                        "w-6 h-6 rounded-full flex items-center justify-center text-xs",
                        done && !active && "bg-primary text-primary-foreground",
                      )}>
                        {done && !active ? <Check size={12} /> : <Icon size={14} />}
                      </div>
                      <span className="hidden sm:inline">{s.label}</span>
                    </button>
                    {i < STEPS.length - 1 && (
                      <div className={cn("w-8 h-0.5 mx-1", done ? "bg-primary" : "bg-border")} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex-1 flex">
        {/* Left: Main configurator area */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="max-w-5xl mx-auto p-4 sm:p-6"
            >
              {step === 0 && (
                <>
                  <StepManufacturerContent
                    selected={config.manufacturer}
                    onSelect={(m) => setConfig(c => ({ ...c, manufacturer: m, model: null, layout: null }))}
                  />
                  <AiChatBox />
                </>
              )}
              {step === 1 && (
                <StepModelContent
                  selected={config.model}
                  onSelect={(m) => setConfig(c => ({ ...c, model: m, layout: null }))}
                />
              )}
              {step === 2 && config.model && (
                <StepLayoutContent
                  model={config.model}
                  selected={config.layout}
                  onSelect={(l) => setConfig(c => ({ ...c, layout: l }))}
                />
              )}
              {step === 3 && (
                <StepEquipmentContent
                  selected={config.equipment}
                  onToggle={(id) => setConfig(c => ({
                    ...c,
                    equipment: c.equipment.includes(id) ? c.equipment.filter(e => e !== id) : [...c.equipment, id],
                  }))}
                />
              )}
              {step === 4 && (
                <StepSuwenorContent
                  selected={config.suwenorExtras}
                  onToggle={(id) => setConfig(c => ({
                    ...c,
                    suwenorExtras: c.suwenorExtras.includes(id) ? c.suwenorExtras.filter(e => e !== id) : [...c.suwenorExtras, id],
                  }))}
                />
              )}
              {step === 5 && config.model && (
                <StepColorContent
                  model={config.model}
                  selected={config.color}
                  onSelect={(c) => setConfig(prev => ({ ...prev, color: c }))}
                />
              )}
              {step === 6 && (
                <StepSummaryContent
                  config={config}
                  total={total}
                  onChange={(p) => setConfig(c => ({ ...c, ...p }))}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right: Running summary sidebar (desktop) */}
        {config.model && step > 1 && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            className="hidden lg:block border-l border-border bg-card overflow-y-auto"
          >
            <div className="p-5 space-y-4 sticky top-0">
              <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Az Ön konfigurációja</h3>

              {/* Vehicle preview with color */}
              <ColoredVehicle
                src={(config.color && getColorImage(config.model.id, config.color.id)) || config.model.image}
                alt={config.model.name}
                className="rounded-xl h-44 bg-card"
                imgClassName=""
              />

              <div>
                <p className="text-sm font-bold text-foreground">{config.model.name}</p>
                <p className="text-xs text-muted-foreground">{formatHuf(config.model.basePrice)}</p>
              </div>

              {config.layout && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{config.layout.icon} {config.layout.name}</span>
                  <span className="text-foreground font-medium">
                    {config.layout.price === 0 ? "—" : `+ ${formatHuf(config.layout.price)}`}
                  </span>
                </div>
              )}

              {config.color && (
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-4 h-4 rounded-full border border-border" style={{ backgroundColor: config.color.hex }} />
                  <span className="text-muted-foreground flex-1">{config.color.name}</span>
                  <span className="text-foreground font-medium">
                    {config.color.price === 0 ? "—" : `+ ${formatHuf(config.color.price)}`}
                  </span>
                </div>
              )}

              {config.equipment.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-1.5">
                    <p className="text-xs text-muted-foreground font-medium">{config.equipment.length} extra kiválasztva</p>
                    {equipmentCategories.flatMap(c => c.items).filter(i => config.equipment.includes(i.id)).map(item => (
                      <div key={item.id} className="flex justify-between text-xs">
                        <span className="text-muted-foreground truncate mr-2">{item.name}</span>
                        <span className="text-foreground">+ {formatHuf(item.price)}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {config.suwenorExtras.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-1.5">
                    <p className="text-xs text-muted-foreground font-medium">{config.suwenorExtras.length} Suwenor extra</p>
                    {suwenorExtraCategories.flatMap(c => c.items).filter(i => config.suwenorExtras.includes(i.id)).map(item => (
                      <div key={item.id} className="flex justify-between text-xs">
                        <span className="text-muted-foreground truncate mr-2">{item.name}</span>
                        <span className="text-foreground">+ {formatHuf(item.price)}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <Separator />
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-foreground">Összesen</span>
                <span className="text-lg font-bold text-primary">{formatHuf(total)}</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Bottom price bar */}
      <div className="sticky bottom-0 z-40 bg-card border-t border-border">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 py-3">
          <Button variant="ghost" onClick={prev} disabled={step === 0} className="gap-1">
            <ChevronLeft size={16} /> Vissza
          </Button>

          {/* Mobile price */}
          <div className="lg:hidden text-center">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Összesen</p>
            <p className="text-lg font-bold text-foreground">{formatHuf(total)}</p>
          </div>
          <div className="hidden lg:block" />

          {step < 6 ? (
            <Button onClick={next} disabled={!canProceed} className="gap-1 px-6">
              Tovább <ChevronRight size={16} />
            </Button>
          ) : (
            <Button onClick={finish} disabled={!canProceed || saving} className="gap-2 px-6">
              <Save size={16} /> {saving ? "Mentés..." : "Ajánlat mentése"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── STEP 0: MANUFACTURER ─── */
function StepManufacturerContent({ selected, onSelect }: { selected: Manufacturer | null; onSelect: (m: Manufacturer) => void }) {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-foreground tracking-tight">Gyártó választás</h2>
        <p className="text-muted-foreground mt-1">Válassza ki a kívánt lakóautó gyártót</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {manufacturers.map((mfr, i) => {
          const isSelected = selected?.id === mfr.id;
          return (
            <motion.div
              key={mfr.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
            >
              <Card
                className={cn(
                  "overflow-hidden cursor-pointer transition-all duration-300 group",
                  isSelected
                    ? "ring-2 ring-primary shadow-2xl scale-[1.02]"
                    : "hover:shadow-xl hover:scale-[1.01]"
                )}
                onClick={() => onSelect(mfr)}
              >
                <div className="relative bg-card flex items-center justify-center h-40 p-8 overflow-hidden">
                  <motion.img
                    src={mfr.logo}
                    alt={mfr.name}
                    className="max-h-full max-w-full object-contain"
                    whileHover={{ scale: 1.06 }}
                    transition={{ duration: 0.4 }}
                  />
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-3 right-3 w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg"
                    >
                      <Check size={16} className="text-primary-foreground" />
                    </motion.div>
                  )}
                </div>

                <div className="p-5 space-y-3">
                  <div className="w-10 h-1 bg-primary rounded-full" />
                  <h3 className="text-xl font-bold text-foreground tracking-tight">{mfr.name}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">{mfr.description}</p>
                  <Button variant={isSelected ? "default" : "outline"} size="sm" className="w-full">
                    {isSelected ? "✓ Kiválasztva" : "Kiválasztás"}
                  </Button>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── STEP 1: MODEL ─── */
function StepModelContent({ selected, onSelect }: { selected: VanModel | null; onSelect: (m: VanModel) => void }) {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-foreground tracking-tight">Modellválasztás <span className="text-primary">2026</span></h2>
        <p className="text-muted-foreground mt-1">Válassza ki az Önnek legmegfelelőbb lakóautó modellt</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {vanModels.map((model, i) => {
          const isSelected = selected?.id === model.id;
          return (
            <motion.div
              key={model.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
            >
              <Card
                className={cn(
                  "overflow-hidden cursor-pointer transition-all duration-300 group",
                  isSelected
                    ? "ring-2 ring-primary shadow-2xl scale-[1.02]"
                    : "hover:shadow-xl hover:scale-[1.01]"
                )}
                onClick={() => onSelect(model)}
              >
                <div className="relative bg-card flex items-center justify-center h-52 overflow-hidden">
                  <motion.img
                    src={model.image}
                    alt={model.name}
                    className="w-full h-full object-contain"
                    whileHover={{ scale: 1.06 }}
                    transition={{ duration: 0.4 }}
                  />
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-3 right-3 w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg"
                    >
                      <Check size={16} className="text-primary-foreground" />
                    </motion.div>
                  )}
                </div>

                <div className="p-5 space-y-3">
                  <div className="w-10 h-1 bg-primary rounded-full" />
                  <h3 className="text-xl font-bold text-foreground tracking-tight">{model.name}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">{model.description}</p>

                  <div className="flex items-center gap-5 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5"><Bed size={14} /> {model.sleeps} fő</span>
                    <span className="flex items-center gap-1.5"><Users size={14} /> {model.seats} ülés</span>
                    <span className="flex items-center gap-1.5"><Ruler size={14} /> {model.length}</span>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Alap ártól</p>
                      <p className="text-xl font-bold text-foreground">{formatHuf(model.basePrice)}</p>
                    </div>
                    <Button variant={isSelected ? "default" : "outline"} size="sm">
                      {isSelected ? "✓ Kiválasztva" : "Kiválasztás"}
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── STEP 2: LAYOUT ─── */
function StepLayoutContent({ model, selected, onSelect }: { model: VanModel; selected: LayoutOption | null; onSelect: (l: LayoutOption) => void }) {
  const layouts = layoutOptions[model.id] ?? [];

  // Auto-select first layout if none selected
  useEffect(() => {
    if (!selected && layouts.length > 0) {
      onSelect(layouts[0]);
    }
  }, [model.id]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-foreground tracking-tight">Alaprajz választás</h2>
        <p className="text-muted-foreground mt-1">{model.name} — Válassza ki a belső elrendezést</p>
      </div>

      {/* Hero: vehicle + selected floor plan side by side */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative bg-card rounded-2xl flex items-center justify-center gap-6 p-4"
      >
        <img src={model.image} alt={model.name} className="h-52 object-contain" />
        <AnimatePresence mode="wait">
          {selected && layoutImages[selected.id] && (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="hidden sm:block border border-border rounded-xl overflow-hidden bg-background"
            >
              <img src={layoutImages[selected.id]} alt={`${selected.name} alaprajz`} className="h-48 w-auto object-contain" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {layouts.map((layout, i) => {
          const isSelected = selected?.id === layout.id;
          return (
            <motion.div
              key={layout.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <div
                className={cn(
                  "cursor-pointer transition-all duration-300 h-full overflow-hidden rounded-xl",
                  isSelected
                    ? "ring-2 ring-primary shadow-xl"
                    : "hover:shadow-lg"
                )}
                onClick={() => onSelect(layout)}
              >
                {/* Image area - grey-blue bg like Knaus reference */}
                <div className="bg-muted p-6 flex items-center justify-center" style={{ minHeight: 180 }}>
                  {layoutImages[layout.id] ? (
                    <img src={layoutImages[layout.id]} alt={layout.name} className="h-40 object-contain mx-auto" />
                  ) : (
                    <span className="text-5xl block">{layout.icon}</span>
                  )}
                </div>

                {/* Bottom white info section */}
                <div className="bg-card rounded-b-xl">
                  {/* Name + chevron */}
                  <div className="flex items-center justify-between px-5 pt-4 pb-2">
                    <h3 className="text-sm font-bold text-foreground">{layout.name}</h3>
                    <ChevronRight size={16} className="text-muted-foreground" />
                  </div>

                  {/* Specs row */}
                  <div className="flex items-center gap-6 px-5 pb-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5"><Bed size={14} /> {layout.sleeps} fő</span>
                    <span className="flex items-center gap-1.5"><Users size={14} /> {model.seats}</span>
                    <span className="flex items-center gap-1.5"><Ruler size={14} /> {model.length}</span>
                  </div>

                  {isSelected && (
                    <div className="px-5 pb-4">
                      <Badge className="bg-primary text-primary-foreground w-full justify-center text-xs">✓ Kiválasztva</Badge>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── STEP 3: EQUIPMENT ─── */
function StepEquipmentContent({ selected, onToggle }: { selected: string[]; onToggle: (id: string) => void }) {
  const [openCat, setOpenCat] = useState(equipmentCategories[0]?.id);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground tracking-tight">Felszereltség</h2>
        <p className="text-muted-foreground mt-1">Válassza ki a kívánt extra felszereléseket</p>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {equipmentCategories.map((cat) => {
          const count = cat.items.filter(i => selected.includes(i.id)).length;
          return (
            <button
              key={cat.id}
              onClick={() => setOpenCat(cat.id)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2",
                openCat === cat.id
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {cat.name}
              {count > 0 && (
                <span className={cn(
                  "w-5 h-5 rounded-full text-xs flex items-center justify-center",
                  openCat === cat.id ? "bg-primary-foreground/20 text-primary-foreground" : "bg-primary text-primary-foreground"
                )}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Items */}
      <AnimatePresence mode="wait">
        {equipmentCategories.filter(c => c.id === openCat).map((cat) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-3"
          >
            {cat.items.map((item, i) => {
              const checked = item.included || selected.includes(item.id);
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card
                    className={cn(
                      "transition-all duration-200 cursor-pointer",
                      checked && !item.included && "ring-1 ring-primary bg-primary/5",
                      item.included && "opacity-60",
                    )}
                    onClick={() => !item.included && onToggle(item.id)}
                  >
                    <CardContent className="p-4 flex items-center gap-4">
                      <Checkbox
                        checked={checked}
                        disabled={item.included}
                        className="h-5 w-5"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-foreground">{item.name}</span>
                          {item.included && <Badge variant="secondary" className="text-[10px]">Alap</Badge>}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
                      </div>
                      <span className="text-sm font-bold text-foreground whitespace-nowrap">
                        {item.included ? "—" : `+ ${formatHuf(item.price)}`}
                      </span>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ─── STEP 4: SUWENOR EXTRA ─── */
function StepSuwenorContent({ selected, onToggle }: { selected: string[]; onToggle: (id: string) => void }) {
  const [openCat, setOpenCat] = useState(suwenorExtraCategories[0]?.id);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground tracking-tight">Suwenor Extra</h2>
        <p className="text-muted-foreground mt-1">Kereskedői extrák és kiegészítő szolgáltatások</p>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {suwenorExtraCategories.map((cat) => {
          const count = cat.items.filter(i => selected.includes(i.id)).length;
          return (
            <button
              key={cat.id}
              onClick={() => setOpenCat(cat.id)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2",
                openCat === cat.id
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {cat.name}
              {count > 0 && (
                <span className={cn(
                  "w-5 h-5 rounded-full text-xs flex items-center justify-center",
                  openCat === cat.id ? "bg-primary-foreground/20 text-primary-foreground" : "bg-primary text-primary-foreground"
                )}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Items */}
      <AnimatePresence mode="wait">
        {suwenorExtraCategories.filter(c => c.id === openCat).map((cat) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-3"
          >
            {cat.items.map((item) => {
              const checked = selected.includes(item.id);
              return (
                <motion.div key={item.id} whileHover={{ x: 4 }}>
                  <Card
                    className={cn(
                      "cursor-pointer transition-all",
                      checked ? "ring-1 ring-primary bg-primary/5" : "hover:bg-muted/30"
                    )}
                    onClick={() => onToggle(item.id)}
                  >
                    <CardContent className="flex items-center gap-4 p-4">
                      <Checkbox checked={checked} className="pointer-events-none" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-foreground">{item.name}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
                      </div>
                      <span className="text-sm font-bold text-foreground whitespace-nowrap">
                        + {formatHuf(item.price)}
                      </span>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ─── STEP 5: COLOR ─── */
function StepColorContent({
  model, selected, onSelect,
}: {
  model: VanModel;
  selected: ColorOption | null;
  onSelect: (c: ColorOption) => void;
}) {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-foreground tracking-tight">Szín választás</h2>
        <p className="text-muted-foreground mt-1">Válassza ki kedvenc külső színét — a jármű előnézete dinamikusan frissül</p>
      </div>

      {/* Hero vehicle with dynamic color */}
      <div className="relative rounded-2xl overflow-hidden bg-card">
        <ColoredVehicle
          src={(selected && getColorImage(model.id, selected.id)) || model.image}
          alt={model.name}
          className="rounded-2xl h-80 flex items-center justify-center bg-card"
          imgClassName="p-4 max-h-72 w-auto"
        />
        {/* Color name badge */}
        {selected && (
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30"
          >
            <Badge className="bg-card/90 backdrop-blur text-foreground text-sm px-4 py-1.5 shadow-lg border border-border gap-2">
              <div className="w-4 h-4 rounded-full border border-border" style={{ backgroundColor: selected.hex }} />
              {selected.name}
              {selected.price > 0 && <span className="text-muted-foreground">+ {formatHuf(selected.price)}</span>}
            </Badge>
          </motion.div>
        )}
      </div>

      {/* Color grid */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 max-w-3xl mx-auto">
        {colorOptions.map((color) => {
          const isSelected = selected?.id === color.id;
          return (
            <motion.button
              key={color.id}
              onClick={() => onSelect(color)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className={cn(
                "flex flex-col items-center gap-2 p-3 rounded-xl transition-all",
                isSelected ? "bg-primary/10 ring-2 ring-primary" : "hover:bg-muted/50"
              )}
            >
              <div className="relative">
                <div
                  className={cn(
                    "w-12 h-12 rounded-full shadow-inner border-2 transition-all",
                    isSelected ? "border-primary scale-110 shadow-lg" : "border-border"
                  )}
                  style={{ backgroundColor: color.hex }}
                />
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="w-6 h-6 rounded-full bg-background/80 flex items-center justify-center shadow">
                      <Check size={12} className="text-primary" />
                    </div>
                  </motion.div>
                )}
              </div>
              <span className={cn(
                "text-[11px] font-medium text-center leading-tight",
                isSelected ? "text-primary" : "text-muted-foreground"
              )}>
                {color.name}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Price info row */}
      <div className="flex flex-wrap gap-3 justify-center">
        {colorOptions.filter(c => c.price === 0).length > 0 && (
          <span className="text-xs text-muted-foreground">
            💡 <strong>Fehér</strong> színben ingyenes — metál színek felárral
          </span>
        )}
      </div>
    </div>
  );
}

/* ─── STEP 6: SUMMARY ─── */
function StepSummaryContent({ config, total, onChange }: { config: ConfigState; total: number; onChange: (p: Partial<ConfigState>) => void }) {
  const allItems = equipmentCategories.flatMap(c => c.items);
  const selectedEquip = allItems.filter(i => config.equipment.includes(i.id));
  const allSuwenor = suwenorExtraCategories.flatMap(c => c.items);
  const selectedSuwenor = allSuwenor.filter(i => config.suwenorExtras.includes(i.id));

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-foreground tracking-tight">Összegzés</h2>
        <p className="text-muted-foreground mt-1">Ellenőrizze konfigurációját és adja meg az ügyfél adatait</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Config overview - 3 cols */}
        <div className="lg:col-span-3 space-y-4">
          {config.model && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-start gap-5">
                    <ColoredVehicle
                      src={(config.color && getColorImage(config.model.id, config.color.id)) || config.model.image}
                      alt={config.model.name}
                      className="w-44 h-28 rounded-lg flex-shrink-0 bg-card"
                      imgClassName=""
                    />
                    <div className="flex-1">
                      <p className="text-lg font-bold text-foreground">{config.model.name}</p>
                      {config.layout && (
                        <p className="text-sm text-muted-foreground">{config.layout.icon} {config.layout.name}</p>
                      )}
                      {config.color && (
                        <div className="flex items-center gap-2 mt-1">
                          <div className="w-3 h-3 rounded-full border border-border" style={{ backgroundColor: config.color.hex }} />
                          <span className="text-sm text-muted-foreground">{config.color.name}</span>
                        </div>
                      )}
                    </div>
                    <p className="text-lg font-bold text-foreground">{formatHuf(config.model.basePrice)}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {(config.layout?.price ?? 0) > 0 && (
            <div className="flex justify-between px-2 text-sm">
              <span className="text-muted-foreground">Alaprajz felár ({config.layout!.name})</span>
              <span className="font-medium text-foreground">+ {formatHuf(config.layout!.price)}</span>
            </div>
          )}
          {(config.color?.price ?? 0) > 0 && (
            <div className="flex justify-between px-2 text-sm">
              <span className="text-muted-foreground">Szín felár ({config.color!.name})</span>
              <span className="font-medium text-foreground">+ {formatHuf(config.color!.price)}</span>
            </div>
          )}

          {selectedEquip.length > 0 && (
            <Card>
              <CardContent className="p-4 space-y-2">
                <p className="text-xs font-bold uppercase text-muted-foreground tracking-wider">Extra felszerelések ({selectedEquip.length})</p>
                {selectedEquip.map(item => (
                  <div key={item.id} className="flex justify-between text-sm py-1">
                    <span className="text-foreground">{item.name}</span>
                    <span className="font-medium text-foreground">+ {formatHuf(item.price)}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {selectedSuwenor.length > 0 && (
            <Card>
              <CardContent className="p-4 space-y-2">
                <p className="text-xs font-bold uppercase text-muted-foreground tracking-wider">Suwenor extrák ({selectedSuwenor.length})</p>
                {selectedSuwenor.map(item => (
                  <div key={item.id} className="flex justify-between text-sm py-1">
                    <span className="text-foreground">{item.name}</span>
                    <span className="font-medium text-foreground">+ {formatHuf(item.price)}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Separator />
          <div className="flex justify-between items-center px-2">
            <span className="text-xl font-bold text-foreground">Végösszeg</span>
            <span className="text-2xl font-bold text-primary">{formatHuf(total)}</span>
          </div>
        </div>

        {/* Customer form - 2 cols */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-5 space-y-4">
              <h3 className="text-sm font-bold uppercase text-muted-foreground tracking-wider">Ügyfél adatok</h3>
              <div className="space-y-1.5">
                <Label>Ügyfél neve *</Label>
                <Input value={config.customerName} onChange={e => onChange({ customerName: e.target.value })} placeholder="Kovács János" />
              </div>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input type="email" value={config.customerEmail} onChange={e => onChange({ customerEmail: e.target.value })} placeholder="email@pelda.hu" />
              </div>
              <div className="space-y-1.5">
                <Label>Telefon</Label>
                <Input value={config.customerPhone} onChange={e => onChange({ customerPhone: e.target.value })} placeholder="+36 20 123 4567" />
              </div>
              <div className="space-y-1.5">
                <Label>Megjegyzés</Label>
                <Textarea rows={3} value={config.notes} onChange={e => onChange({ notes: e.target.value })} placeholder="Kérések, határidő..." />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
