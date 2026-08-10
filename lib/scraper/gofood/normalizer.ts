import { RawExtractedData, RawExtractedItem } from './types';
import { Restaurant } from '@/types/restaurant';
import { MenuCategory, MenuItem } from '@/types/menu';
import { parsePrice } from '@/lib/utils/price';
import { generateId, slugify } from '@/lib/utils/ids';

export function normalizeExtractedData(
  rawData: RawExtractedData,
  fallbackRestaurantName: string = 'GoFood Restaurant'
): { restaurant: Restaurant; categories: MenuCategory[]; items: MenuItem[] } {
  // Normalize Restaurant
  const restaurant: Restaurant = {
    name: rawData.restaurant?.name?.trim() || fallbackRestaurantName,
    description: rawData.restaurant?.description?.trim() || 'Indonesian Cuisine',
    image: rawData.restaurant?.image || 'https://picsum.photos/seed/restaurant/800/500',
    address: rawData.restaurant?.address?.trim() || 'Jakarta',
    rating: rawData.restaurant?.rating || 4.8,
    reviewCount: rawData.restaurant?.reviewCount || 100,
    category: rawData.restaurant?.category || 'Food & Beverage',
  };

  const rawItems = rawData.rawItems || [];
  const categoryMap = new Map<string, MenuItem[]>();
  const seenNames = new Set<string>();
  const allItems: MenuItem[] = [];

  for (let i = 0; i < rawItems.length; i++) {
    const raw = rawItems[i];
    const cleanedName = raw.name?.trim() || '';
    if (!cleanedName || cleanedName.length < 2) continue;

    const lowerName = cleanedName.toLowerCase();
    if (seenNames.has(lowerName)) continue; // skip duplicates
    seenNames.add(lowerName);

    const price = parsePrice(raw.price);
    const categoryName = raw.category?.trim() || 'General';

    const item: MenuItem = {
      id: generateId('item'),
      name: cleanedName,
      description: raw.description?.trim() || `${cleanedName} prepared fresh to order.`,
      price: price > 0 ? price : 25000,
      image: raw.image && raw.image.startsWith('http') ? raw.image : `https://picsum.photos/seed/${slugify(cleanedName)}/400/300`,
      category: categoryName,
      available: raw.available !== false,
    };

    allItems.push(item);

    if (!categoryMap.has(categoryName)) {
      categoryMap.set(categoryName, []);
    }
    categoryMap.get(categoryName)!.push(item);
  }

  // Convert category map to structured array
  const categories: MenuCategory[] = Array.from(categoryMap.entries()).map(([catName, items]) => ({
    id: generateId(`cat_${slugify(catName)}`),
    name: catName,
    items,
  }));

  // If no categories or items found, ensure non-empty structured response
  if (categories.length === 0) {
    const defaultCatName = 'Menu Items';
    categories.push({
      id: generateId('cat_general'),
      name: defaultCatName,
      items: [],
    });
  }

  return {
    restaurant,
    categories,
    items: allItems,
  };
}
