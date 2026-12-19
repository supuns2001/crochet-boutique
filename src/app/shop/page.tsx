import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/Button";
import { Reveal } from "@/components/Reveal";
import { ShopCatalog } from "@/components/ShopCatalog";
import { ShopGridSkeleton } from "@/components/ShopGridSkeleton";
import type {
  InteractiveProductItem,
  ProductCategory,
} from "@/lib/product-types";
import {
  getAllProducts,
  getProductBySlug,
  getProductsByCategory,
  toInteractiveProduct,
} from "@/lib/products";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: "Shop",
    description:
      "Browse handmade crochet tops and sweaters stitched in Sri Lanka in small batches.",
    path: "/shop",
    image: "/images/b78afa66bf632d5c4b3f463ffe5aeff4.jpg",
    imageAlt: "Handmade striped crochet sweater by a sunlit window",
  });
}

type CategoryFilter = "All" | ProductCategory;
type SortOption = "featured" | "price-asc" | "price-desc";

const CATEGORY_OPTIONS: Array<{ value: CategoryFilter; label: string }> = [
  { value: "All", label: "All" },
  { value: "Tops", label: "Tops" },
  { value: "Sweaters", label: "Sweaters" },
];

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

const TICKER_PHRASES = [
  "Handmade crochet",
  "Stitched loop by loop",
  "Made in Sri Lanka",
  "One of a kind",
  "Worn like a story",
] as const;

const ORDER_STEPS = [
  {
    num: "01",
    title: "Choose your piece",
    body: "Pick a size and add it to your bag. No account, no card details.",
  },
  {
    num: "02",
    title: "Confirm on WhatsApp",
    body: "Your order opens as a ready-written WhatsApp message. We confirm stock, delivery and payment with you directly.",
  },
  {
    num: "03",
    title: "We stitch & deliver",
    body: "Your piece is finished by hand, wrapped with care and sent to your door.",
  },
] as const;

type SearchParamsRecord = Record<string, string | string[] | undefined>;

function readFirst(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseCategory(raw: string | undefined): CategoryFilter {
  if (!raw) return "All";
  const normalized = raw.toLowerCase();
  if (normalized === "tops") return "Tops";
  if (normalized === "sweaters") return "Sweaters";
  return "All";
}

function parseSort(raw: string | undefined): SortOption {
  if (raw === "price-asc") return "price-asc";
  if (raw === "price-desc") return "price-desc";
  return "featured";
}

function buildShopHref(category: CategoryFilter, sort: SortOption): string {
  const params = new URLSearchParams();
  if (category !== "All") {
    params.set("category", category);
  }
  if (sort !== "featured") {
    params.set("sort", sort);
  }
  const query = params.toString();
  return query ? `/shop?${query}` : "/shop";
}

function filterAndSortProducts(
  category: CategoryFilter,
  sort: SortOption,
): InteractiveProductItem[] {
  const filtered =
    category === "All"
      ? getAllProducts()
      : getProductsByCategory(category).slice();

  if (sort === "price-asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sort === "price-desc") {
    filtered.sort((a, b) => b.price - a.price);
  }

  return filtered.map(toInteractiveProduct);
}

async function ShopLede({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const resolved = await searchParams;
  const category = parseCategory(readFirst(resolved.category));
  const count =
    category === "All"
      ? getAllProducts().length
      : getProductsByCategory(category).length;

  return (
    <p className="mt-7 max-w-[520px] font-body text-[17px] font-normal leading-[1.7] text-cocoa-soft">
      {count} {count === 1 ? "piece" : "pieces"} ready to order. Each one is
      stitched by hand in Sri Lanka, in small batches.
    </p>
  );
}

async function ShopFilterAndGrid({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const resolved = await searchParams;
  const category = parseCategory(readFirst(resolved.category));
  const sort = parseSort(readFirst(resolved.sort));
  const productSlug = readFirst(resolved.product);

  const products = filterAndSortProducts(category, sort);
  const rawInitial = productSlug ? getProductBySlug(productSlug) : undefined;
  const initialProduct = rawInitial ? toInteractiveProduct(rawInitial) : null;

  return (
    <>
      {/* Sticky filter bar */}
      <div className="sticky top-[68px] z-20 flex flex-wrap items-center justify-between gap-4 border-y border-sand-light bg-ivory/94 px-5 py-3.5 backdrop-blur-[10px] lg:top-[77px] lg:px-16">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1.5 font-body text-[12px] font-medium leading-none tracking-[0.18em] uppercase text-terracotta-hover">
            Filter
          </span>
          {CATEGORY_OPTIONS.map((option) => {
            const active = category === option.value;
            return (
              <Link
                key={option.value}
                href={buildShopHref(option.value, sort)}
                scroll={false}
                aria-current={active ? "true" : undefined}
                className={`inline-flex min-h-[44px] items-center rounded-full border px-5 font-body text-[12px] font-semibold leading-none tracking-[0.12em] uppercase transition-colors duration-300 ${
                  active
                    ? "border-cocoa bg-cocoa text-ivory"
                    : "border-beige bg-transparent text-cocoa hover:border-cocoa"
                }`}
              >
                {option.label}
              </Link>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1.5 font-body text-[12px] font-medium leading-none tracking-[0.18em] uppercase text-terracotta-hover">
            Sort
          </span>
          {SORT_OPTIONS.map((option) => {
            const active = sort === option.value;
            return (
              <Link
                key={option.value}
                href={buildShopHref(category, option.value)}
                scroll={false}
                aria-current={active ? "true" : undefined}
                className={`inline-flex min-h-[44px] items-center rounded-full border px-5 font-body text-[12px] font-semibold leading-none tracking-[0.12em] uppercase transition-colors duration-300 ${
                  active
                    ? "border-cocoa bg-cocoa text-ivory"
                    : "border-beige bg-transparent text-cocoa hover:border-cocoa"
                }`}
              >
                {option.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Product grid */}
      <section className="bg-white px-6 pt-16 pb-[104px] md:px-16">
        <h2 className="sr-only">Product catalog</h2>
        <ShopCatalog
          key={`${category}-${sort}-${productSlug ?? ""}`}
          products={products}
          initialProduct={initialProduct}
        />

        {/* Custom-piece callout band */}
        <Reveal>
          <div className="mt-[88px] grid grid-cols-1 items-center gap-8 bg-cream px-6 py-10 md:grid-cols-[1fr_auto] md:gap-10 md:px-16 md:py-14">
            <h2 className="m-0 font-heading text-[clamp(30px,3.4vw,48px)] font-normal leading-[1.1] text-cocoa">
              Not in your size?{" "}
              <em className="italic text-terracotta">
                We&apos;ll stitch it to measure.
              </em>
            </h2>
            <Button href="/contact" variant="primary" arrow>
              Ask about a custom piece
            </Button>
          </div>
        </Reveal>

        {/* Three-step ordering guide */}
        <Reveal>
          <div className="mt-[72px] grid grid-cols-1 border-t border-beige md:grid-cols-3">
            {ORDER_STEPS.map((step) => (
              <div key={step.num} className="pt-9 md:pr-9">
                <span className="mb-3 block font-heading text-[56px] italic leading-none text-terracotta">
                  {step.num}
                </span>
                <h3 className="mb-2 font-heading text-[28px] font-normal leading-[1.1] text-cocoa">
                  {step.title}
                </h3>
                <p className="m-0 font-body text-[15px] font-normal leading-[1.7] text-cocoa-soft">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>
    </>
  );
}

function ShopCatalogFallback() {
  return (
    <>
      <div className="sticky top-[68px] z-20 flex flex-wrap items-center justify-between gap-4 border-y border-sand-light bg-ivory/94 px-5 py-3.5 backdrop-blur-[10px] lg:top-[77px] lg:px-16">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1.5 font-body text-[12px] font-medium leading-none tracking-[0.18em] uppercase text-terracotta-hover">
            Filter
          </span>
          {CATEGORY_OPTIONS.map((option) => (
            <span
              key={option.value}
              className={`inline-flex min-h-[44px] items-center rounded-full border px-5 font-body text-[12px] font-semibold leading-none tracking-[0.12em] uppercase ${
                option.value === "All"
                  ? "border-cocoa bg-cocoa text-ivory"
                  : "border-beige bg-transparent text-cocoa"
              }`}
            >
              {option.label}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1.5 font-body text-[12px] font-medium leading-none tracking-[0.18em] uppercase text-terracotta-hover">
            Sort
          </span>
          {SORT_OPTIONS.map((option) => (
            <span
              key={option.value}
              className={`inline-flex min-h-[44px] items-center rounded-full border px-5 font-body text-[12px] font-semibold leading-none tracking-[0.12em] uppercase ${
                option.value === "featured"
                  ? "border-cocoa bg-cocoa text-ivory"
                  : "border-beige bg-transparent text-cocoa"
              }`}
            >
              {option.label}
            </span>
          ))}
        </div>
      </div>
      <section className="bg-white px-6 pt-16 pb-[104px] md:px-16">
        <h2 className="sr-only">Product catalog</h2>
        <ShopGridSkeleton count={5} />
      </section>
    </>
  );
}

export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const totalCount = getAllProducts().length;

  return (
    <div>
      {/* Page Head */}
      <section className="relative overflow-hidden bg-ivory px-6 pt-14 pb-10 md:px-16 md:pt-[88px] md:pb-14">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2.5 font-body text-[12px] font-medium leading-none tracking-[0.2em] uppercase text-terracotta-hover"
        >
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center transition-colors hover:text-cocoa"
          >
            Home
          </Link>
          <span aria-hidden="true" className="block h-px w-7 bg-sand" />
          <span aria-current="page">Shop</span>
        </nav>

        <h1 className="m-0 font-heading text-[clamp(46px,6.2vw,92px)] font-normal leading-none tracking-[-0.01em] text-cocoa">
          <span className="line-wipe">
            <span style={{ animationDelay: "0.05s" }}>Every piece,</span>
          </span>
          <span className="line-wipe">
            <span style={{ animationDelay: "0.18s" }}>
              <em className="italic text-terracotta">stitched by hand.</em>
            </span>
          </span>
        </h1>

        <Suspense
          fallback={
            <p className="mt-7 max-w-[520px] font-body text-[17px] font-normal leading-[1.7] text-cocoa-soft">
              {totalCount} pieces ready to order. Each one is stitched by hand
              in Sri Lanka, in small batches.
            </p>
          }
        >
          <ShopLede searchParams={searchParams} />
        </Suspense>

        <div
          aria-hidden="true"
          data-ghost="01"
          className="pointer-events-none absolute top-9 right-14 hidden select-none font-heading text-[clamp(120px,18vw,260px)] italic leading-none text-terracotta/9 before:content-[attr(data-ghost)] md:block"
        />
      </section>

      {/* Marquee ticker */}
      <div
        aria-hidden="true"
        className="overflow-hidden whitespace-nowrap bg-cocoa py-6 text-cream"
      >
        <div className="ticker-track">
          {[...TICKER_PHRASES, ...TICKER_PHRASES].map((phrase, index) => (
            <span
              key={`${phrase}-${index}`}
              className="inline-flex items-center pr-14 font-heading text-[36px] italic leading-none"
            >
              {phrase}
              <span className="ml-14 inline-block h-2.5 w-2.5 rotate-45 bg-terracotta" />
            </span>
          ))}
        </div>
      </div>

      {/* Filter bar + server-filtered product grid */}
      <Suspense fallback={<ShopCatalogFallback />}>
        <ShopFilterAndGrid searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
