export const SHIFTS = [
  { value: "evening", label: "Evening" },
  { value: "weekend", label: "Weekend" },
  { value: "one-day", label: "One-day" },
  { value: "flexible", label: "Flexible" },
] as const;
export const CITIES = ["Mangaluru", "Tumakuru"] as const;
export function pay(amount: number, unit: string) {
  return `₹${amount.toLocaleString("en-IN")}/${unit}`;
}
export function fmtDate(d: string | null) {
  if (!d) return "—";
  return new Date(d + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}
export function shiftLabel(s: string) {
  return SHIFTS.find((x) => x.value === s)?.label ?? s;
}
