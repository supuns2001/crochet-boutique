# Crochet Boutique

Handmade crochet fashion storefront built with Next.js (App Router), TypeScript, Tailwind CSS, Zod, Resend, and ESLint.

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env.local` and fill in your environment variables (`RESEND_API_KEY`, `ORDER_EMAIL_TO`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_SITE_URL`).

3. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Build the production application |
| `npm start` | Start the production server after building |
| `npm run lint` | Run ESLint across the project |
| `npm run validate:data` | Validate `data/products.json` against the Zod schema and verify referenced images exist |
| `npm run add-product` | Interactive CLI to convert product images to WebP, append a product to `data/products.json`, and validate |
| `npm run optimize-images` | Convert JPG/PNG files in `public/images` to WebP (max width 1600px) and report size saved |
| `npm run test` | Run all Vitest unit tests and Playwright end-to-end tests |
| `npm run test:unit` | Run Vitest unit tests (`formatLKR`, bag reducer, order totals) |
| `npm run test:e2e` | Run Playwright end-to-end tests against the production server |

## How to Add a Product

1. **Prepare your photos:** Export a clean product cutout image (required) and an optional on-model photo in JPG or PNG anywhere on your computer.
2. **Run the product CLI:** Execute `npm run add-product` and answer the prompts for product name, category (`Tops` or `Sweaters`), price in LKR, colour, description, sizes, and image file paths.
3. **Review the generated files:** The script automatically generates a unique slug and next `sortOrder`, converts your photos to WebP (max width `1600px`) inside `public/images/products/<slug>/`, appends the entry to `data/products.json`, and runs Zod schema validation.
4. **Preview locally:** Run `npm run dev` and open `/shop/<slug>` (and `/shop`) to check the gallery, cutout-to-model hover fade, pricing, and quick view.
5. **Verify & ship:** Run `npm run validate:data` and `npm run build` (and optionally `npm run optimize-images` if you dropped extra JPG/PNG photos into `public/images`), then commit `data/products.json` and `public/images/products/<slug>/`.

## Design & Media Assets

- Approved design reference ("B"): `design/Home.dc.html` and `design/screens/`
- Product catalog: `data/products.json` (validated by `src/lib/schema.ts`)
- Images: `public/images/`
- Videos: `public/videos/`
- Typography: `Cormorant Garamond` (headings) and `Inter` (body), loaded via `next/font/google`
- Palette tokens (`tailwind.config.ts` & `src/app/globals.css`):
  - Ivory `#F8F4ED` (`--ivory`)
  - Cream `#EFE6D9` (`--cream`)
  - Terracotta `#A95740` (`--terracotta`), hover `#8F4733` (`--terracotta-hover`)
  - Cocoa `#392820` (`--cocoa`)
  - Beige `#D7C2AA` (`--beige`)
