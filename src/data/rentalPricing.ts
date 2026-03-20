// Pricing based on Kalkulációs lap 2026
// Főszezon: June 15 – August 31, rest is elő-/utószezon

export interface PriceTier {
  label: string;
  offSeasonPerDay: number; // nettó Ft
  peakSeasonPerDay: number; // nettó Ft
}

export const priceTiers: Record<string, PriceTier> = {
  luxus: { label: "Luxus", offSeasonPerDay: 48000, peakSeasonPerDay: 58000 },
  "premium-plus": { label: "Prémium Plusz", offSeasonPerDay: 45000, peakSeasonPerDay: 55000 },
  premium: { label: "Prémium", offSeasonPerDay: 37000, peakSeasonPerDay: 48000 },
  lakokocsi: { label: "Lakókocsi", offSeasonPerDay: 22000, peakSeasonPerDay: 25000 },
};

/** Fixed preparation fee (nettó) */
export const PREPARATION_FEE_NET = 35000;

/** ÁFA multiplier */
export const VAT_RATE = 0.27;

/** Check if a date falls in peak season (June 15 – Aug 31) */
export function isPeakSeason(date: Date): boolean {
  const m = date.getMonth(); // 0-indexed
  const d = date.getDate();
  if (m === 5 && d >= 15) return true; // June 15+
  if (m === 6) return true; // July
  if (m === 7) return true; // August
  return false;
}

/** Get the pricing tier key for a vehicle */
export function getVehiclePricingKey(
  category: string,
  equipmentLevel?: string
): string {
  if (category === "Lakókocsi") return "lakokocsi";
  return equipmentLevel || "premium";
}

/** Calculate daily rate for a vehicle based on date */
export function getDailyRate(pricingKey: string, date: Date): number {
  const tier = priceTiers[pricingKey];
  if (!tier) return 0;
  return isPeakSeason(date) ? tier.peakSeasonPerDay : tier.offSeasonPerDay;
}
