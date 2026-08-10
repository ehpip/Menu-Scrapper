/**
 * Utility for generating clean, unique IDs for stores, categories, and items.
 */

export function generateId(prefix: string = 'id'): string {
  const randomStr = Math.random().toString(36).substring(2, 9);
  const timestamp = Date.now().toString(36).substring(4);
  return `${prefix}_${randomStr}${timestamp}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '_')
    .replace(/^-+|-+$/g, '');
}
