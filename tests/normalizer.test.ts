import { describe, it, expect } from 'vitest';
import { normalizeExtractedData } from '../lib/scraper/gofood/normalizer';
import { RawExtractedData } from '../lib/scraper/gofood/types';

describe('Menu Normalizer Pipeline', () => {
  it('normalizes raw extracted items, deduplicates, and assigns fallback defaults', () => {
    const rawData: RawExtractedData = {
      restaurant: {
        name: 'Test Warung',
      },
      rawItems: [
        {
          name: 'Nasi Goreng',
          description: '',
          price: 'Rp28.000',
          category: 'Nasi',
        },
        {
          name: 'Nasi Goreng', // duplicate item name
          description: 'Duplicate',
          price: '28000',
          category: 'Nasi',
        },
        {
          name: 'Es Teh Manis',
          description: 'Teh manis segar',
          price: '7000',
          category: 'Minuman',
        },
        {
          name: 'X', // invalid short name
          price: '5000',
        },
      ],
    };

    const normalized = normalizeExtractedData(rawData);

    expect(normalized.restaurant.name).toBe('Test Warung');
    expect(normalized.items.length).toBe(2); // Nasi Goreng & Es Teh Manis
    expect(normalized.categories.length).toBe(2);

    const nasiItem = normalized.items.find((i) => i.name === 'Nasi Goreng');
    expect(nasiItem).toBeDefined();
    expect(nasiItem?.price).toBe(28000);
    expect(nasiItem?.description).toContain('Nasi Goreng prepared fresh to order');
  });
});
