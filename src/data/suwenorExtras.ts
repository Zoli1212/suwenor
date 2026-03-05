export type SuwenorExtraItem = {
  id: string;
  name: string;
  description: string;
  price: number;
};

export type SuwenorExtraCategory = {
  id: string;
  name: string;
  items: SuwenorExtraItem[];
};

export const suwenorExtraCategories: SuwenorExtraCategory[] = [
  {
    id: "climate",
    name: "Klíma & Komfort",
    items: [
      { id: "sx1", name: "Állóklíma beszerelés", description: "Truma Aventa Comfort klímaberendezés beszerelése", price: 890000 },
      { id: "sx2", name: "Klíma előkészítés", description: "Vezetékezés és tartó előkészítése utólagos klímához", price: 290000 },
      { id: "sx3", name: "Fűtésrendszer bővítés", description: "Alde padlófűtés kiegészítő kör beszerelése", price: 590000 },
    ],
  },
  {
    id: "suspension",
    name: "Légrugó & Futómű",
    items: [
      { id: "sx4", name: "Hátsó légrugó szett", description: "Goldschmitt légrugó hátsó tengelyre, komfortosabb rugózás", price: 690000 },
      { id: "sx5", name: "Teljes légrugózás", description: "Első és hátsó tengely légrugó rendszer, nívószabályzóval", price: 1290000 },
      { id: "sx6", name: "Stabilizátor csomag", description: "AL-KO stabilizátor rúd első és hátsó tengelyre", price: 390000 },
    ],
  },
  {
    id: "security",
    name: "Biztonság & Védelem",
    items: [
      { id: "sx7", name: "Riasztórendszer", description: "GPS-es riasztórendszer mozgásérzékelővel és mobilértesítéssel", price: 490000 },
      { id: "sx8", name: "Mechanikus ajtózár", description: "Megerősített többpontos zárbetét minden ajtóra", price: 290000 },
      { id: "sx9", name: "Ablakbiztonsági fólia", description: "Betörésgátló biztonsági fólia minden ablakra", price: 190000 },
      { id: "sx10", name: "Széf beépítés", description: "Beépített értékmegőrző széf a vezetőfülkében", price: 190000 },
    ],
  },
  {
    id: "solar",
    name: "Napelem & Energia",
    items: [
      { id: "sx11", name: "Napelem 200W bővítés", description: "Kiegészítő 200W napelemes panel tetőre szerelve", price: 390000 },
      { id: "sx12", name: "Napelem 400W rendszer", description: "Komplett 400W napelemes rendszer MPPT töltésvezérlővel", price: 690000 },
      { id: "sx13", name: "Akkumulátor bővítés 100Ah", description: "Kiegészítő 100Ah LiFePO4 akkumulátor", price: 590000 },
      { id: "sx14", name: "Akkumulátor bővítés 200Ah", description: "Kiegészítő 200Ah LiFePO4 akkumulátor rendszer", price: 990000 },
      { id: "sx15", name: "Inverter 2000W", description: "Tiszta szinuszos 2000W inverter 230V-os fogyasztókhoz", price: 390000 },
    ],
  },
];

export function calculateSuwenorTotal(selectedIds: string[]): number {
  const allItems = suwenorExtraCategories.flatMap((c) => c.items);
  return selectedIds.reduce((sum, id) => {
    const item = allItems.find((i) => i.id === id);
    return sum + (item?.price ?? 0);
  }, 0);
}
