import type { Sport } from "@/types";

const priceFormatter = new Intl.NumberFormat("en-BD");

// 1500 -> "৳1,500"
export function formatPrice(amount: number) {
  return `৳${priceFormatter.format(amount)}`;
}

// "2026-12-24" or an ISO date -> "24 Dec 2026"
export function formatDate(value: string) {
  const date = new Date(value.length === 10 ? `${value}T00:00:00.000Z` : value);
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

// 18 -> "6:00 PM"
export function formatHour(hour: number) {
  const h = hour % 24;
  const suffix = h < 12 ? "AM" : "PM";
  const twelve = h % 12 === 0 ? 12 : h % 12;
  return `${twelve}:00 ${suffix}`;
}

export function slotLabel(startHour: number) {
  return `${formatHour(startHour)} - ${formatHour(startHour + 1)}`;
}

export const SPORT_LABELS: Record<Sport, string> = {
  FOOTBALL: "Football",
  CRICKET: "Cricket",
  BADMINTON: "Badminton",
};

// Today in Dhaka as "YYYY-MM-DD", the same way the server calculates it.
export function todayInDhaka() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
}

export function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
