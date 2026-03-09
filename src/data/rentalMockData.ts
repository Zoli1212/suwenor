export interface RentalBooking {
  id: string;
  vehicleName: string;
  vehicleCategory: string;
  customerName: string;
  startDate: string;
  endDate: string;
  /**
   * availability = color of the bar:
   *  - "green"  → van csere jármű is, több is szabad
   *  - "orange" → a jármű OK, de nincs csere
   *  - "grey"   → van ilyen jármű, de feltételhez kötött
   *  - "red"    → nincs ilyen jármű az adott időre
   */
  availability: "green" | "orange" | "grey" | "red";
  status: "confirmed" | "pending" | "in-progress" | "completed" | "cancelled";
  notes?: string;
}

export interface RentalVehicle {
  id: string;
  name: string;
  category: string;
  plate: string;
}

export const rentalVehicles: RentalVehicle[] = [
  // Lakóautók
  { id: "v1", name: "Knaus BoxLife 600", category: "Lakóautó", plate: "ABC-500" },
  { id: "v2", name: "Knaus BoxLife 630", category: "Lakóautó", plate: "DEF-201" },
  { id: "v3", name: "Knaus BoxLife 630", category: "Lakóautó", plate: "DEF-202" },
  { id: "v4", name: "Weinsberg X-Cursion 500", category: "Lakóautó", plate: "GHI-330" },
  { id: "v5", name: "Weinsberg X-Cursion 500", category: "Lakóautó", plate: "GHI-331" },
  { id: "v6", name: "Sun Living S 70 SP", category: "Lakóautó", plate: "JKL-410" },
  { id: "v7", name: "Sun Living S 70 SP", category: "Lakóautó", plate: "JKL-411" },
  { id: "v8", name: "Chausson 35 First Line", category: "Lakóautó", plate: "STU-780" },
  { id: "v9", name: "Chausson 35 First Line", category: "Lakóautó", plate: "STU-781" },
  { id: "v10", name: "Knaus Van TI 650", category: "Lakóautó", plate: "KVT-100" },
  { id: "v11", name: "Knaus Van TI 650", category: "Lakóautó", plate: "KVT-101" },
  { id: "v12", name: "Knaus L!VE I 700", category: "Lakóautó", plate: "KLI-700" },
  // Lakókocsik
  { id: "v13", name: "Adria Altea 472 PK", category: "Lakókocsi", plate: "MNO-122" },
  { id: "v14", name: "Adria Altea 472 PK", category: "Lakókocsi", plate: "MNO-123" },
  { id: "v15", name: "Knaus Sport 400", category: "Lakókocsi", plate: "PQR-555" },
  { id: "v16", name: "Knaus Sport 400", category: "Lakókocsi", plate: "PQR-556" },
  { id: "v17", name: "Weinsberg Pepper 600", category: "Lakókocsi", plate: "VWX-900" },
  { id: "v18", name: "Weinsberg Pepper 600", category: "Lakókocsi", plate: "VWX-901" },
  { id: "v19", name: "Knaus Sport 500 UF", category: "Lakókocsi", plate: "KSU-500" },
  { id: "v20", name: "Adria Aviva 360 DD", category: "Lakókocsi", plate: "AAV-360" },
];

export const rentalBookings: RentalBooking[] = [
  // Green: van csere + több is szabad
  {
    id: "b1", vehicleName: "Knaus BoxLife 630", vehicleCategory: "Lakóautó",
    customerName: "Kovács Péter", startDate: "2026-03-09", endDate: "2026-03-15",
    availability: "green", status: "confirmed", notes: "Családi nyaralás, 4 fő",
  },
  {
    id: "b2", vehicleName: "Adria Altea 472 PK", vehicleCategory: "Lakókocsi",
    customerName: "Nagy Zoltán", startDate: "2026-03-11", endDate: "2026-03-18",
    availability: "green", status: "confirmed",
  },
  {
    id: "b3", vehicleName: "Weinsberg X-Cursion 500", vehicleCategory: "Lakóautó",
    customerName: "Szabó Anna", startDate: "2026-03-06", endDate: "2026-03-10",
    availability: "green", status: "in-progress",
  },
  {
    id: "b15", vehicleName: "Knaus Sport 400", vehicleCategory: "Lakókocsi",
    customerName: "Fehér István", startDate: "2026-03-09", endDate: "2026-03-13",
    availability: "green", status: "confirmed",
  },

  // Orange: jármű OK, de nincs csere
  {
    id: "b4", vehicleName: "Knaus L!VE I 700", vehicleCategory: "Lakóautó",
    customerName: "Tóth Gábor", startDate: "2026-03-16", endDate: "2026-03-22",
    availability: "orange", status: "pending",
  },
  {
    id: "b5", vehicleName: "Knaus Van TI 650", vehicleCategory: "Lakóautó",
    customerName: "Varga László", startDate: "2026-03-20", endDate: "2026-03-28",
    availability: "orange", status: "confirmed",
  },
  {
    id: "b6", vehicleName: "Knaus Sport 500 UF", vehicleCategory: "Lakókocsi",
    customerName: "Kiss Éva", startDate: "2026-03-12", endDate: "2026-03-14",
    availability: "orange", status: "confirmed",
  },
  {
    id: "b16", vehicleName: "Adria Aviva 360 DD", vehicleCategory: "Lakókocsi",
    customerName: "Papp Noémi", startDate: "2026-03-17", endDate: "2026-03-21",
    availability: "orange", status: "pending",
  },

  // Grey: van jármű de feltételhez kötött
  {
    id: "b7", vehicleName: "Chausson 35 First Line", vehicleCategory: "Lakóautó",
    customerName: "Horváth Tamás", startDate: "2026-03-25", endDate: "2026-04-02",
    availability: "grey", status: "pending", notes: "Húsvéti túra – szerviz visszaigazolásra vár",
  },
  {
    id: "b8", vehicleName: "Sun Living S 70 SP", vehicleCategory: "Lakóautó",
    customerName: "Molnár Katalin", startDate: "2026-03-14", endDate: "2026-03-20",
    availability: "grey", status: "pending", notes: "Biztosítás lejárat előtt – meghosszabbítás folyamatban",
  },
  {
    id: "b17", vehicleName: "Weinsberg Pepper 600", vehicleCategory: "Lakókocsi",
    customerName: "Bíró Gergő", startDate: "2026-03-22", endDate: "2026-03-26",
    availability: "grey", status: "pending", notes: "Műszaki vizsga szükséges",
  },

  // Red: nincs ilyen jármű az adott időre
  {
    id: "b9", vehicleName: "Knaus BoxLife 600", vehicleCategory: "Lakóautó",
    customerName: "Fekete Béla", startDate: "2026-03-09", endDate: "2026-03-15",
    availability: "red", status: "pending", notes: "Jármű foglalt – nincs elérhető",
  },
  {
    id: "b10", vehicleName: "Knaus Van TI 650", vehicleCategory: "Lakóautó",
    customerName: "Balogh Mária", startDate: "2026-03-20", endDate: "2026-03-28",
    availability: "red", status: "pending", notes: "Mindkét jármű foglalt az időszakra",
  },
  {
    id: "b18", vehicleName: "Chausson 35 First Line", vehicleCategory: "Lakóautó",
    customerName: "Szűcs Roland", startDate: "2026-03-10", endDate: "2026-03-16",
    availability: "red", status: "pending", notes: "Egyik sem elérhető",
  },

  // Additional mixed
  {
    id: "b11", vehicleName: "Knaus BoxLife 630", vehicleCategory: "Lakóautó",
    customerName: "Takács Réka", startDate: "2026-03-18", endDate: "2026-03-24",
    availability: "green", status: "confirmed",
  },
  {
    id: "b12", vehicleName: "Sun Living S 70 SP", vehicleCategory: "Lakóautó",
    customerName: "Farkas Dániel", startDate: "2026-03-24", endDate: "2026-03-30",
    availability: "orange", status: "pending",
  },
  {
    id: "b13", vehicleName: "Weinsberg X-Cursion 500", vehicleCategory: "Lakóautó",
    customerName: "Simon Júlia", startDate: "2026-03-14", endDate: "2026-03-19",
    availability: "green", status: "confirmed",
  },
  {
    id: "b14", vehicleName: "Adria Altea 472 PK", vehicleCategory: "Lakókocsi",
    customerName: "Mészáros Attila", startDate: "2026-03-22", endDate: "2026-03-30",
    availability: "grey", status: "pending", notes: "Kaució befizetésre vár",
  },
  {
    id: "b19", vehicleName: "Knaus Sport 400", vehicleCategory: "Lakókocsi",
    customerName: "Lukács Edit", startDate: "2026-03-19", endDate: "2026-03-25",
    availability: "orange", status: "confirmed",
  },
  {
    id: "b20", vehicleName: "Weinsberg Pepper 600", vehicleCategory: "Lakókocsi",
    customerName: "Oláh Csaba", startDate: "2026-03-09", endDate: "2026-03-12",
    availability: "green", status: "in-progress",
  },
];
