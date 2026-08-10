/**
 * Utility for parsing and formatting Indonesian Rupiah prices.
 */

export function parsePrice(value: any): number {
  if (value === null || value === undefined) return 0;

  // Handle object inputs e.g. { amount: 28000 }, { price: 28000 }, { displayPrice: "Rp 28.000" }
  if (typeof value === 'object') {
    const candidate =
      value.amount ??
      value.value ??
      value.price ??
      value.displayPrice ??
      value.formatted ??
      value.formattedPrice ??
      value.text ??
      value.number ??
      value.raw;

    if (candidate !== undefined && candidate !== value) {
      return parsePrice(candidate);
    }
  }

  if (typeof value === 'number') {
    if (isNaN(value)) return 0;
    // Check if value is in cents/sub-units (e.g., 2800000 for 28,000 IDR)
    if (value > 5000000) {
      return Math.round(value / 100);
    }
    // Check if value is shorthand e.g. 28 -> 28000
    if (value > 0 && value < 500) {
      return Math.round(value * 1000);
    }
    return Math.round(value);
  }

  const str = String(value).trim();
  if (!str || str === '[object Object]') return 0;

  // Remove currency prefix "Rp", "RP", "rp", "IDR", "idr" and stray dots
  let cleaned = str.replace(/idr|rp\.?/gi, '').trim();

  // Check for 'k' or 'rb' or 'ribu' suffix e.g. "28k", "28.5k", "28rb", "28,5rb"
  const isKOrRb = /[0-9.,]+\s*(k|rb|ribu)\b/i.test(cleaned);

  if (isKOrRb) {
    const match = cleaned.match(/([0-9.,]+)\s*(k|rb|ribu)\b/i);
    if (match) {
      const numStr = match[1].replace(/,/g, '.');
      const num = parseFloat(numStr);
      if (!isNaN(num)) {
        return Math.round(num * 1000);
      }
    }
  }

  // Extract digits and separators
  const numMatch = cleaned.match(/[\d.,]+/);
  if (!numMatch) return 0;

  let numStr = numMatch[0];

  // Standard IDR format handling e.g. "25.000" or "25,000" or "25.000,00"
  if (numStr.includes('.') && numStr.includes(',')) {
    numStr = numStr.replace(/\./g, '').replace(',', '.');
  } else if (numStr.includes('.')) {
    const parts = numStr.split('.');
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
      numStr = numStr.replace(/\./g, '');
    }
  } else if (numStr.includes(',')) {
    const parts = numStr.split(',');
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
      numStr = numStr.replace(/,/g, '');
    } else if (parts.length === 2 && parts[1].length <= 2) {
      numStr = numStr.replace(',', '.');
    }
  }

  let parsed = parseFloat(numStr);
  if (isNaN(parsed)) return 0;

  // If parsed value looks like shorthand (e.g. 28 or 35 for Rp 28k), adjust to thousands
  if (parsed > 0 && parsed < 500) {
    parsed = parsed * 1000;
  }

  return Math.round(parsed);
}

export function formatPrice(price: number): string {
  if (isNaN(price)) return 'Rp 0';
  const formatted = Math.round(price)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Rp ${formatted}`;
}

