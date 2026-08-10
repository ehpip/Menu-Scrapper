import { describe, it, expect } from 'vitest';
import { exportToCsv, parseCsv } from '../lib/utils/csv';
import { MenuItem } from '../types/menu';

describe('CSV Utility', () => {
  const sampleItems: MenuItem[] = [
    {
      id: 'item_1',
      name: 'Ayam Geprek',
      description: 'Crispy chicken with sambal',
      category: 'Ayam',
      price: 25000,
      image: 'https://example.com/ayam.jpg',
      available: true,
    },
    {
      id: 'item_2',
      name: 'Es Teh, Jumbo', // contains comma
      description: 'Sweet tea',
      category: 'Minuman',
      price: 7000,
      image: '',
      available: true,
    },
  ];

  it('exports items to valid CSV string', () => {
    const csv = exportToCsv(sampleItems);
    expect(csv).toContain('id,name,description,category,price,image,available');
    expect(csv).toContain('Ayam Geprek');
    expect(csv).toContain('"Es Teh, Jumbo"');
  });

  it('parses valid CSV string back into MenuItem array', () => {
    const csv = exportToCsv(sampleItems);
    const parsed = parseCsv(csv);

    expect(parsed.errors.length).toBe(0);
    expect(parsed.items.length).toBe(2);
    expect(parsed.items[0].name).toBe('Ayam Geprek');
    expect(parsed.items[0].price).toBe(25000);
    expect(parsed.items[1].name).toBe('Es Teh, Jumbo');
  });

  it('returns structured row error when required column is missing or invalid', () => {
    const badCsv = `id,description\n1,No Name Item`;
    const parsed = parseCsv(badCsv);
    expect(parsed.errors.length).toBeGreaterThan(0);
    expect(parsed.errors[0]).toContain('Missing required column: "name"');
  });
});
