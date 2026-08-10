import { describe, it, expect } from 'vitest';
import { parsePrice, formatPrice } from '../lib/utils/price';

describe('Price Parser Utility', () => {
  it('correctly parses Indonesian currency strings', () => {
    expect(parsePrice('Rp25.000')).toBe(25000);
    expect(parsePrice('Rp 25.000')).toBe(25000);
    expect(parsePrice('25.000')).toBe(25000);
    expect(parsePrice('Rp25,000')).toBe(25000);
    expect(parsePrice('25,000')).toBe(25000);
    expect(parsePrice('25000')).toBe(25000);
    expect(parsePrice(25000)).toBe(25000);
  });

  it('handles edge cases gracefully', () => {
    expect(parsePrice('')).toBe(0);
    expect(parsePrice(null)).toBe(0);
    expect(parsePrice('Free')).toBe(0);
  });

  it('formats numeric price to IDR string', () => {
    expect(formatPrice(25000)).toBe('Rp 25.000');
    expect(formatPrice(1250000)).toBe('Rp 1.250.000');
  });
});
