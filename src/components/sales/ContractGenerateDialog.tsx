import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { formatHuf } from "@/lib/formatCurrency";
import { FileText, Download, Printer } from "lucide-react";

type Quote = {
  id: string;
  quote_number: string;
  customer_name: string;
  vehicle: string;
  total_amount: number;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quote: Quote | null;
  onGenerate: (data: { contract_number: string; customer_name: string; vehicle: string; amount: number; advance: number; advance_status: string }) => void;
  generating?: boolean;
};

export default function ContractGenerateDialog({ open, onOpenChange, quote, onGenerate, generating }: Props) {
  const [advancePercent, setAdvancePercent] = useState(30);
  const [showProforma, setShowProforma] = useState(false);

  if (!quote) return null;

  const advanceAmount = Math.round(quote.total_amount * (advancePercent / 100));
  const contractNumber = `SZ-${Date.now().toString(36).toUpperCase()}`;

  function handleGenerate() {
    onGenerate({
      contract_number: contractNumber,
      customer_name: quote.customer_name,
      vehicle: quote.vehicle,
      amount: quote.total_amount,
      advance: advanceAmount,
      advance_status: "Várakozik",
    });
  }

  function handlePrint() {
    setShowProforma(true);
    setTimeout(() => {
      window.print();
      setShowProforma(false);
    }, 300);
  }

  if (showProforma) {
    return (
      <ProformaInvoice
        contractNumber={contractNumber}
        quote={quote}
        advanceAmount={advanceAmount}
        advancePercent={advancePercent}
        onClose={() => setShowProforma(false)}
      />
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText size={20} className="text-primary" />
            Szerződés generálása
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Quote info */}
          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            <p className="text-xs font-bold uppercase text-muted-foreground tracking-wide">Ajánlat alapján</p>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Ajánlat szám</span>
              <span className="font-medium text-foreground">{quote.quote_number}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Ügyfél</span>
              <span className="font-medium text-foreground">{quote.customer_name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Jármű</span>
              <span className="font-medium text-foreground">{quote.vehicle}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-sm">
              <span className="font-bold text-foreground">Végösszeg</span>
              <span className="font-bold text-primary text-lg">{formatHuf(quote.total_amount)}</span>
            </div>
          </div>

          {/* Advance settings */}
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase text-muted-foreground tracking-wide">Előleg beállítás</p>

            <div className="flex items-center gap-4">
              <div className="flex-1">
                <Label className="text-xs text-muted-foreground">Előleg mértéke</Label>
                <Slider
                  value={[advancePercent]}
                  onValueChange={([v]) => setAdvancePercent(v)}
                  min={10}
                  max={100}
                  step={5}
                  className="mt-2"
                />
              </div>
              <div className="w-20">
                <Input
                  type="number"
                  value={advancePercent}
                  onChange={(e) => {
                    const v = Math.max(10, Math.min(100, Number(e.target.value)));
                    setAdvancePercent(v);
                  }}
                  className="text-center text-sm font-bold"
                  min={10}
                  max={100}
                />
              </div>
              <span className="text-sm font-medium text-muted-foreground">%</span>
            </div>

            <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 flex justify-between items-center">
              <span className="text-sm font-medium text-foreground">Díjbekérő összege</span>
              <span className="text-xl font-bold text-primary">{formatHuf(advanceAmount)}</span>
            </div>
          </div>

          {/* Contract number preview */}
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Szerződés szám</Label>
            <Input value={contractNumber} readOnly className="bg-muted/50 font-mono text-sm" />
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={handlePrint} className="gap-2">
            <Printer size={14} /> Díjbekérő nyomtatás
          </Button>
          <Button onClick={handleGenerate} disabled={generating} className="gap-2">
            <FileText size={14} /> {generating ? "Generálás..." : "Szerződés + Díjbekérő létrehozása"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ─── PROFORMA INVOICE (print view) ─── */
function ProformaInvoice({
  contractNumber,
  quote,
  advanceAmount,
  advancePercent,
  onClose,
}: {
  contractNumber: string;
  quote: Quote;
  advanceAmount: number;
  advancePercent: number;
  onClose: () => void;
}) {
  const today = new Date().toLocaleDateString("hu-HU");
  const dueDate = new Date(Date.now() + 8 * 86400000).toLocaleDateString("hu-HU");

  return (
    <div className="fixed inset-0 z-[100] bg-background">
      {/* Screen-only toolbar */}
      <div className="print:hidden flex items-center justify-between p-4 border-b border-border bg-card">
        <h2 className="text-sm font-bold text-foreground">Díjbekérő előnézet</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={onClose}>Vissza</Button>
          <Button size="sm" onClick={() => window.print()} className="gap-1">
            <Printer size={14} /> Nyomtatás / PDF
          </Button>
        </div>
      </div>

      {/* Printable content */}
      <div className="max-w-[210mm] mx-auto p-8 print:p-12 space-y-8 text-foreground print:text-black">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <img src="/images/suwenor-logo.png" alt="Suwenor" className="h-12 mb-3" />
            <p className="text-xs text-muted-foreground print:text-gray-500">Suwenor Kft.</p>
            <p className="text-xs text-muted-foreground print:text-gray-500">Budapest, Példa u. 1.</p>
          </div>
          <div className="text-right">
            <h1 className="text-2xl font-bold tracking-tight">DÍJBEKÉRŐ</h1>
            <p className="text-sm text-muted-foreground print:text-gray-500 mt-1">Előlegszámla</p>
          </div>
        </div>

        {/* Meta */}
        <div className="grid grid-cols-2 gap-6 text-sm">
          <div className="space-y-1">
            <p><span className="text-muted-foreground print:text-gray-500">Szerződés szám:</span> <strong>{contractNumber}</strong></p>
            <p><span className="text-muted-foreground print:text-gray-500">Ajánlat szám:</span> <strong>{quote.quote_number}</strong></p>
            <p><span className="text-muted-foreground print:text-gray-500">Kelt:</span> {today}</p>
            <p><span className="text-muted-foreground print:text-gray-500">Fizetési határidő:</span> <strong>{dueDate}</strong></p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase text-muted-foreground print:text-gray-500 tracking-wide">Vevő</p>
            <p className="font-semibold text-base">{quote.customer_name}</p>
          </div>
        </div>

        {/* Table */}
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-foreground print:border-black">
              <th className="text-left py-2 font-bold">Tétel</th>
              <th className="text-right py-2 font-bold">Összeg</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border print:border-gray-300">
              <td className="py-3">
                <p className="font-medium">{quote.vehicle}</p>
                <p className="text-xs text-muted-foreground print:text-gray-500">Teljes konfiguráció ára</p>
              </td>
              <td className="text-right py-3 font-medium">{formatHuf(quote.total_amount)}</td>
            </tr>
            <tr className="border-b border-border print:border-gray-300">
              <td className="py-3">
                <p className="font-medium">Előleg ({advancePercent}%)</p>
                <p className="text-xs text-muted-foreground print:text-gray-500">Díjbekérő szerinti összeg</p>
              </td>
              <td className="text-right py-3 font-bold text-lg">{formatHuf(advanceAmount)}</td>
            </tr>
          </tbody>
        </table>

        {/* Total */}
        <div className="flex justify-end">
          <div className="bg-muted/50 print:bg-gray-100 rounded-lg p-5 w-72 space-y-2">
            <div className="flex justify-between text-sm">
              <span>Teljes ár</span>
              <span>{formatHuf(quote.total_amount)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Előleg ({advancePercent}%)</span>
              <span className="font-bold">{formatHuf(advanceAmount)}</span>
            </div>
            <div className="border-t border-border print:border-gray-300 pt-2 flex justify-between">
              <span className="font-bold">Fizetendő</span>
              <span className="font-bold text-xl">{formatHuf(advanceAmount)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-xs text-muted-foreground print:text-gray-500 space-y-1 pt-4 border-t border-border print:border-gray-300">
          <p>Kérjük, az előleg összegét a fent megjelölt fizetési határidőig szíveskedjen átutalni.</p>
          <p>A közlemény rovatba kérjük feltüntetni a szerződés számot: <strong>{contractNumber}</strong></p>
        </div>
      </div>
    </div>
  );
}
