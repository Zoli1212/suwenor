import vanBoxlife from "@/assets/van-boxlife.png";
import vanBoxlifePlatinum from "@/assets/van-boxlife-platinum.png";
import vanBoxtime from "@/assets/van-boxtime.png";
import vanTourer from "@/assets/van-tourer.png";
import { suwenorExtraCategories } from "@/data/suwenorExtras";

export type Manufacturer = {
  id: string;
  name: string;
  logo: string;
  description: string;
};

export const manufacturers: Manufacturer[] = [
  {
    id: "knaus",
    name: "Knaus",
    logo: "/images/brands/knaus.png",
    description: "Német prémium lakóautók és lakókocsik gyártója, kiemelkedő minőség és innováció.",
  },
  {
    id: "weinsberg",
    name: "Weinsberg",
    logo: "/images/brands/weinsberg.png",
    description: "A Knaus csoport kiváló ár-érték arányú márkája, fiatalos dizájnnal.",
  },
  {
    id: "adria",
    name: "Adria",
    logo: "/images/brands/adria.png",
    description: "Szlovén gyártó, kizárólagos magyarországi forgalmazás, széles modellpaletta.",
  },
  {
    id: "chausson",
    name: "Chausson",
    logo: "/images/brands/chausson.png",
    description: "Francia lakóautó márka, kényelmes és jól felszerelt modellek európai minőségben.",
  },
  {
    id: "sunliving",
    name: "Sun Living",
    logo: "/images/brands/sunliving.png",
    description: "Az Adria csoport belépő szintű márkája, kiváló ár-érték arány kezdőknek.",
  },
];

export type VanModel = {
  id: string;
  name: string;
  image: string;
  basePrice: number;
  sleeps: string;
  seats: number;
  length: string;
  description: string;
};

export type LayoutOption = {
  id: string;
  name: string;
  description: string;
  price: number;
  sleeps: number;
  icon: string; // emoji placeholder
};

export type EquipmentCategory = {
  id: string;
  name: string;
  items: EquipmentItem[];
};

export type EquipmentItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  included?: boolean;
};

export type ColorOption = {
  id: string;
  name: string;
  hex: string;
  price: number;
};

export const vanModels: VanModel[] = [
  {
    id: "vanlife-540",
    name: "VANLIFE 540",
    image: vanBoxlife,
    basePrice: 18990000,
    sleeps: "2-3",
    seats: 4,
    length: "5.41 m",
    description: "Kompakt lakóautó kezdőknek és pároknak, tökéletes a városi és túra használatra.",
  },
  {
    id: "vanlife-600",
    name: "VANLIFE 600 PLATINUM",
    image: vanBoxlifePlatinum,
    basePrice: 22490000,
    sleeps: "2-4",
    seats: 4,
    length: "5.99 m",
    description: "Prémium felszereltségű lakóautó minden kényelemmel, luxus utazáshoz.",
  },
  {
    id: "vantime-640",
    name: "VANTIME 640",
    image: vanBoxtime,
    basePrice: 26990000,
    sleeps: "3-5",
    seats: 4,
    length: "6.36 m",
    description: "Családi lakóautó tágas belső térrel, konyhai és fürdőszobai egységgel.",
  },
  {
    id: "tourer-590",
    name: "TOURER 590",
    image: vanTourer,
    basePrice: 20490000,
    sleeps: "2-4",
    seats: 5,
    length: "5.99 m",
    description: "Sportos megjelenésű túrabusz, aktív életmódhoz tervezve.",
  },
];

export const layoutOptions: Record<string, LayoutOption[]> = {
  "vanlife-540": [
    { id: "l1", name: "Klasszikus", description: "Hátsó franciaágy, oldalkonyha", price: 0, sleeps: 2, icon: "🛏️" },
    { id: "l2", name: "Túra", description: "Lehajtható ágy, nagy raktér", price: 350000, sleeps: 2, icon: "🎒" },
    { id: "l3", name: "Család", description: "Emeletes ágy, étkezőből ágy", price: 590000, sleeps: 3, icon: "👨‍👩‍👦" },
  ],
  "vanlife-600": [
    { id: "l4", name: "Platinum Comfort", description: "King size ágy, zuhanyzó, nagy konyha", price: 0, sleeps: 2, icon: "👑" },
    { id: "l5", name: "Platinum Family", description: "Emeletes ágy + franciaágy, két étkezőzóna", price: 490000, sleeps: 4, icon: "👨‍👩‍👧‍👦" },
  ],
  "vantime-640": [
    { id: "l6", name: "Family Suite", description: "Hátsó franciaágy, felhajtható emeletes ágy, nagy fürdő", price: 0, sleeps: 4, icon: "🏡" },
    { id: "l7", name: "Grand Suite", description: "Hátsó keresztágy, L-konyha, szeparált zuhanyzó", price: 690000, sleeps: 3, icon: "✨" },
    { id: "l8", name: "Mega Family", description: "3 alvóhely + étkezőágy, maxi raktér", price: 890000, sleeps: 5, icon: "🚐" },
  ],
  "tourer-590": [
    { id: "l9", name: "Sport", description: "Hátsó franciaágy, kompakt konyha, kerékpártartó", price: 0, sleeps: 2, icon: "🚴" },
    { id: "l10", name: "Adventure", description: "Pop-up tető, nagy raktér, kihúzható konyha", price: 790000, sleeps: 4, icon: "⛰️" },
  ],
};

export const equipmentCategories: EquipmentCategory[] = [
  {
    id: "chassis",
    name: "Alváz & Motor",
    items: [
      { id: "e1", name: "2.2 HDi 140 LE", description: "Alapmotor, 6 fokozatú kézi váltó", price: 0, included: true },
      { id: "e2", name: "2.2 HDi 165 LE", description: "Erősebb motor, nagyobb nyomaték", price: 890000 },
      { id: "e3", name: "Automata váltó (8 fokozat)", description: "AT8 automata sebességváltó", price: 1290000 },
      { id: "e4", name: "Megerősített felfüggesztés", description: "Komfort pack rossz utakhoz", price: 490000 },
    ],
  },
  {
    id: "comfort",
    name: "Kényelem",
    items: [
      { id: "e5", name: "Klíma (lakótér)", description: "Állóklíma a lakótérben", price: 690000 },
      { id: "e6", name: "Állófűtés Webasto", description: "Dízel állófűtés", price: 590000 },
      { id: "e7", name: "Elektromos lépcsőfok", description: "Automata bejárati lépcső", price: 290000 },
      { id: "e8", name: "Árnyékoló szett", description: "Blackout sötétítők minden ablakra", price: 190000 },
    ],
  },
  {
    id: "kitchen",
    name: "Konyha & Fürdő",
    items: [
      { id: "e9", name: "150L hűtőszekrény", description: "Kompresszoros hűtő/fagyasztó", price: 490000 },
      { id: "e10", name: "Gáztűzhely + sütő", description: "3 égős gáztűzhely beépített sütővel", price: 390000 },
      { id: "e11", name: "Meleg víz bojler (10L)", description: "Gáz/elektromos vízmelegítő", price: 290000 },
      { id: "e12", name: "Szeparált zuhanyzó", description: "Külön zuhanyzófülke WC mellett", price: 590000 },
    ],
  },
  {
    id: "tech",
    name: "Technológia",
    items: [
      { id: "e13", name: "Napelem (200W)", description: "Tetőre szerelt napelemes rendszer", price: 490000 },
      { id: "e14", name: "Lítium akkumulátor (200Ah)", description: "LiFePO4 akkumulátor", price: 890000 },
      { id: "e15", name: "Multimédia csomag", description: "9\" érintőképernyő, tolatókamera, navigáció", price: 590000 },
      { id: "e16", name: "WiFi router (SIM)", description: "Beépített 4G/5G router", price: 290000 },
    ],
  },
  {
    id: "exterior",
    name: "Külső & Kiegészítők",
    items: [
      { id: "e17", name: "Markíz (3.5m)", description: "Elektromos kihúzható napellenző", price: 490000 },
      { id: "e18", name: "Kerékpártartó (2 db)", description: "Hátsó ajtóra szerelt tartó", price: 290000 },
      { id: "e19", name: "Tetőcsomagtartó", description: "Alumínium tetőrács", price: 390000 },
      { id: "e20", name: "Vonóhorog", description: "Fix vonóhorog 2000 kg", price: 290000 },
    ],
  },
];

export const colorOptions: ColorOption[] = [
  { id: "c1", name: "Fehér", hex: "#F5F5F5", price: 0 },
  { id: "c2", name: "Ezüst Metál", hex: "#C0C0C0", price: 290000 },
  { id: "c3", name: "Antracit Szürke", hex: "#4A4A4A", price: 290000 },
  { id: "c4", name: "Éjkék Metál", hex: "#1B3A5C", price: 390000 },
  { id: "c5", name: "Erdő Zöld", hex: "#2D5A3D", price: 390000 },
  { id: "c6", name: "Homok Bézs", hex: "#C4A882", price: 290000 },
  { id: "c7", name: "Vulkán Fekete", hex: "#1A1A1A", price: 390000 },
  { id: "c8", name: "Terrakotta Piros", hex: "#A0522D", price: 390000 },
];

export type ConfigState = {
  manufacturer: Manufacturer | null;
  model: VanModel | null;
  layout: LayoutOption | null;
  equipment: string[]; // equipment item ids
  suwenorExtras: string[]; // suwenor extra item ids
  color: ColorOption | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes: string;
};

export const initialConfig: ConfigState = {
  manufacturer: null,
  model: null,
  layout: null,
  equipment: [],
  suwenorExtras: [],
  color: null,
  customerName: "",
  customerEmail: "",
  customerPhone: "",
  notes: "",
};

export function calculateTotal(config: ConfigState): number {
  let total = config.model?.basePrice ?? 0;
  total += config.layout?.price ?? 0;
  total += config.color?.price ?? 0;
  const allItems = equipmentCategories.flatMap((c) => c.items);
  for (const id of config.equipment) {
    const item = allItems.find((i) => i.id === id);
    if (item) total += item.price;
  }
  // Suwenor extras
  const { suwenorExtraCategories } = require("@/data/suwenorExtras");
  const allSuwenor = suwenorExtraCategories.flatMap((c: any) => c.items);
  for (const id of config.suwenorExtras) {
    const item = allSuwenor.find((i: any) => i.id === id);
    if (item) total += item.price;
  }
  return total;
}
