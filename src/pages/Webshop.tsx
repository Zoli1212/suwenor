import { ShoppingBag, Package, Tag, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const stats = [
  { label: "Termékek", value: "0", icon: Package },
  { label: "Rendelések", value: "0", icon: ShoppingBag },
  { label: "Akciók", value: "0", icon: Tag },
  { label: "Bevétel", value: "0 Ft", icon: TrendingUp },
];

export default function Webshop() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Webshop</h1>
        <p className="text-muted-foreground">Online értékesítés és rendeléskezelés</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{s.label}</CardTitle>
              <s.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <ShoppingBag className="h-12 w-12 text-muted-foreground/40 mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-1">Webshop hamarosan</h3>
          <p className="text-sm text-muted-foreground max-w-md">
            Az online áruház modul fejlesztés alatt áll. Itt fogsz tudni kiegészítőket, alkatrészeket és tartozékokat értékesíteni.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
