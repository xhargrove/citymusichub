/**
 * Parse play counts like "1.2K", "890", "2M" into a number for aggregation.
 */
export function parsePlaysToNumber(value) {
  if (value == null || value === "") return 0;
  if (typeof value === "number" && !Number.isNaN(value)) return value;
  const s = String(value).trim().toUpperCase().replace(/,/g, "");
  const match = s.match(/^([\d.]+)\s*([KMB])?$/i);
  if (!match) {
    const n = parseFloat(s);
    return Number.isFinite(n) ? n : 0;
  }
  const num = parseFloat(match[1]);
  if (!Number.isFinite(num)) return 0;
  const suffix = match[2];
  const mult = suffix === "K" ? 1e3 : suffix === "M" ? 1e6 : suffix === "B" ? 1e9 : 1;
  return num * mult;
}

export function formatPlaysDisplay(n) {
  const num = typeof n === "number" && !Number.isNaN(n) ? n : parsePlaysToNumber(n);
  if (num >= 1e9) return `${(num / 1e9).toFixed(1)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
  return String(Math.round(num));
}
