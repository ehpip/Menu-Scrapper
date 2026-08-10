import { Restaurant } from './restaurant';

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  category: string;
  available: boolean;
};

export type MenuCategory = {
  id: string;
  name: string;
  items: MenuItem[];
};

export type Store = {
  id: string;
  name: string;
  description?: string;
  image?: string;
  address?: string;
  rating?: number;
  categories: MenuCategory[];
  createdAt: string;
};

export type ImportHistory = {
  id: string;
  restaurantName: string;
  sourceUrl: string;
  itemCount: number;
  importedAt: string;
  storeData?: Store;
};

export type ScrapeResponse = {
  success: boolean;
  error?: string;
  restaurant?: Restaurant;
  categories?: MenuCategory[];
  items?: MenuItem[];
  rawHtml?: string;
  sourceUrl?: string;
};

export type DummyGenerationConfig = {
  storeName: string;
  randomizePrices: boolean;
  priceVariancePercent: number; // e.g. 10
  generateDescriptions: boolean;
  generatePlaceholderImages: boolean;
  selectedItemIds: string[];
};
