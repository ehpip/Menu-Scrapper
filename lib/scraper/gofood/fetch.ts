import { ScraperOptions } from './types';

export async function fetchGofoodPage(
  url: string,
  options: ScraperOptions = {}
): Promise<{ html: string; statusCode: number }> {
  const timeoutMs = options.timeoutMs || Number(process.env.SCRAPER_TIMEOUT_MS) || 10000;
  const maxSizeBytes = options.maxSizeBytes || Number(process.env.SCRAPER_MAX_RESPONSE_SIZE) || 5000000;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
        'Cache-Control': 'no-cache',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      if (response.status === 403 || response.status === 429) {
        throw new Error(`Access restricted by host (Status Code ${response.status}).`);
      }
      if (response.status === 404) {
        throw new Error('Restaurant page not found on GoFood (404).');
      }
      throw new Error(`Failed to load page. HTTP Status ${response.status}`);
    }

    const contentLength = response.headers.get('content-length');
    if (contentLength && parseInt(contentLength, 10) > maxSizeBytes) {
      throw new Error('Page size exceeded maximum permitted download limit.');
    }

    const html = await response.text();
    if (html.length > maxSizeBytes) {
      return { html: html.substring(0, maxSizeBytes), statusCode: response.status };
    }

    return { html, statusCode: response.status };
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new Error('Request timed out while trying to fetch the restaurant page.');
    }
    throw err;
  }
}
