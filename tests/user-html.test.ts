import { describe, it, expect } from 'vitest';
import { extractDataFromHtml } from '@/lib/scraper/gofood/extractor';

describe('Real GoFood Full Page Extraction', () => {
  it('correctly extracts availability for out-of-stock items in real GoFood page layout', () => {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <script type="application/ld+json">
            {
              "@context": "https://schema.org",
              "@type": "Restaurant",
              "name": "Point Coffee, Indomaret Jaksa 23",
              "hasMenu": {
                "@type": "Menu",
                "name": "Point Coffee, Indomaret Jaksa 23",
                "hasMenuSection": [
                  {
                    "@type": "MenuSection",
                    "name": "Buy 1 Discount 3.100",
                    "hasMenuItem": [
                      {
                        "@type": "MenuItem",
                        "name": "Choco Madeleine",
                        "description": "kue klasik bertekstur lembut",
                        "offers": { "@type": "Offer", "price": 15000, "priceCurrency": "IDR" }
                      },
                      {
                        "@type": "MenuItem",
                        "name": "Iced Shaken Creamy Latte",
                        "description": "Perpaduan kopi susu",
                        "offers": { "@type": "Offer", "price": 25000, "priceCurrency": "IDR" }
                      }
                    ]
                  },
                  {
                    "@type": "MenuSection",
                    "name": "Special Bundle",
                    "hasMenuItem": [
                      {
                        "@type": "MenuItem",
                        "name": "Temen Ngopi",
                        "offers": { "@type": "Offer", "price": 125000, "priceCurrency": "IDR" }
                      },
                      {
                        "@type": "MenuItem",
                        "name": "Trio Biscoff Series",
                        "offers": { "@type": "Offer", "price": 81000, "priceCurrency": "IDR" }
                      }
                    ]
                  }
                ]
              }
            }
          </script>
        </head>
        <body>
          <div id="section--0">
            <h2>Buy 1 Discount 3.100</h2>
            <div class="bg-gf-background-fill-primary rounded-2xl">
              <h3>Choco Madeleine</h3>
              <img class="object-cover grayscale" src="https://i.gojekapi.com/darkroom/test1.jpg" />
              <span class="text-gf-background-fill-brand">Out of stock</span>
              <button disabled="">Add</button>
            </div>
            <div class="bg-gf-background-fill-primary rounded-2xl">
              <h3>Iced Shaken Creamy Latte</h3>
              <img class="object-cover" src="https://i.gojekapi.com/darkroom/test2.jpg" />
              <button>Add</button>
            </div>
          </div>
          <div id="section-5d2583d2-c073-4ba3-8a82-80bc593fd98a-5">
            <h2>Special Bundle</h2>
            <div class="bg-gf-background-fill-primary">
              <h3>Temen Ngopi</h3>
              <button>Add</button>
            </div>
            <div class="bg-gf-background-fill-primary">
              <h3>Trio Biscoff Series</h3>
              <span class="text-gf-background-fill-brand">Out of stock</span>
              <button disabled="">Add</button>
            </div>
          </div>
        </body>
      </html>
    `;

    const result = extractDataFromHtml(html);
    expect(result.rawItems.length).toBe(4);

    const chocoMadeleine = result.rawItems.find((i) => i.name === 'Choco Madeleine');
    const creamyLatte = result.rawItems.find((i) => i.name === 'Iced Shaken Creamy Latte');
    const temenNgopi = result.rawItems.find((i) => i.name === 'Temen Ngopi');
    const trioBiscoff = result.rawItems.find((i) => i.name === 'Trio Biscoff Series');

    expect(chocoMadeleine?.available).toBe(false);
    expect(chocoMadeleine?.image).toBe('https://i.gojekapi.com/darkroom/test1.jpg');
    expect(creamyLatte?.available).toBe(true);
    expect(creamyLatte?.image).toBe('https://i.gojekapi.com/darkroom/test2.jpg');
    expect(temenNgopi?.available).toBe(true);
    expect(trioBiscoff?.available).toBe(false);
  });
});
