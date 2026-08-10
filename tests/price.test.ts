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

  it('correctly handles object price representations', () => {
    expect(parsePrice({ amount: 28000 })).toBe(28000);
    expect(parsePrice({ price: 32000 })).toBe(32000);
    expect(parsePrice({ displayPrice: 'Rp 35.000' })).toBe(35000);
    expect(parsePrice({ formatted: 'Rp 42.000' })).toBe(42000);
  });

  it('handles shorthand k and rb notation', () => {
    expect(parsePrice('28k')).toBe(28000);
    expect(parsePrice('28.5k')).toBe(28500);
    expect(parsePrice('30rb')).toBe(30000);
    expect(parsePrice('Rp 22,5rb')).toBe(22500);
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
