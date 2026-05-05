export function formatNumber(value: number): string {
  return new Intl.NumberFormat("fr-FR").format(value);
}


export function formatBIF(amount: number){
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "BIF",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export function formatNumberCompact(value: number): string {
  if (value == null || isNaN(value)) return "0";

  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}B`;
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  }

  return value.toLocaleString("fr-FR");
}