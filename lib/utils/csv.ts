import { MenuItem } from '@/types/menu';
import { parsePrice } from './price';
import { generateId } from './ids';

/**
 * Converts menu items to CSV format
 */
export function exportToCsv(items: MenuItem[]): string {
  const headers = ['id', 'name', 'description', 'category', 'price', 'image', 'available'];
  
  const rows = items.map((item) => {
    return [
      escapeCsvCell(item.id),
      escapeCsvCell(item.name),
      escapeCsvCell(item.description || ''),
      escapeCsvCell(item.category || 'General'),
      item.price.toString(),
      escapeCsvCell(item.image || ''),
      item.available ? 'true' : 'false',
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

function escapeCsvCell(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Parses CSV string into MenuItem list with detailed row-by-row validation error reports.
 */
export function parseCsv(csvContent: string): { items: MenuItem[]; errors: string[] } {
  const errors: string[] = [];
  const items: MenuItem[] = [];

  const lines = csvContent.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length < 2) {
    return { items: [], errors: ['CSV file is empty or missing headers.'] };
  }

  // Parse header line
  const headerCells = parseCsvRow(lines[0]).map((h) => h.toLowerCase().trim());
  
  const idIndex = headerCells.indexOf('id');
  const nameIndex = headerCells.indexOf('name');
  const descIndex = headerCells.indexOf('description');
  const categoryIndex = headerCells.indexOf('category');
  const priceIndex = headerCells.indexOf('price');
  const imageIndex = headerCells.indexOf('image');
  const availIndex = headerCells.indexOf('available');

  if (nameIndex === -1) {
    errors.push('Missing required column: "name"');
  }
  if (priceIndex === -1) {
    errors.push('Missing required column: "price"');
  }

  if (errors.length > 0) {
    return { items: [], errors };
  }

  for (let i = 1; i < lines.length; i++) {
    const rowNum = i + 1;
    const cells = parseCsvRow(lines[i]);
    
    if (cells.length === 0 || (cells.length === 1 && !cells[0].trim())) {
      continue;
    }

    const name = cells[nameIndex]?.trim() || '';
    const rawPrice = cells[priceIndex]?.trim() || '';
    const category = (categoryIndex !== -1 ? cells[categoryIndex]?.trim() : '') || 'General';
    const description = descIndex !== -1 ? cells[descIndex]?.trim() || '' : '';
    const image = imageIndex !== -1 ? cells[imageIndex]?.trim() || '' : '';
    const rawAvail = availIndex !== -1 ? cells[availIndex]?.trim().toLowerCase() : 'true';
    const rawId = idIndex !== -1 ? cells[idIndex]?.trim() : '';

    if (!name) {
      errors.push(`Row ${rowNum}: name is required`);
      continue;
    }

    if (!rawPrice) {
      errors.push(`Row ${rowNum}: price is required`);
      continue;
    }

    const price = parsePrice(rawPrice);
    if (isNaN(price) || price < 0) {
      errors.push(`Row ${rowNum}: price must be a valid non-negative number`);
      continue;
    }

    const available = rawAvail === 'true' || rawAvail === '1' || rawAvail === 'yes';

    items.push({
      id: rawId || generateId('item'),
      name,
      description,
      price,
      category,
      image,
      available,
    });
  }

  return { items, errors };
}

function parseCsvRow(rowStr: string): string[] {
  const cells: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  for (let i = 0; i < rowStr.length; i++) {
    const char = rowStr[i];
    const nextChar = rowStr[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentCell += '"';
        i++; // skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      cells.push(currentCell);
      currentCell = '';
    } else {
      currentCell += char;
    }
  }
  cells.push(currentCell);
  return cells;
}
