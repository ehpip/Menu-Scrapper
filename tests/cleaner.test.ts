import { describe, it, expect } from 'vitest';
import { pruneHtmlContent } from '../lib/scraper/gofood/cleaner';

describe('HTML Pruner Utility', () => {
  it('shrinks large HTML by stripping styles, SVGs, base64 images, and unused scripts', () => {
    const hugeHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>body { background: red; font-size: 16px; }</style>
          <link rel="stylesheet" href="styles.css">
          <script type="application/ld+json">
            {"@type": "Restaurant", "name": "Warung Test"}
          </script>
        </head>
        <body>
          <svg><path d="M0 0h100v100H0z"/></svg>
          <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==" alt="test" />
          <script src="bundle.js">console.log('heavy script');</script>
          <script id="__NEXT_DATA__" type="application/json">{"props":{"pageProps":{"restaurant":{"name":"Warung Test"}}}}</script>
          <h1>Warung Test</h1>
        </body>
      </html>
    `;

    const pruned = pruneHtmlContent(hugeHtml);

    expect(pruned).not.toContain('<style>');
    expect(pruned).not.toContain('<svg>');
    expect(pruned).not.toContain('data:image/png;base64');
    expect(pruned).not.toContain('bundle.js');
    expect(pruned).toContain('Warung Test');
    expect(pruned).toContain('application/ld+json');
    expect(pruned).toContain('__NEXT_DATA__');
  });

  it('handles empty or non-string input safely', () => {
    expect(pruneHtmlContent('')).toBe('');
    expect(pruneHtmlContent(null as any)).toBe('');
  });
});
