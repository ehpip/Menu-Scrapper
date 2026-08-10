import { Restaurant } from '@/types/restaurant';
import { MenuItem, MenuCategory } from '@/types/menu';

export type RawExtractedItem = {
  name: string;
  description?: string;
  price?: string | number;
  image?: string;
  category?: string;
  available?: boolean;
};

export type RawExtractedData = {
  restaurant?: Restaurant;
  rawItems?: RawExtractedItem[];
  categories?: string[];
  extractionStrategy?: 'structured-data' | 'embedded-json' | 'html-dom' | 'mock-fallback';
};

export type ScraperOptions = {
  timeoutMs?: number;
  maxSizeBytes?: number;
  useMock?: boolean;
};
