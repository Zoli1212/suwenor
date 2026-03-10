export interface RentalExtra {
  id: string;
  name: string;
  description: string;
  pricePerDay: number;
  icon: string;
}

export interface RentalExtraCategory {
  id: string;
  name: string;
  items: RentalExtra[];
}

export const rentalExtraCategories: RentalExtraCategory[] = [
  {
    id: "transport",
    name: "Szállítás & Tartók",
    items: [
      { id: "re1", name: "Kerékpárszállító", description: "2 kerékpár szállítására alkalmas hátsó tartó", pricePerDay: 2500, icon: "🚲" },
      { id: "re2", name: "Kerékpártartó (4 db)", description: "4 kerékpár szállítására alkalmas tartó", pricePerDay: 4000, icon: "🚲" },
      { id: "re3", name: "Tetőbox", description: "400 literes tetőbox extra csomagokhoz", pricePerDay: 3000, icon: "📦" },
      { id: "re4", name: "Vonóhorog adapter", description: "Lakókocsihoz vonóhorog adapter", pricePerDay: 1500, icon: "🔗" },
    ],
  },
  {
    id: "comfort",
    name: "Komfort & Konyha",
    items: [
      { id: "re5", name: "Napellenző", description: "Kihúzható oldalsó napellenző", pricePerDay: 2000, icon: "☀️" },
      { id: "re6", name: "Sátor előtét", description: "Lakókocsihoz csatlakoztatható előtét sátor", pricePerDay: 3500, icon: "⛺" },
      { id: "re7", name: "Grillrács", description: "Hordozható gáz grillrács készlet", pricePerDay: 2000, icon: "🔥" },
      { id: "re8", name: "Külső zuhany", description: "Meleg vizes külső zuhanyfej", pricePerDay: 1000, icon: "🚿" },
      { id: "re9", name: "Kemping szék + asztal szett", description: "4 db összecsukható szék és 1 db asztal", pricePerDay: 1500, icon: "🪑" },
    ],
  },
  {
    id: "tech",
    name: "Technológia",
    items: [
      { id: "re10", name: "WiFi hotspot", description: "Mobil WiFi korlátlan adatforgalommal", pricePerDay: 2000, icon: "📡" },
      { id: "re11", name: "Napelemes töltő", description: "Hordozható napelemes telefon/laptop töltő", pricePerDay: 1500, icon: "🔋" },
      { id: "re12", name: "GPS navigáció", description: "Lakóautó-specifikus GPS navigáció", pricePerDay: 1000, icon: "🗺️" },
    ],
  },
  {
    id: "family",
    name: "Család & Háziállat",
    items: [
      { id: "re13", name: "Gyerekülés", description: "ISOFIX gyerekülés (9-36 kg)", pricePerDay: 1500, icon: "👶" },
      { id: "re14", name: "Emeletes ágy adapter", description: "Biztonsági korláttal ellátott emeletes ágy kiegészítő", pricePerDay: 1000, icon: "🛏️" },
      { id: "re15", name: "Háziállat csomag", description: "Etető, itató, védőhuzat, rács", pricePerDay: 1500, icon: "🐾" },
      { id: "re16", name: "Sötétítő szett", description: "Teljes sötétítő garnitúra minden ablakra", pricePerDay: 800, icon: "🌙" },
    ],
  },
];
