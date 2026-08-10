import { describe, it, expect } from 'vitest';
import { extractDataFromHtml } from '@/lib/scraper/gofood/extractor';

describe('Availability Detection', () => {
  it('correctly detects out of stock items in JSON-LD', () => {
    const html = `
      <html>
        <head>
          <script type="application/ld+json">
            {
              "@type": "Menu",
              "hasMenuSection": [
                {
                  "name": "Beverages",
                  "hasMenuItem": [
                    {
                      "name": "Iced Tea",
                      "price": 10000,
                      "offers": { "availability": "https://schema.org/InStock" }
                    },
                    {
                      "name": "Iced Coffee",
                      "price": 15000,
                      "offers": { "availability": "https://schema.org/OutOfStock" }
                    }
                  ]
                }
              ]
            }
          </script>
        </head>
        <body></body>
      </html>
    `;

    const result = extractDataFromHtml(html);
    expect(result.rawItems).toHaveLength(2);
    expect(result.rawItems![0].available).toBe(true);
    expect(result.rawItems![1].available).toBe(false);
  });

  it('correctly detects out of stock items in Embedded JSON', () => {
    const html = `
      <html>
        <body>
          <script id="__NEXT_DATA__" type="application/json">
            {
              "props": {
                "pageProps": {
                  "items": [
                    {
                      "name": "Nasi Goreng",
                      "price": 25000,
                      "isAvailable": true
                    },
                    {
                      "name": "Mie Goreng",
                      "price": 22000,
                      "isAvailable": false
                    },
                    {
                      "name": "Ayam Goreng",
                      "price": 30000,
                      "status": "UNAVAILABLE"
                    },
                    {
                      "name": "Soto Ayam",
                      "price": 28000,
                      "soldOut": true
                    }
                  ]
                }
              }
            }
          </script>
        </body>
      </html>
    `;

    const result = extractDataFromHtml(html);
    expect(result.rawItems).toHaveLength(4);
    expect(result.rawItems![0].available).toBe(true);
    expect(result.rawItems![1].available).toBe(false);
    expect(result.rawItems![2].available).toBe(false);
    expect(result.rawItems![3].available).toBe(false);
  });

  it('correctly detects out of stock items in HTML DOM', () => {
    const html = `
      <html>
        <body>
          <div class="category-section">
            <h2>Makanan Utama</h2>
            <div class="item-card">
              <h3>Sate Ayam</h3>
              <span class="price">Rp 30.000</span>
              <p>10 tusuk Sate Ayam</p>
            </div>
            <div class="item-card sold-out">
              <h3>Sate Kambing</h3>
              <span class="price">Rp 45.000</span>
              <span class="badge">Habis</span>
            </div>
            <div class="item-card">
              <h3>Gulai Kambing</h3>
              <span class="price">Rp 40.000</span>
              <button disabled>Stok Habis</button>
            </div>
          </div>
        </body>
      </html>
    `;

    const result = extractDataFromHtml(html);
    expect(result.rawItems).toHaveLength(3);
    expect(result.rawItems![0].available).toBe(true);
    expect(result.rawItems![1].available).toBe(false);
    expect(result.rawItems![2].available).toBe(false);
  });
});
