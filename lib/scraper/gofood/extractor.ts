import * as cheerio from 'cheerio';
import { RawExtractedData, RawExtractedItem } from './types';
import { Restaurant } from '@/types/restaurant';

/**
 * Multi-strategy extraction defensive pipeline
 */
export function extractDataFromHtml(html: string): RawExtractedData {
  const $ = cheerio.load(html);

  let result: RawExtractedData;

  // Strategy 1: Structured Data (JSON-LD)
  const jsonLdResult = extractFromJsonLd($);
  if (jsonLdResult && jsonLdResult.rawItems && jsonLdResult.rawItems.length > 0) {
    result = { ...jsonLdResult, extractionStrategy: 'structured-data' };
  } else {
    // Strategy 2: Embedded JSON / Next.js / Hydration state scripts
    const embeddedJsonResult = extractFromEmbeddedJson($);
    if (embeddedJsonResult && embeddedJsonResult.rawItems && embeddedJsonResult.rawItems.length > 0) {
      result = { ...embeddedJsonResult, extractionStrategy: 'embedded-json' };
    } else {
      // Strategy 3: HTML DOM Parsing via Cheerio
      const htmlDomResult = extractFromHtmlDom($);
      result = {
        restaurant: htmlDomResult.restaurant || extractRestaurantBasicInfo($),
        rawItems: htmlDomResult.rawItems || [],
        categories: [],
        extractionStrategy: 'html-dom',
      };
    }
  }

  // Enrich item availability status and image URLs by cross-referencing HTML DOM
  if (result.rawItems && result.rawItems.length > 0) {
    for (const item of result.rawItems) {
      if (item.available !== false) {
        const domAvail = checkItemDomAvailability($, item.name);
        if (domAvail === false) {
          item.available = false;
        }
      }
      if (!item.image || !item.image.startsWith('http')) {
        const domImg = checkItemDomImage($, item.name);
        if (domImg) {
          item.image = domImg;
        }
      }
    }
  }

  return result;
}

function checkItemDomImage($: cheerio.CheerioAPI, itemName: string): string {
  if (!itemName) return '';
  const cleanTargetName = itemName.trim().toLowerCase();

  const matchingElements = $('h1, h2, h3, h4, h5, h6, [class*="title"], [class*="name"], p, span')
    .filter((_, el) => {
      const text = $(el).text().trim().toLowerCase();
      return text === cleanTargetName || (text.length > 3 && cleanTargetName.includes(text));
    })
    .toArray();

  for (const nameEl of matchingElements) {
    const container = $(nameEl).closest(
      '[class*="card"], [class*="item"], [class*="bg-gf-background-fill-primary"], article, li, div.relative'
    );

    if (container.length > 0) {
      const img = container.find('img').first();
      const src = img.attr('src') || img.attr('data-src') || img.attr('srcset')?.split(' ')[0] || '';
      if (src && src.startsWith('http')) {
        return src;
      }
    }
  }

  return '';
}

function checkItemDomAvailability($: cheerio.CheerioAPI, itemName: string): boolean | null {
  if (!itemName) return null;
  const cleanTargetName = itemName.trim().toLowerCase();

  const matchingElements = $('h1, h2, h3, h4, h5, h6, [class*="title"], [class*="name"], p, span')
    .filter((_, el) => {
      const text = $(el).text().trim().toLowerCase();
      return text === cleanTargetName || (text.length > 3 && cleanTargetName.includes(text));
    })
    .toArray();

  for (const nameEl of matchingElements) {
    const container = $(nameEl).closest(
      '[class*="card"], [class*="item"], [class*="bg-gf-background-fill-primary"], article, li, div.relative'
    );

    if (container.length > 0) {
      const isAvail = isItemAvailableFromDom($, container);
      if (!isAvail) return false;
    }
  }

  return null;
}

function checkAvailabilityFromOffers(offers: any, item: any): boolean {
  if (!offers && !item) return true;
  const avail = offers?.availability || item?.availability || '';
  if (typeof avail === 'string') {
    const lower = avail.toLowerCase();
    if (
      lower.includes('outofstock') ||
      lower.includes('out_of_stock') ||
      lower.includes('soldout') ||
      lower.includes('sold_out') ||
      lower.includes('discontinued') ||
      lower.includes('unavail') ||
      lower.includes('habis')
    ) {
      return false;
    }
    if (lower.includes('instock') || lower.includes('in_stock')) {
      return true;
    }
  }

  if (
    offers?.isAvailable === false ||
    item?.isAvailable === false ||
    offers?.available === false ||
    item?.available === false ||
    offers?.inStock === false ||
    item?.inStock === false
  ) {
    return false;
  }

  if (
    offers?.soldOut === true ||
    item?.soldOut === true ||
    offers?.isSoldOut === true ||
    item?.isSoldOut === true
  ) {
    return false;
  }

  const status = (offers?.status || item?.status || '').toString().toLowerCase();
  if (
    status.includes('unavail') ||
    status.includes('sold_out') ||
    status.includes('soldout') ||
    status.includes('habis') ||
    status.includes('inactive')
  ) {
    return false;
  }

  return true;
}

function isItemAvailableFromJson(item: any): boolean {
  if (!item || typeof item !== 'object') return true;

  if (
    item.isAvailable === false ||
    item.is_available === false ||
    item.available === false ||
    item.inStock === false ||
    item.in_stock === false ||
    item.is_in_stock === false
  ) {
    return false;
  }

  if (
    item.soldOut === true ||
    item.sold_out === true ||
    item.isSoldOut === true ||
    item.is_sold_out === true ||
    item.outOfStock === true ||
    item.out_of_stock === true ||
    item.is_out_of_stock === true
  ) {
    return false;
  }

  if (typeof item.stock === 'number' && item.stock <= 0) return false;
  if (typeof item.quantity === 'number' && item.quantity <= 0 && item.trackInventory) return false;
  if (item.inventory && (item.inventory.inStock === false || item.inventory.quantity === 0)) return false;

  const statuses = [
    item.status,
    item.itemStatus,
    item.item_status,
    item.availabilityStatus,
    item.availability_status,
    item.availability,
    item.state,
  ];

  for (const status of statuses) {
    if (typeof status === 'string') {
      const lower = status.toLowerCase();
      if (
        lower.includes('unavail') ||
        lower.includes('out_of_stock') ||
        lower.includes('outofstock') ||
        lower.includes('sold_out') ||
        lower.includes('soldout') ||
        lower.includes('habis') ||
        lower.includes('inactive') ||
        lower.includes('disabled')
      ) {
        return false;
      }
    }
  }

  if (item.offers) {
    const offers = Array.isArray(item.offers) ? item.offers[0] : item.offers;
    if (offers && !checkAvailabilityFromOffers(offers, item)) {
      return false;
    }
  }

  return true;
}

function isItemAvailableFromDom($: cheerio.CheerioAPI, itemEl: any): boolean {
  const $el = $(itemEl);

  const disabledAttr = $el.attr('disabled');
  if (disabledAttr !== undefined && disabledAttr !== 'false') return false;

  if ($el.find('button[disabled], input[disabled], [disabled]').length > 0) {
    return false;
  }

  if ($el.find('img[class*="grayscale"]').length > 0) {
    return false;
  }

  const dataAvailable = $el.attr('data-available') || $el.attr('data-is-available');
  if (dataAvailable === 'false' || dataAvailable === '0') return false;

  const dataStatus = ($el.attr('data-status') || $el.attr('data-item-status') || '').toLowerCase();
  if (dataStatus.includes('unavail') || dataStatus.includes('sold') || dataStatus.includes('habis')) {
    return false;
  }

  const className = ($el.attr('class') || '').toLowerCase();
  if (
    className.includes('sold-out') ||
    className.includes('soldout') ||
    className.includes('out-of-stock') ||
    className.includes('outofstock') ||
    className.includes('unavailable') ||
    className.includes('is-disabled') ||
    className.includes('item-disabled')
  ) {
    return false;
  }

  const textContent = $el.text().toLowerCase();

  if (
    /\b(stok habis|habis terjual|sold out|out of stock|tidak tersedia)\b/i.test(textContent) ||
    /\bhabis\b/i.test(textContent)
  ) {
    return false;
  }

  return true;
}

function extractItemsFromMenuObj(menuObj: any, rawItems: RawExtractedItem[]) {
  if (!menuObj || !menuObj.hasMenuSection) return;
  const sections = Array.isArray(menuObj.hasMenuSection) ? menuObj.hasMenuSection : [menuObj.hasMenuSection];
  for (const section of sections) {
    if (!section) continue;
    const catName = section.name || 'General';
    const menuItems = Array.isArray(section.hasMenuItem) ? section.hasMenuItem : [section.hasMenuItem];
    for (const item of menuItems) {
      if (!item) continue;
      const offers = Array.isArray(item.offers) ? item.offers[0] : item.offers;
      const priceVal =
        offers?.price ??
        offers?.lowPrice ??
        offers?.priceSpecification?.price ??
        item.price ??
        0;

      rawItems.push({
        name: item.name || '',
        description: item.description || '',
        price: priceVal,
        image: item.image || '',
        category: catName,
        available: checkAvailabilityFromOffers(offers, item),
      });
    }
  }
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
            image: typeof obj.image === 'string' ? obj.image : obj.image?.url || (Array.isArray(obj.image) ? obj.image[0] : ''),
            address: typeof obj.address === 'string' ? obj.address : obj.address?.streetAddress || '',
            rating: obj.aggregateRating?.ratingValue ? parseFloat(obj.aggregateRating.ratingValue) : undefined,
            reviewCount: obj.aggregateRating?.ratingCount ? parseInt(obj.aggregateRating.ratingCount, 10) : (obj.aggregateRating?.reviewCount ? parseInt(obj.aggregateRating.reviewCount, 10) : undefined),
            category: obj.servesCuisine || '',
          };

          if (obj.hasMenu) {
            extractItemsFromMenuObj(obj.hasMenu, rawItems);
          }
        }

        if (type === 'Menu') {
          extractItemsFromMenuObj(obj, rawItems);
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
    
    const scriptId = $(script).attr('id') || '';
    if (
      scriptId.includes('NEXT_DATA') ||
      scriptId.includes('INITIAL_STATE') ||
      text.includes('__NEXT_DATA__') ||
      text.includes('__INITIAL_STATE__') ||
      text.includes('"restaurant"') ||
      text.includes('"menu"') ||
      text.includes('"items"')
    ) {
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

          if (key === 'items' || key === 'menuItems' || key === 'dishes' || key === 'cards' || key === 'menu_items') {
            if (Array.isArray(value)) {
              for (const item of value) {
                if (item && typeof item === 'object' && (item.name || item.title)) {
                  const extractedPrice =
                    item.price?.amount ??
                    item.price?.value ??
                    item.price?.displayPrice ??
                    item.price?.formatted ??
                    item.priceInCents ??
                    item.price ??
                    item.displayPrice ??
                    item.amount ??
                    item.priceInfo?.price ??
                    item.priceInfo?.amount ??
                    item.priceInfo?.displayPrice ??
                    item.variants?.[0]?.price ??
                    item.variants?.[0]?.amount ??
                    0;

                  rawItems.push({
                    name: item.name || item.title || '',
                    description: item.description || item.summary || '',
                    price: extractedPrice,
                    image: item.image?.url || item.imageUrl || item.image || '',
                    category: item.categoryName || item.category || 'General',
                    available: isItemAvailableFromJson(item),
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
        
        let priceText = $(itemEl)
          .find('[class*="price"], [class*="Price"], [data-testid*="price"], span:contains("Rp"), p:contains("Rp"), div:contains("Rp")')
          .first()
          .text()
          .trim();

        if (!priceText) {
          const itemText = $(itemEl).text();
          const rpMatch =
            itemText.match(/Rp\s*[\d.,kK]+/) ||
            itemText.match(/[\d.,]+\s*(k|rb|ribu)\b/i) ||
            itemText.match(/\b\d{2,3}[.,]\d{3}\b/);
          if (rpMatch) {
            priceText = rpMatch[0];
          }
        }

        const imgUrl = $(itemEl).find('img').first().attr('src') || $(itemEl).find('img').first().attr('data-src') || '';

        if (name && (priceText || name.length > 2)) {
          rawItems.push({
            name,
            description,
            price: priceText || '0',
            image: imgUrl,
            category: catTitle,
            available: isItemAvailableFromDom($, itemEl),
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
          available: isItemAvailableFromDom($, el),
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
