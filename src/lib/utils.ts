import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const copFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

export function formatCOP(value: number | null | undefined) {
  if (value == null) return "—";
  return copFormatter.format(value);
}

export function formatNumber(value: number | null | undefined, decimals = 0) {
  if (value == null) return "—";
  return new Intl.NumberFormat("es-CO", { maximumFractionDigits: decimals }).format(value);
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Bogota",
  }).format(new Date(date));
}

export function propertyCode(id: number) {
  return `MC-${String(id).padStart(6, "0")}`;
}

/** Convierte un valor de searchParams (string | string[] | undefined) a string. */
export function sp(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value || undefined;
}

export function toInt(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : undefined;
}
