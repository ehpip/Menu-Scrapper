import { Store, MenuCategory, MenuItem } from '@/types/menu';
import { z } from 'zod';
import { generateId } from './ids';

const menuItemSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Item name is required'),
  description: z.string().optional().default(''),
  price: z.number().min(0, 'Price must be a non-negative number'),
  category: z.string().optional().default('General'),
  image: z.string().optional().default(''),
  available: z.boolean().optional().default(true),
});

const menuCategorySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Category name is required'),
  items: z.array(menuItemSchema).optional().default([]),
});

const storeSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Store name is required'),
  description: z.string().optional(),
  image: z.string().optional(),
  address: z.string().optional(),
  rating: z.number().optional(),
  categories: z.array(menuCategorySchema).min(1, 'At least one category is required'),
  createdAt: z.string().optional(),
});

/**
 * Formats Store object into pretty JSON string
 */
export function exportToJson(store: Store): string {
  return JSON.stringify(store, null, 2);
}

/**
 * Parses JSON content and validates structure
 */
export function parseJson(jsonContent: string): { store?: Store; errors: string[] } {
  try {
    const rawObj = JSON.parse(jsonContent);

    // Support flat array of items or full store object
    if (Array.isArray(rawObj)) {
      const itemsResult = z.array(menuItemSchema).safeParse(rawObj);
      if (!itemsResult.success) {
        const errors = itemsResult.error.issues.map(
          (issue) => `${issue.path.join('.')}: ${issue.message}`
        );
        return { errors };
      }

      // Group items into categories
      const categoryMap = new Map<string, MenuItem[]>();
      for (const item of itemsResult.data) {
        const catName = item.category || 'General';
        const formattedItem: MenuItem = {
          id: item.id || generateId('item'),
          name: item.name,
          description: item.description || '',
          price: item.price,
          category: catName,
          image: item.image || '',
          available: item.available ?? true,
        };
        if (!categoryMap.has(catName)) {
          categoryMap.set(catName, []);
        }
        categoryMap.get(catName)!.push(formattedItem);
      }

      const categories: MenuCategory[] = Array.from(categoryMap.entries()).map(
        ([catName, items]) => ({
          id: generateId('category'),
          name: catName,
          items,
        })
      );

      const store: Store = {
        id: generateId('store'),
        name: 'Imported Store',
        categories,
        createdAt: new Date().toISOString(),
      };

      return { store, errors: [] };
    }

    const result = storeSchema.safeParse(rawObj);

    if (!result.success) {
      const errors = result.error.issues.map(
        (issue) => `${issue.path.join('.')}: ${issue.message}`
      );
      return { errors };
    }

    const data = result.data;
    const categories: MenuCategory[] = data.categories.map((cat) => ({
      id: cat.id || generateId('category'),
      name: cat.name,
      items: cat.items.map((item) => ({
        id: item.id || generateId('item'),
        name: item.name,
        description: item.description || '',
        price: item.price,
        category: item.category || cat.name,
        image: item.image || '',
        available: item.available ?? true,
      })),
    }));

    const store: Store = {
      id: data.id || generateId('store'),
      name: data.name,
      description: data.description,
      image: data.image,
      address: data.address,
      rating: data.rating,
      categories,
      createdAt: data.createdAt || new Date().toISOString(),
    };

    return { store, errors: [] };
  } catch (err: any) {
    return { errors: [`Invalid JSON syntax: ${err.message || 'Parsing failed'}`] };
  }
}
