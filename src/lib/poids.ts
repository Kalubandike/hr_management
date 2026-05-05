import { formatNumber } from "./number";

export function calculatePoids(kg: number): { value: number; unit: string } {
  if (kg >= 1000) {
    return { value: parseFloat((kg / 1000).toString()), unit: "T" };
  }
  return { value: parseFloat(kg.toString()), unit: "Kg" };
}

export function formatPoids(rawKg: number | string): string {
  const kg = typeof rawKg === "string" ? parseFloat(rawKg) : rawKg;

  if (isNaN(kg)) return "0 kg";

  const format = (value: number) => {
    const decimalPart = value.toString().split(".")[1];
    return decimalPart && decimalPart.length > 2
      ? value.toString()
      : value.toString();
  };

  if (kg >= 1000) {
    const tonnes = kg / 1000;
    return `${formatNumber(Number(format(tonnes)))} T`;
  }

  return `${formatNumber(Number(format(kg)))} Kg`;
}

// Conversion en fonction du poids
export function formatPoidsCompact(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M T`; // ex: 1M T
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}k T`; // ex: 1k T
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)} T`; // ex: 100 → 0T, 1000 → 1T
  }
  if (value === 1) {
    return "1 Kg";
  }
  return `${value} Kg`;
}

// Prix CA
export const PRIX_CA = 2800;

// Prix CB
export const PRIX_CB = 1400;

export function getTotalAmountCA(CA: number) {
  const amountCA = CA * PRIX_CA;
  const total = amountCA;
  return total;
}

export function getTotalAmountCB(CB: number) {
  const amountCB = CB * PRIX_CB;
  const total = amountCB;
  return total;
}

export function getTotalAmountCAB(CA: number, CB: number) {
  const amountCA = CA * PRIX_CA;
  const amountCB = CB * PRIX_CB;
  const total = amountCA + amountCB;
  return total;
}
