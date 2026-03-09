export interface RentalBooking {
  id: string;
  vehicleName: string;
  vehicleCategory: string;
  customerName: string;
  startDate: string; // ISO date
  endDate: string;   // ISO date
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
  { id: "v1", name: "Knaus BoxLife 600", category: "Lakóautó", plate: "ABC-500" },
  { id: "v2", name: "Knaus BoxLife 630", category: "Lakóautó", plate: "DEF-201" },
  { id: "v3", name: "Weinsberg X-Cursion 500", category: "Lakóautó", plate: "GHI-330" },
  { id: "v4", name: "Sun Living S 70 SP", category: "Lakóautó", plate: "JKL-410" },
  { id: "v5", name: "Adria Altea 472 PK", category: "Lakókocsi", plate: "MNO-122" },
  { id: "v6", name: "Knaus Sport 400", category: "Lakókocsi", plate: "PQR-555" },
  { id: "v7", name: "Chausson 35 First Line", category: "Lakóautó", plate: "STU-780" },
  { id: "v8", name: "Weinsberg Pepper 600", category: "Lakókocsi", plate: "VWX-900" },
];

export const rentalBookings: RentalBooking[] = [
  {
    id: "b1",
    vehicleName: "Knaus BoxLife 600",
    vehicleCategory: "Lakóautó",
    customerName: "Kovács Péter",
    startDate: "2026-03-09",
    endDate: "2026-03-15",
    status: "in-progress",
    notes: "Családi nyaralás, 4 fő",
  },
  {
    id: "b2",
    vehicleName: "Adria Altea 472 PK",
    vehicleCategory: "Lakókocsi",
    customerName: "Nagy Zoltán",
    startDate: "2026-03-11",
    endDate: "2026-03-18",
    status: "confirmed",
  },
  {
    id: "b3",
    vehicleName: "Weinsberg X-Cursion 500",
    vehicleCategory: "Lakóautó",
    customerName: "Szabó Anna",
    startDate: "2026-03-06",
    endDate: "2026-03-10",
    status: "in-progress",
  },
  {
    id: "b4",
    vehicleName: "Sun Living S 70 SP",
    vehicleCategory: "Lakóautó",
    customerName: "Tóth Gábor",
    startDate: "2026-03-16",
    endDate: "2026-03-22",
    status: "pending",
  },
  {
    id: "b5",
    vehicleName: "Knaus BoxLife 630",
    vehicleCategory: "Lakóautó",
    customerName: "Varga László",
    startDate: "2026-03-20",
    endDate: "2026-03-28",
    status: "confirmed",
  },
  {
    id: "b6",
    vehicleName: "Knaus Sport 400",
    vehicleCategory: "Lakókocsi",
    customerName: "Kiss Éva",
    startDate: "2026-03-12",
    endDate: "2026-03-14",
    status: "confirmed",
  },
  {
    id: "b7",
    vehicleName: "Chausson 35 First Line",
    vehicleCategory: "Lakóautó",
    customerName: "Horváth Tamás",
    startDate: "2026-03-25",
    endDate: "2026-04-02",
    status: "pending",
    notes: "Húsvéti túra",
  },
  {
    id: "b8",
    vehicleName: "Weinsberg Pepper 600",
    vehicleCategory: "Lakókocsi",
    customerName: "Molnár Katalin",
    startDate: "2026-03-01",
    endDate: "2026-03-07",
    status: "completed",
  },
  {
    id: "b9",
    vehicleName: "Knaus BoxLife 600",
    vehicleCategory: "Lakóautó",
    customerName: "Fekete Béla",
    startDate: "2026-03-18",
    endDate: "2026-03-24",
    status: "confirmed",
  },
  {
    id: "b10",
    vehicleName: "Adria Altea 472 PK",
    vehicleCategory: "Lakókocsi",
    customerName: "Balogh Mária",
    startDate: "2026-03-22",
    endDate: "2026-03-30",
    status: "pending",
  },
];
