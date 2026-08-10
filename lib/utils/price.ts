/**
 * Utility for parsing and formatting Indonesian Rupiah prices.
 */

export function parsePrice(value: string | number | null | undefined): number {
  if (value === null || value === undefined) return 0;
  
  if (typeof value === 'number') {
    return isNaN(value) ? 0 : Math.round(value);
  }

  const str = String(value).trim();
  if (!str) return 0;

  // Remove currency prefix "Rp", "RP", "rp", whitespace
  let cleaned = str.replace(/rp/gi, '').trim();

  // If format is like "25.000" or "25,000" or "25.000,00"
  // Check if there are multiple dots (Indonesian thousands separator e.g., 25.000)
  if (cleaned.includes('.') && cleaned.includes(',')) {
    // Standard IDR e.g. 25.000,00
    cleaned = cleaned.replace(/\./g, '').replace(',', '.');
  } else if (cleaned.includes('.')) {
    // If it has dots, check if it looks like thousands separator (e.g. 25.000)
    const parts = cleaned.split('.');
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
      // It's thousands separator
      cleaned = cleaned.replace(/\./g, '');
    }
  } else if (cleaned.includes(',')) {
    const parts = cleaned.split(',');
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
      cleaned = cleaned.replace(/,/g, '');
    } else if (parts.length === 2 && parts[1].length <= 2) {
      cleaned = cleaned.replace(',', '.');
    }
  }

  // Extract digits and optional decimal
  const match = cleaned.match(/[\d.]+/);
  if (!match) return 0;

  const parsed = parseFloat(match[0]);
  return isNaN(parsed) ? 0 : Math.round(parsed);
}

export function formatPrice(price: number): string {
  if (isNaN(price)) return 'Rp 0';
  const formatted = Math.round(price)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Rp ${formatted}`;
}
