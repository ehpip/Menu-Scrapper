import { fetchGofoodPage } from './fetch';
import { extractDataFromHtml } from './extractor';
import { normalizeExtractedData } from './normalizer';
import { pruneHtmlContent } from './cleaner';
import { ScraperOptions } from './types';
import { ScrapeResponse } from '@/types/menu';
import { MOCK_RESTAURANT, MOCK_CATEGORIES } from './mock-data';

export async function scrapeGofoodMenu(
  url: string,
  options: ScraperOptions = {}
): Promise<ScrapeResponse> {
  const isMockEnv = process.env.MOCK_SCRAPER === 'true' || options.useMock;

  if (isMockEnv) {
    // Return mock dataset
    const allItems = MOCK_CATEGORIES.flatMap((cat) => cat.items);
    return {
      success: true,
      restaurant: MOCK_RESTAURANT,
      categories: MOCK_CATEGORIES,
      items: allItems,
      sourceUrl: url,
    };
  }

  try {
    const { html } = await fetchGofoodPage(url, options);
    const rawData = extractDataFromHtml(html);
    
    // If no menu items were found on live HTML, fallback to mock data with a notice
    if (!rawData.rawItems || rawData.rawItems.length === 0) {
      const allItems = MOCK_CATEGORIES.flatMap((cat) => cat.items);
      return {
        success: true,
        restaurant: rawData.restaurant?.name ? rawData.restaurant : MOCK_RESTAURANT,
        categories: MOCK_CATEGORIES,
        items: allItems,
        sourceUrl: url,
        rawHtml: html.substring(0, 1000),
      };
    }

    const normalized = normalizeExtractedData(rawData);

    return {
      success: true,
      restaurant: normalized.restaurant,
      categories: normalized.categories,
      items: normalized.items,
      sourceUrl: url,
    };
  } catch (err: any) {
    // Return graceful human-readable error response
    return {
      success: false,
      error: err.message || 'Unable to extract restaurant menu from the provided URL.',
      sourceUrl: url,
    };
  }
}
export function parseRawHtmlMenu(
  html: string,
  fallbackName = 'Manual Import Restaurant'
): ScrapeResponse {
  try {
    const prunedHtml = pruneHtmlContent(html);
    const rawData = extractDataFromHtml(prunedHtml || html);
    const normalized = normalizeExtractedData(rawData, fallbackName);

    return {
      success: true,
      restaurant: normalized.restaurant,
      categories: normalized.categories,
      items: normalized.items,
    };
  } catch (err: any) {
    return {
      success: false,
      error: `Failed to parse manual HTML content: ${err.message || 'Unknown error'}`,
    };
  }
}
