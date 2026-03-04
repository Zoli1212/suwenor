import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Save } from "lucide-react";
import { formatHuf } from "@/lib/formatCurrency";

type Props = {
  step: number;
  total: number;
  canNext: boolean;
  canFinish: boolean;
  saving: boolean;
  onPrev: () => void;
  onNext: () => void;
  onFinish: () => void;
};

export default function PriceBar({ step, total, canNext, canFinish, saving, onPrev, onNext, onFinish }: Props) {
  return (
    <div className="sticky bottom-0 z-40 bg-card/95 backdrop-blur border-t border-border px-4 sm:px-6 py-3">
      <div className="flex items-center justify-between max-w-5xl mx-auto">
        <Button variant="ghost" onClick={onPrev} disabled={step === 0}>
          <ChevronLeft size={16} /> Vissza
        </Button>

        <div className="text-center">
          <p className="text-xs text-muted-foreground">Összesen</p>
          <p className="text-xl font-bold text-foreground">{formatHuf(total)}</p>
        </div>

        {step < 4 ? (
          <Button onClick={onNext} disabled={!canNext}>
            Tovább <ChevronRight size={16} />
          </Button>
        ) : (
          <Button onClick={onFinish} disabled={!canFinish || saving} className="gap-2">
            <Save size={16} /> {saving ? "Mentés..." : "Ajánlat mentése"}
          </Button>
        )}
      </div>
    </div>
  );
}
