export interface RentalBooking {
  id: string;
  vehicleName: string;
  vehiclePlate: string;
  vehicleCategory: string;
  customerName: string;
  startDate: string;
  endDate: string;
  availability: "green" | "orange" | "grey" | "red";
  status: "confirmed" | "pending" | "in-progress" | "completed" | "cancelled";
  requirements?: string;
  notes?: string;
}

export interface RentalVehicle {
  id: string;
  name: string;
  category: string;
  plate: string;
  image?: string;
  vehicleImage?: string;
  beds?: number;
  seats?: number;
  year?: number;
  // Technical specs
  equipmentLevel?: "premium" | "premium-plus" | "luxus";
  bodyType?: "cab" | "felepitmeny" | "integralt";
  lengthM?: number;
  widthM?: number;
  weightKg?: number;
  freshWater?: boolean;
  wasteWater?: boolean;
  heating?: boolean;
  gasSystem?: boolean;
  hotWater?: boolean;
  garage?: boolean;
  /** Whether there's a substitute vehicle of same model available */
  hasSubstitute?: boolean;
  /** Known issue flag */
  hasIssue?: boolean;
  issueNote?: string;
}

export const rentalVehicles: RentalVehicle[] = [
  { id: "v1", name: "Knaus BoxLife 600", category: "Lakóautó", plate: "ABC-500", image: "/images/brands/knaus.png", vehicleImage: "knaus-boxlife", beds: 3, seats: 4, year: 2025, equipmentLevel: "premium", bodyType: "cab", lengthM: 5.99, widthM: 2.05, weightKg: 3300, freshWater: true, wasteWater: true, heating: true, gasSystem: true, hotWater: true, garage: false },
  { id: "v2", name: "Knaus BoxLife 630", category: "Lakóautó", plate: "DEF-201", image: "/images/brands/knaus.png", vehicleImage: "knaus-boxlife", beds: 4, seats: 5, year: 2025, equipmentLevel: "premium-plus", bodyType: "cab", lengthM: 6.36, widthM: 2.05, weightKg: 3500, freshWater: true, wasteWater: true, heating: true, gasSystem: true, hotWater: true, garage: false },
  { id: "v3", name: "Knaus BoxLife 630", category: "Lakóautó", plate: "DEF-202", image: "/images/brands/knaus.png", vehicleImage: "knaus-boxlife", beds: 4, seats: 5, year: 2024, equipmentLevel: "premium", bodyType: "cab", lengthM: 6.36, widthM: 2.05, weightKg: 3500, freshWater: true, wasteWater: true, heating: true, gasSystem: true, hotWater: false, garage: false },
  { id: "v4", name: "Weinsberg X-Cursion 500", category: "Lakóautó", plate: "GHI-330", image: "/images/brands/weinsberg.png", vehicleImage: "weinsberg-xcursion", beds: 4, seats: 5, year: 2025, equipmentLevel: "premium", bodyType: "felepitmeny", lengthM: 5.99, widthM: 2.20, weightKg: 3200, freshWater: true, wasteWater: true, heating: true, gasSystem: true, hotWater: true, garage: false },
  { id: "v5", name: "Weinsberg X-Cursion 500", category: "Lakóautó", plate: "GHI-331", image: "/images/brands/weinsberg.png", vehicleImage: "weinsberg-xcursion", beds: 4, seats: 5, year: 2024, equipmentLevel: "premium", bodyType: "felepitmeny", lengthM: 5.99, widthM: 2.20, weightKg: 3200, freshWater: true, wasteWater: true, heating: true, gasSystem: true, hotWater: false, garage: false, hasIssue: true, issueNote: "Hűtő javítás alatt" },
  { id: "v6", name: "Sun Living S 70 SP", category: "Lakóautó", plate: "JKL-410", image: "/images/brands/sunliving.png", vehicleImage: "sunliving-s70", beds: 5, seats: 6, year: 2025, equipmentLevel: "premium-plus", bodyType: "felepitmeny", lengthM: 6.99, widthM: 2.30, weightKg: 3500, freshWater: true, wasteWater: true, heating: true, gasSystem: true, hotWater: true, garage: true },
  { id: "v7", name: "Sun Living S 70 SP", category: "Lakóautó", plate: "JKL-411", image: "/images/brands/sunliving.png", vehicleImage: "sunliving-s70", beds: 5, seats: 6, year: 2024, equipmentLevel: "premium", bodyType: "felepitmeny", lengthM: 6.99, widthM: 2.30, weightKg: 3500, freshWater: true, wasteWater: true, heating: true, gasSystem: true, hotWater: true, garage: true },
  { id: "v8", name: "Chausson 35 First Line", category: "Lakóautó", plate: "STU-780", image: "/images/brands/chausson.png", vehicleImage: "chausson-firstline", beds: 5, seats: 6, year: 2025, equipmentLevel: "luxus", bodyType: "felepitmeny", lengthM: 6.99, widthM: 2.30, weightKg: 3600, freshWater: true, wasteWater: true, heating: true, gasSystem: true, hotWater: true, garage: true },
  { id: "v9", name: "Chausson 35 First Line", category: "Lakóautó", plate: "STU-781", image: "/images/brands/chausson.png", vehicleImage: "chausson-firstline", beds: 5, seats: 6, year: 2024, equipmentLevel: "premium-plus", bodyType: "felepitmeny", lengthM: 6.99, widthM: 2.30, weightKg: 3600, freshWater: true, wasteWater: true, heating: true, gasSystem: true, hotWater: true, garage: true },
  { id: "v10", name: "Knaus Van TI 650", category: "Lakóautó", plate: "KVT-100", image: "/images/brands/knaus.png", vehicleImage: "knaus-vanti", beds: 4, seats: 4, year: 2025, equipmentLevel: "luxus", bodyType: "integralt", lengthM: 6.56, widthM: 2.20, weightKg: 3800, freshWater: true, wasteWater: true, heating: true, gasSystem: true, hotWater: true, garage: true },
  { id: "v11", name: "Knaus Van TI 650", category: "Lakóautó", plate: "KVT-101", image: "/images/brands/knaus.png", vehicleImage: "knaus-vanti", beds: 4, seats: 4, year: 2024, equipmentLevel: "premium-plus", bodyType: "integralt", lengthM: 6.56, widthM: 2.20, weightKg: 3800, freshWater: true, wasteWater: true, heating: true, gasSystem: true, hotWater: true, garage: true },
  { id: "v12", name: "Knaus L!VE I 700", category: "Lakóautó", plate: "KLI-700", image: "/images/brands/knaus.png", vehicleImage: "knaus-live", beds: 6, seats: 6, year: 2025, equipmentLevel: "luxus", bodyType: "integralt", lengthM: 7.38, widthM: 2.30, weightKg: 4200, freshWater: true, wasteWater: true, heating: true, gasSystem: true, hotWater: true, garage: true },
  { id: "v13", name: "Adria Altea 472 PK", category: "Lakókocsi", plate: "MNO-122", image: "/images/brands/adria.png", vehicleImage: "adria-altea", beds: 4, seats: 0, year: 2025, equipmentLevel: "premium", lengthM: 6.60, widthM: 2.30, weightKg: 1200, freshWater: true, wasteWater: false, heating: true, gasSystem: true, hotWater: false, garage: false },
  { id: "v14", name: "Adria Altea 472 PK", category: "Lakókocsi", plate: "MNO-123", image: "/images/brands/adria.png", vehicleImage: "adria-altea", beds: 4, seats: 0, year: 2024, equipmentLevel: "premium", lengthM: 6.60, widthM: 2.30, weightKg: 1200, freshWater: true, wasteWater: false, heating: true, gasSystem: true, hotWater: false, garage: false },
  { id: "v15", name: "Knaus Sport 400", category: "Lakókocsi", plate: "PQR-555", image: "/images/brands/knaus.png", vehicleImage: "knaus-sport", beds: 3, seats: 0, year: 2025, equipmentLevel: "premium", lengthM: 5.50, widthM: 2.10, weightKg: 1000, freshWater: true, wasteWater: false, heating: true, gasSystem: true, hotWater: false, garage: false },
  { id: "v16", name: "Knaus Sport 400", category: "Lakókocsi", plate: "PQR-556", image: "/images/brands/knaus.png", vehicleImage: "knaus-sport", beds: 3, seats: 0, year: 2024, equipmentLevel: "premium", lengthM: 5.50, widthM: 2.10, weightKg: 1000, freshWater: true, wasteWater: false, heating: false, gasSystem: true, hotWater: false, garage: false },
  { id: "v17", name: "Weinsberg Pepper 600", category: "Lakókocsi", plate: "VWX-900", image: "/images/brands/weinsberg.png", vehicleImage: "weinsberg-pepper", beds: 5, seats: 0, year: 2025, equipmentLevel: "premium-plus", lengthM: 7.20, widthM: 2.30, weightKg: 1400, freshWater: true, wasteWater: true, heating: true, gasSystem: true, hotWater: true, garage: false },
  { id: "v18", name: "Weinsberg Pepper 600", category: "Lakókocsi", plate: "VWX-901", image: "/images/brands/weinsberg.png", vehicleImage: "weinsberg-pepper", beds: 5, seats: 0, year: 2024, equipmentLevel: "premium", lengthM: 7.20, widthM: 2.30, weightKg: 1400, freshWater: true, wasteWater: true, heating: true, gasSystem: true, hotWater: false, garage: false },
  { id: "v19", name: "Knaus Sport 500 UF", category: "Lakókocsi", plate: "KSU-500", image: "/images/brands/knaus.png", vehicleImage: "knaus-sport", beds: 4, seats: 0, year: 2025, equipmentLevel: "premium-plus", lengthM: 6.30, widthM: 2.20, weightKg: 1200, freshWater: true, wasteWater: true, heating: true, gasSystem: true, hotWater: true, garage: false },
  { id: "v20", name: "Adria Aviva 360 DD", category: "Lakókocsi", plate: "AAV-360", image: "/images/brands/adria.png", vehicleImage: "adria-altea", beds: 3, seats: 0, year: 2024, equipmentLevel: "premium", lengthM: 5.80, widthM: 2.10, weightKg: 1050, freshWater: true, wasteWater: false, heating: true, gasSystem: true, hotWater: false, garage: false },
];

export const rentalBookings: RentalBooking[] = [
  {
    id: "b1", vehicleName: "Knaus BoxLife 630", vehiclePlate: "DEF-201", vehicleCategory: "Lakóautó",
    customerName: "Kovács Péter", startDate: "2026-03-09", endDate: "2026-03-15",
    availability: "green", status: "confirmed", requirements: "4 fő, kerékpárszállító, sátor",
  },
  {
    id: "b2", vehicleName: "Adria Altea 472 PK", vehiclePlate: "MNO-122", vehicleCategory: "Lakókocsi",
    customerName: "Nagy Zoltán", startDate: "2026-03-11", endDate: "2026-03-18",
    availability: "green", status: "confirmed", requirements: "2 fő, háziállat, vonóhorog",
  },
  {
    id: "b3", vehicleName: "Weinsberg X-Cursion 500", vehiclePlate: "GHI-330", vehicleCategory: "Lakóautó",
    customerName: "Szabó Anna", startDate: "2026-03-06", endDate: "2026-03-10",
    availability: "green", status: "in-progress", requirements: "2 fő, wifi, napellenző",
  },
  {
    id: "b15", vehicleName: "Knaus Sport 400", vehiclePlate: "PQR-555", vehicleCategory: "Lakókocsi",
    customerName: "Fehér István", startDate: "2026-03-09", endDate: "2026-03-13",
    availability: "green", status: "confirmed", requirements: "3 fő, gyerekülés, sötétítő",
  },
  {
    id: "b4", vehicleName: "Knaus L!VE I 700", vehiclePlate: "KLI-700", vehicleCategory: "Lakóautó",
    customerName: "Tóth Gábor", startDate: "2026-03-16", endDate: "2026-03-22",
    availability: "orange", status: "pending", requirements: "5 fő, kerékpárszállító, grillrács",
    notes: "Szerviz visszaigazolásra vár",
  },
  {
    id: "b5", vehicleName: "Knaus Van TI 650", vehiclePlate: "KVT-100", vehicleCategory: "Lakóautó",
    customerName: "Varga László", startDate: "2026-03-20", endDate: "2026-03-28",
    availability: "orange", status: "confirmed", requirements: "2 fő, háziállat, külső zuhany",
    notes: "Biztosítás meghosszabbítás folyamatban",
  },
  {
    id: "b6", vehicleName: "Knaus Sport 500 UF", vehiclePlate: "KSU-500", vehicleCategory: "Lakókocsi",
    customerName: "Kiss Éva", startDate: "2026-03-12", endDate: "2026-03-14",
    availability: "orange", status: "confirmed", requirements: "4 fő, emeletes ágy",
  },
  {
    id: "b16", vehicleName: "Adria Aviva 360 DD", vehiclePlate: "AAV-360", vehicleCategory: "Lakókocsi",
    customerName: "Papp Noémi", startDate: "2026-03-17", endDate: "2026-03-21",
    availability: "orange", status: "pending", requirements: "2 fő, klíma, napelemes töltő",
    notes: "Műszaki vizsga szükséges",
  },
  {
    id: "b7", vehicleName: "Chausson 35 First Line", vehiclePlate: "STU-780", vehicleCategory: "Lakóautó",
    customerName: "Horváth Tamás", startDate: "2026-03-25", endDate: "2026-04-02",
    availability: "grey", status: "pending", requirements: "6 fő, kerékpárszállító, sátor, grillrács",
    notes: "Előleg befizetése: 2026.03.18-ig",
  },
  {
    id: "b8", vehicleName: "Sun Living S 70 SP", vehiclePlate: "JKL-410", vehicleCategory: "Lakóautó",
    customerName: "Molnár Katalin", startDate: "2026-03-14", endDate: "2026-03-20",
    availability: "grey", status: "pending", requirements: "3 fő, gyerekülés, háziállat",
    notes: "Előleg befizetése: 2026.03.10-ig",
  },
  {
    id: "b17", vehicleName: "Weinsberg Pepper 600", vehiclePlate: "VWX-900", vehicleCategory: "Lakókocsi",
    customerName: "Bíró Gergő", startDate: "2026-03-22", endDate: "2026-03-26",
    availability: "grey", status: "pending", requirements: "2 fő, vonóhorog, kerékpártartó",
    notes: "Előleg befizetése: 2026.03.16-ig",
  },
  {
    id: "b9", vehicleName: "Knaus BoxLife 600", vehiclePlate: "ABC-500", vehicleCategory: "Lakóautó",
    customerName: "Fekete Béla", startDate: "2026-03-09", endDate: "2026-03-15",
    availability: "red", status: "pending", requirements: "4 fő, kerékpárszállító, wifi",
    notes: "Jármű foglalt – nincs elérhető",
  },
  {
    id: "b10", vehicleName: "Knaus Van TI 650", vehiclePlate: "KVT-101", vehicleCategory: "Lakóautó",
    customerName: "Balogh Mária", startDate: "2026-03-20", endDate: "2026-03-28",
    availability: "red", status: "pending", requirements: "5 fő, emeletes ágy, háziállat",
    notes: "Mindkét jármű foglalt az időszakra",
  },
  {
    id: "b18", vehicleName: "Chausson 35 First Line", vehiclePlate: "STU-781", vehicleCategory: "Lakóautó",
    customerName: "Szűcs Roland", startDate: "2026-03-10", endDate: "2026-03-16",
    availability: "red", status: "pending", requirements: "3 fő, napellenző, sátor",
    notes: "Egyik sem elérhető",
  },
  {
    id: "b11", vehicleName: "Knaus BoxLife 630", vehiclePlate: "DEF-202", vehicleCategory: "Lakóautó",
    customerName: "Takács Réka", startDate: "2026-03-18", endDate: "2026-03-24",
    availability: "green", status: "confirmed", requirements: "2 fő, wifi, klíma",
  },
  {
    id: "b12", vehicleName: "Sun Living S 70 SP", vehiclePlate: "JKL-411", vehicleCategory: "Lakóautó",
    customerName: "Farkas Dániel", startDate: "2026-03-24", endDate: "2026-03-30",
    availability: "orange", status: "pending", requirements: "4 fő, kerékpárszállító, külső zuhany",
  },
  {
    id: "b13", vehicleName: "Weinsberg X-Cursion 500", vehiclePlate: "GHI-331", vehicleCategory: "Lakóautó",
    customerName: "Simon Júlia", startDate: "2026-03-14", endDate: "2026-03-19",
    availability: "green", status: "confirmed", requirements: "2 fő, háziállat",
  },
  {
    id: "b14", vehicleName: "Adria Altea 472 PK", vehiclePlate: "MNO-123", vehicleCategory: "Lakókocsi",
    customerName: "Mészáros Attila", startDate: "2026-03-22", endDate: "2026-03-30",
    availability: "grey", status: "pending", requirements: "3 fő, sötétítő, napelemes töltő",
    notes: "Előleg befizetése: 2026.03.17-ig",
  },
  {
    id: "b19", vehicleName: "Knaus Sport 400", vehiclePlate: "PQR-556", vehicleCategory: "Lakókocsi",
    customerName: "Lukács Edit", startDate: "2026-03-19", endDate: "2026-03-25",
    availability: "orange", status: "confirmed", requirements: "4 fő, gyerekülés, emeletes ágy",
  },
  {
    id: "b20", vehicleName: "Weinsberg Pepper 600", vehiclePlate: "VWX-901", vehicleCategory: "Lakókocsi",
    customerName: "Oláh Csaba", startDate: "2026-03-09", endDate: "2026-03-12",
    availability: "green", status: "in-progress", requirements: "2 fő, kerékpártartó",
  },
];
