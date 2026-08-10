import * as cheerio from 'cheerio';
import { RawExtractedData, RawExtractedItem } from './types';
import { Restaurant } from '@/types/restaurant';

/**
 * Multi-strategy extraction defensive pipeline
 */
export function extractDataFromHtml(html: string): RawExtractedData {
  const $ = cheerio.load(html);

  // Strategy 1: Structured Data (JSON-LD)
  const jsonLdResult = extractFromJsonLd($);
  if (jsonLdResult && jsonLdResult.rawItems && jsonLdResult.rawItems.length > 0) {
    return { ...jsonLdResult, extractionStrategy: 'structured-data' };
  }

  // Strategy 2: Embedded JSON / Next.js / Hydration state scripts
  const embeddedJsonResult = extractFromEmbeddedJson($);
  if (embeddedJsonResult && embeddedJsonResult.rawItems && embeddedJsonResult.rawItems.length > 0) {
    return { ...embeddedJsonResult, extractionStrategy: 'embedded-json' };
  }

  // Strategy 3: HTML DOM Parsing via Cheerio
  const htmlDomResult = extractFromHtmlDom($);
  if (htmlDomResult && htmlDomResult.rawItems && htmlDomResult.rawItems.length > 0) {
    return { ...htmlDomResult, extractionStrategy: 'html-dom' };
  }

  return {
    restaurant: htmlDomResult.restaurant || extractRestaurantBasicInfo($),
    rawItems: [],
    categories: [],
    extractionStrategy: 'html-dom',
  };
}

/**
 * Strategy 1: JSON-LD extraction
 */
function extractFromJsonLd($: cheerio.CheerioAPI): RawExtractedData | null {
  const scripts = $('script[type="application/ld+json"]').toArray();
  let restaurant: Restaurant | undefined = undefined;
  const rawItems: RawExtractedItem[] = [];

  for (const script of scripts) {
    try {
      const content = $(script).html();
      if (!content) continue;
      const data = JSON.parse(content);
      const items = Array.isArray(data) ? data : [data];

      for (const obj of items) {
        if (!obj) continue;
        
        const type = obj['@type'];
        if (type === 'Restaurant' || type === 'FoodEstablishment') {
          restaurant = {
            name: obj.name || '',
            description: obj.description || '',
            image: typeof obj.image === 'string' ? obj.image : obj.image?.url || '',
            address: typeof obj.address === 'string' ? obj.address : obj.address?.streetAddress || '',
            rating: obj.aggregateRating?.ratingValue ? parseFloat(obj.aggregateRating.ratingValue) : undefined,
            reviewCount: obj.aggregateRating?.reviewCount ? parseInt(obj.aggregateRating.reviewCount, 10) : undefined,
            category: obj.servesCuisine || '',
          };
        }

        if (type === 'Menu' && obj.hasMenuSection) {
          const sections = Array.isArray(obj.hasMenuSection) ? obj.hasMenuSection : [obj.hasMenuSection];
          for (const section of sections) {
            const catName = section.name || 'General';
            const menuItems = Array.isArray(section.hasMenuItem) ? section.hasMenuItem : [section.hasMenuItem];
            for (const item of menuItems) {
              if (!item) continue;
              rawItems.push({
                name: item.name || '',
                description: item.description || '',
                price: item.offers?.price || item.price || 0,
                image: item.image || '',
                category: catName,
                available: item.offers?.availability !== 'https://schema.org/OutOfStock',
              });
            }
          }
        }
      }
    } catch {
      // Continue to next script tag
    }
  }

  if (rawItems.length > 0) {
    return { restaurant, rawItems };
  }
  return null;
}

/**
 * Strategy 2: Embedded JSON state extraction
 */
function extractFromEmbeddedJson($: cheerio.CheerioAPI): RawExtractedData | null {
  const scripts = $('script').toArray();
  let restaurant: Restaurant | undefined = undefined;
  const rawItems: RawExtractedItem[] = [];

  for (const script of scripts) {
    const text = $(script).html() || '';
    
    // Look for Next.js __NEXT_DATA__ or window.__INITIAL_STATE__
    if (text.includes('__NEXT_DATA__') || text.includes('__INITIAL_STATE__') || text.includes('"restaurant"') || text.includes('"menu"')) {
      try {
        let jsonString = text;
        if ($(script).attr('id') === '__NEXT_DATA__') {
          jsonString = text.trim();
        } else {
          const jsonMatch = text.match(/window\.__[A-Z_]+__\s*=\s*(\{[\s\S]*?\});?/) || text.match(/\{[\s\S]*"restaurant"[\s\S]*\}/);
          if (jsonMatch) {
            jsonString = jsonMatch[1];
          }
        }

        const data = JSON.parse(jsonString);
        
        // Traverse object recursively to locate restaurant and menu items
        findEntitiesInObject(data, (key, value) => {
          if (key === 'restaurant' || key === 'merchant' || key === 'outlet') {
            if (value && typeof value === 'object' && value.name) {
              restaurant = {
                name: value.name,
                description: value.description || value.cuisine || '',
                image: value.image || value.logo || value.headerImage || '',
                address: value.address?.fullAddress || value.address || '',
                rating: value.rating ? parseFloat(value.rating) : undefined,
                category: value.category || value.cuisines?.join(' • ') || '',
              };
            }
          }

          if (key === 'items' || key === 'menuItems' || key === 'dishes' || key === 'cards') {
            if (Array.isArray(value)) {
              for (const item of value) {
                if (item && typeof item === 'object' && (item.name || item.title)) {
                  rawItems.push({
                    name: item.name || item.title || '',
                    description: item.description || item.summary || '',
                    price: item.price?.amount || item.price || item.displayPrice || 0,
                    image: item.image?.url || item.imageUrl || item.image || '',
                    category: item.categoryName || item.category || 'General',
                    available: item.isAvailable !== false && item.status !== 'UNAVAILABLE',
                  });
                }
              }
            }
          }
        });
      } catch {
        // Parse error ignored
      }
    }
  }

  if (rawItems.length > 0) {
    return { restaurant, rawItems };
  }
  return null;
}

/**
 * Strategy 3: HTML DOM Cheerio selectors
 */
function extractFromHtmlDom($: cheerio.CheerioAPI): RawExtractedData {
  const restaurant = extractRestaurantBasicInfo($);
  const rawItems: RawExtractedItem[] = [];

  // Look for menu container blocks
  const categoryContainers = $('[class*="category"], [class*="menu-section"], section, [data-testid*="category"]').toArray();

  if (categoryContainers.length > 0) {
    for (const container of categoryContainers) {
      const catTitle = $(container).find('h2, h3, [class*="category-title"], [class*="section-title"]').first().text().trim();
      if (!catTitle) continue;

      const items = $(container).find('[class*="card"], [class*="item"], [data-testid*="item"], article').toArray();
      for (const itemEl of items) {
        const name = $(itemEl).find('h3, h4, [class*="title"], [class*="name"]').first().text().trim();
        const description = $(itemEl).find('p, [class*="desc"], [class*="summary"]').first().text().trim();
        const priceText = $(itemEl).find('[class*="price"], span:contains("Rp")').first().text().trim();
        const imgUrl = $(itemEl).find('img').first().attr('src') || $(itemEl).find('img').first().attr('data-src') || '';

        if (name && priceText) {
          rawItems.push({
            name,
            description,
            price: priceText,
            image: imgUrl,
            category: catTitle,
            available: true,
          });
        }
      }
    }
  }

  // Fallback if category containers were not distinct
  if (rawItems.length === 0) {
    $('[class*="card"], [class*="item"], [data-testid*="item"]').each((_, el) => {
      const name = $(el).find('h3, h4, [class*="title"], [class*="name"]').first().text().trim();
      const priceText = $(el).find('[class*="price"], span:contains("Rp")').first().text().trim();
      const description = $(el).find('p, [class*="desc"]').first().text().trim();
      const imgUrl = $(el).find('img').first().attr('src') || '';

      if (name && (priceText || name.length > 2)) {
        rawItems.push({
          name,
          description,
          price: priceText || '0',
          image: imgUrl,
          category: 'General',
          available: true,
        });
      }
    });
  }

  return { restaurant, rawItems };
}

function extractRestaurantBasicInfo($: cheerio.CheerioAPI): Restaurant {
  const name =
    $('h1').first().text().trim() ||
    $('[class*="merchant-name"]').first().text().trim() ||
    $('title').text().split('|')[0].trim() ||
    'GoFood Restaurant';

  const description =
    $('[class*="merchant-description"]').first().text().trim() ||
    $('meta[name="description"]').attr('content') ||
    '';

  const image =
    $('meta[property="og:image"]').attr('content') ||
    $('[class*="merchant-header"] img').first().attr('src') ||
    '';

  const address = $('[class*="address"]').first().text().trim() || '';
  const ratingText = $('[class*="rating"]').first().text().trim();
  const rating = ratingText ? parseFloat(ratingText) : 4.5;

  return {
    name,
    description,
    image,
    address,
    rating: isNaN(rating) ? 4.5 : rating,
  };
}

function findEntitiesInObject(obj: any, visitor: (key: string, value: any) => void, depth = 0) {
  if (!obj || typeof obj !== 'object' || depth > 8) return;

  if (Array.isArray(obj)) {
    for (const child of obj) {
      findEntitiesInObject(child, visitor, depth + 1);
    }
    return;
  }

  for (const key of Object.keys(obj)) {
    const val = obj[key];
    visitor(key, val);
    if (val && typeof val === 'object') {
      findEntitiesInObject(val, visitor, depth + 1);
    }
  }
}
