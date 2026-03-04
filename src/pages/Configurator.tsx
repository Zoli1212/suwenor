import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ConfigState, initialConfig, calculateTotal, type VanModel, type LayoutOption, type ColorOption } from "@/data/configuratorData";
import StepIndicator from "@/components/configurator/StepIndicator";
import StepModel from "@/components/configurator/StepModel";
import StepLayout from "@/components/configurator/StepLayout";
import StepEquipment from "@/components/configurator/StepEquipment";
import StepColor from "@/components/configurator/StepColor";
import StepSummary from "@/components/configurator/StepSummary";
import PriceBar from "@/components/configurator/PriceBar";

export default function Configurator() {
  const [step, setStep] = useState(0);
  const [config, setConfig] = useState<ConfigState>(initialConfig);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const total = calculateTotal(config);

  function selectModel(m: VanModel) {
    setConfig((c) => ({ ...c, model: m, layout: null }));
  }
  function selectLayout(l: LayoutOption) {
    setConfig((c) => ({ ...c, layout: l }));
  }
  function toggleEquipment(id: string) {
    setConfig((c) => ({
      ...c,
      equipment: c.equipment.includes(id) ? c.equipment.filter((e) => e !== id) : [...c.equipment, id],
    }));
  }
  function selectColor(c: ColorOption) {
    setConfig((prev) => ({ ...prev, color: c }));
  }
  function updateConfig(partial: Partial<ConfigState>) {
    setConfig((c) => ({ ...c, ...partial }));
  }

  const canNext = [
    !!config.model,
    !!config.layout,
    true, // equipment is optional
    !!config.color,
    !!config.customerName.trim(),
  ][step];

  function next() {
    if (canNext && step < 4) setStep(step + 1);
  }
  function prev() {
    if (step > 0) setStep(step - 1);
  }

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

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col">
      <StepIndicator current={step} />

      <div className="flex-1 px-2 sm:px-4 pb-24">
        {step === 0 && <StepModel selected={config.model} onSelect={selectModel} />}
        {step === 1 && config.model && <StepLayout model={config.model} selected={config.layout} onSelect={selectLayout} />}
        {step === 2 && <StepEquipment selected={config.equipment} onToggle={toggleEquipment} />}
        {step === 3 && config.model && <StepColor model={config.model} selected={config.color} onSelect={selectColor} />}
        {step === 4 && <StepSummary config={config} onChange={updateConfig} />}
      </div>

      <PriceBar
        step={step}
        total={total}
        canNext={canNext}
        canFinish={!!config.customerName.trim() && !!config.model}
        saving={saving}
        onPrev={prev}
        onNext={next}
        onFinish={finish}
      />
    </div>
  );
}
