/**
 * Pre-processes and prunes raw HTML before parsing or sending over network payloads.
 * Modern GoFood pages can contain 10MB+ of inline JavaScript bundles, CSS stylesheets,
 * base64 image strings, and inline SVG vectors.
 *
 * Pruning unneeded tags shrinks the payload size by ~98% (e.g., 15 MB -> 150 KB),
 * preventing Vercel HTTP 413 (Content Too Large) errors and improving parse speed.
 */
export function pruneHtmlContent(html: string): string {
  if (!html || typeof html !== 'string') return '';

  let cleaned = html;

  // 1. Remove base64 encoded image data URIs
  cleaned = cleaned.replace(/data:image\/[a-zA-Z0-9+-]+;base64,[a-zA-Z0-9+/=]+/g, '');

  // 2. Remove style blocks
  cleaned = cleaned.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');

  // 3. Remove SVG elements
  cleaned = cleaned.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, '');

  // 4. Remove heavy link tags and noscript tags
  cleaned = cleaned.replace(/<link\b[^>]*\/?>/gi, '');
  cleaned = cleaned.replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, '');

  // 5. Filter script tags: preserve only JSON-LD, __NEXT_DATA__, and hydration state scripts
  cleaned = cleaned.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (match, attrs, content) => {
    const isLdJson = attrs.toLowerCase().includes('application/ld+json');
    const isNextData = attrs.includes('__NEXT_DATA__');
    const hasHydrationState =
      content.includes('__INITIAL_STATE__') ||
      content.includes('window.__') ||
      (content.includes('"restaurant"') && content.includes('"menu"'));

    if (isLdJson || isNextData || hasHydrationState) {
      return match;
    }
    return '';
  });

  return cleaned.trim();
}
