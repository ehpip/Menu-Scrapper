# GoFood Menu Scraper & Dummy Data Generator

A polished, production-quality **Next.js web application** designed to extract restaurant and menu data from publicly visible GoFood pages and transform them into clean, structured seed datasets for development and testing of food-ordering applications.

---

## 1. Project Overview

Developing food-ordering and e-commerce applications requires realistic menu datasets complete with Indonesian categories, item names, descriptions, prices (in IDR), availability flags, and images.

This tool allows developers to:
- Paste a public GoFood restaurant link (or raw HTML).
- Automatically extract structured restaurant metadata and menu items.
- Edit, reorganize, bulk-update, or customize prices/descriptions.
- Generate randomized realistic pricing variations or auto-generate missing fields.
- Export as standardized JSON or CSV for database seeding.

*Note: This application is built strictly for development/testing seed data generation, not mass crawling or bulk web scraping.*

---

## 2. Key Features

- **Multi-Strategy Scraper Architecture**:
  - **Strategy 1 (Structured Data)**: Extracts Schema.org JSON-LD definitions (`Restaurant`, `Menu`, `MenuItem`).
  - **Strategy 2 (Embedded JSON)**: Parses hydration scripts including Next.js `__NEXT_DATA__` and `window.__INITIAL_STATE__`.
  - **Strategy 3 (Cheerio DOM Parser)**: Fallback HTML scraping for headings, card blocks, titles, prices, and images.
- **SSRF & Security Safeguards**:
  - Strictly validates supported GoFood hostnames (`gofood.co.id`, `gofood.link`).
  - Blocks local hostnames and private IP ranges (`127.0.0.1`, `10.x.x.x`, `192.168.x.x`, `169.254.x.x`).
  - Implements lightweight in-memory rate limiting (10 requests/minute per client).
- **Interactive Menu Table & Management**:
  - Filter by category, search by keyword, sort by price or name.
  - Checkbox multi-select with sticky bulk action bar (Change Category, Mark Available/Unavailable, Delete).
  - Add or edit items with instant validation.
- **Dummy Data Generator**:
  - Configurable price randomizer applying realistic ±10% adjustments while preserving IDR rules (rounded to clean steps).
  - Automatic description generation for missing descriptions.
  - Deterministic placeholder image generator.
- **Import & Export Options**:
  - **Export**: JSON store schema, CSV table, or copy JSON string to clipboard.
  - **Import**: Upload `.json` or `.csv` files with row-by-row validation error reports.
  - **Manual HTML**: Paste raw HTML source if automated web access is restricted.
  - **History & LocalStorage**: Automatic project persistence across browser refreshes.

---

## 3. Tech Stack

- **Framework**: Next.js 15+ (App Router, Server Actions / API Routes)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS v4 (with dark mode support)
- **Icons**: Lucide React
- **HTML Parsing**: Cheerio
- **Validation**: Zod
- **Testing**: Vitest

---

## 4. Installation

Clone the repository and install dependencies:

```bash
npm install
```

---

## 5. Environment Variables

Copy `.env.example` to `.env.local`:

```env
# Scraper configuration
MOCK_SCRAPER=false
SCRAPER_TIMEOUT_MS=10000
SCRAPER_MAX_RESPONSE_SIZE=5000000
```

---

## 6. Running Locally

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 7. Mock Scraper Mode

For offline development, testing, or when external sites are restricted, set:

```env
MOCK_SCRAPER=true
```

In Mock Scraper mode, `/api/scrape` immediately returns realistic sample Indonesian restaurant data (**Warung Nusantara**) with 5 categories and 25+ menu items without sending external network requests. You can also toggle Mock Mode directly in the **Settings** modal in the top menu bar.

---

## 8. How the Scraper Works

1. **User Request**: User submits a GoFood URL via `POST /api/scrape`.
2. **SSRF & Domain Check**: The backend validates the URL with Zod, confirming it matches an allowed domain and is not a private IP or local host.
3. **HTTP Fetch**: Server fetches the target HTML with custom browser headers, a 10s timeout, and a 5 MB download limit.
4. **Extraction Pipeline**:
   - Tries JSON-LD (`application/ld+json`).
   - Tries embedded hydration JSON (`__NEXT_DATA__`).
   - Tries Cheerio DOM parsing.
5. **Normalization**: Parses prices (e.g., `Rp28.000` -> `28000`), cleans item names, removes duplicates, and assigns stable IDs.

---

## 9. How to Add or Change Extraction Rules

All extraction rules are modularized in `lib/scraper/gofood/`:

- `fetch.ts`: Handles request timeouts and header settings.
- `extractor.ts`: Contains `extractFromJsonLd`, `extractFromEmbeddedJson`, and `extractFromHtmlDom`. To add new selectors, update `extractFromHtmlDom`.
- `normalizer.ts`: Contains price cleaning and category grouping rules.
- `validators.ts`: Contains allowed domain lists and SSRF IP blocklists.

---

## 10. JSON Output Format

The output schema matches standard food-ordering store models:

```json
{
  "id": "store_abc123",
  "name": "Warung Nusantara - Senopati",
  "description": "Spesialis Masakan Ayam, Nasi Goreng, dan Sambal Khas Indonesia",
  "image": "https://picsum.photos/seed/warung-nusantara/800/500",
  "categories": [
    {
      "id": "cat_makanan_utama",
      "name": "Makanan Utama",
      "items": [
        {
          "id": "item_001",
          "name": "Nasi Goreng Special Nusantara",
          "description": "Nasi goreng harum rempah dengan paha ayam goreng dan telur.",
          "price": 32000,
          "image": "https://picsum.photos/seed/nasi-goreng/400/300",
          "category": "Makanan Utama",
          "available": true
        }
      ]
    }
  ],
  "createdAt": "2026-08-10T00:00:00.000Z"
}
```

---

## 11. CSV Format

Exported and imported CSV files follow this column header structure:

```csv
id,name,description,category,price,image,available
item_001,Nasi Goreng Special,Nasi goreng dengan telur,Makanan Utama,32000,https://...,true
```

---

## 12. Security Considerations

- **No Arbitrary Requests**: The app blocks non-GoFood URLs and internal loopback/private network addresses (`localhost`, `10.x.x.x`, etc.) to prevent SSRF.
- **Request Limits**: Enforces response size caps (5 MB) and timeouts (10s).
- **Sanitized Output**: User inputs and extracted HTML are sanitized before rendering.
- **Client-Side Safety**: No arbitrary JavaScript execution from fetched pages.

---

## 13. Limitations

- **Anti-Bot Restrictions**: GoFood may intermittently use Cloudflare or CAPTCHA protection for automated traffic. If automated fetching is blocked, use the built-in **Import Raw HTML** feature.
- **Development Scope**: Intended for generating single-restaurant test datasets, not bulk crawling.

---

## 14. Running Tests

Run unit tests with Vitest:

```bash
npm run test
```

Tests cover:
- Price parser (`Rp25.000` -> `25000`)
- URL validator & SSRF security checks
- Menu item normalization and deduplication
- CSV exporter and importer

---

## 15. Production Build

To test production build compilation:

```bash
npm run build
npm run start
```

---

*Built with Next.js 15, TypeScript, Tailwind CSS, and Cheerio.*
