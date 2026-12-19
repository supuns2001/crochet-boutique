import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/Button";
import { Reveal } from "@/components/Reveal";
import {
  COLLECTION_SPREADS,
  COLLECTIONS_INTRO,
  COLLECTIONS_TICKER,
  COMING_SOON_SPREAD,
} from "@/data/collections";
import { getBlurDataUrl } from "@/lib/blur-placeholders";
import type { Product } from "@/lib/product-types";
import { getProductById, getProductImages } from "@/lib/products";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: "Collections",
    description:
      "Explore our handmade crochet collections — crochet tops, sweaters and pullovers, plus custom dresses and matching sets coming soon.",
    path: "/collections",
    image: "/images/c059ea876b6f69af307302069f675f6d.jpg",
    imageAlt: "Handmade seafoam crochet wave top in a sunlit garden",
  });
}

export default function CollectionsPage() {
  return (
    <div>
      {/* Page Head */}
      <section className="relative overflow-hidden bg-ivory px-6 pt-14 pb-10 md:px-16 md:pt-[88px] md:pb-10">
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
          <span aria-current="page">{COLLECTIONS_INTRO.eyebrow}</span>
        </nav>

        <h1 className="m-0 font-heading text-[clamp(46px,6.2vw,92px)] font-normal leading-none tracking-[-0.01em] text-cocoa">
          <span className="line-wipe">
            <span style={{ animationDelay: "0.05s" }}>
              {COLLECTIONS_INTRO.headlineLine1}
            </span>
          </span>
          <span className="line-wipe">
            <span style={{ animationDelay: "0.18s" }}>
              {COLLECTIONS_INTRO.headlineLine2}{" "}
              <em className="italic text-terracotta">
                {COLLECTIONS_INTRO.headlineEmphasis}
              </em>
            </span>
          </span>
        </h1>

        <p className="mt-7 max-w-[520px] font-body text-[17px] font-normal leading-[1.7] text-cocoa-soft">
          {COLLECTIONS_INTRO.lede}
        </p>

        <div
          aria-hidden="true"
          data-ghost={COLLECTIONS_INTRO.number}
          className="pointer-events-none absolute top-9 right-14 hidden select-none font-heading text-[clamp(120px,18vw,260px)] italic leading-none text-terracotta/9 before:content-[attr(data-ghost)] md:block"
        />
      </section>

      {/* Marquee ticker */}
      <div
        aria-hidden="true"
        className="overflow-hidden whitespace-nowrap bg-cocoa py-6 text-cream"
      >
        <div className="ticker-track">
          {[...COLLECTIONS_TICKER, ...COLLECTIONS_TICKER].map(
            (phrase, index) => (
              <span
                key={`${phrase}-${index}`}
                className="inline-flex items-center pr-14 font-heading text-[36px] italic leading-none"
              >
                {phrase}
                <span className="ml-14 inline-block h-2.5 w-2.5 rotate-45 bg-terracotta" />
              </span>
            ),
          )}
        </div>
      </div>

      {/* Alternating editorial spreads */}
      {COLLECTION_SPREADS.map((spread) => {
        const products = spread.productIds
          .map((id) => getProductById(id))
          .filter((item): item is Product => Boolean(item));

        const bgClass =
          spread.background === "cream" ? "bg-cream" : "bg-ivory";

        return (
          <section
            key={spread.id}
            className={`${bgClass} grid grid-cols-1 items-center gap-10 px-6 py-10 md:px-16 md:py-14 min-[1101px]:gap-20 ${
              spread.reversed
                ? "min-[1101px]:grid-cols-[5fr_7fr]"
                : "min-[1101px]:grid-cols-[7fr_5fr]"
            }`}
          >
            <Reveal
              className={spread.reversed ? "min-[1101px]:order-2" : undefined}
            >
              <Link
                href={spread.href}
                aria-label={spread.cta}
                className="group relative block aspect-[5/6] w-full overflow-hidden bg-cream"
              >
                <Image
                  src={spread.image.src}
                  alt={spread.image.alt}
                  fill
                  sizes="(max-width: 1100px) 100vw, 58vw"
                  placeholder="blur"
                  blurDataURL={getBlurDataUrl(spread.image.src)}
                  className={`object-cover ${
                    spread.image.objectPosition ?? "object-center"
                  } transition-transform duration-[1400ms] ease-boutique group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100`}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(57,40,32,0.35),rgba(57,40,32,0)_45%)]"
                />
              </Link>
            </Reveal>

            <Reveal delay={100}>
              <p className="mb-1 font-heading text-[88px] italic leading-none text-sand">
                {spread.number}
              </p>

              <h2 className="mb-5 font-heading text-[clamp(40px,4.6vw,68px)] font-normal leading-none tracking-[-0.01em] text-cocoa">
                {spread.title}{" "}
                <em className="italic text-terracotta">{spread.emphasis}</em>
              </h2>

              <p className="mb-7 max-w-[440px] font-body text-[17px] font-normal leading-[1.7] text-cocoa-soft">
                {spread.description}
              </p>

              <div className="mb-9 flex flex-wrap gap-3">
                {products.map((product) => {
                  const { cutout } = getProductImages(product);
                  return (
                    <Link
                      key={product.id}
                      href={`/shop/${product.slug}`}
                      aria-label={`View ${product.name}`}
                      className="relative block h-[120px] w-24 overflow-hidden bg-[radial-gradient(circle_at_50%_38%,#F7F1E8_0%,#EADFCF_100%)] transition-[transform,box-shadow] duration-500 ease-boutique hover:-translate-y-1.5 hover:shadow-[0_20px_30px_-16px_rgba(57,40,32,0.5)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                    >
                      <Image
                        src={cutout.src}
                        alt={cutout.alt}
                        fill
                        sizes="96px"
                        placeholder="blur"
                        blurDataURL={getBlurDataUrl(cutout.src)}
                        className="object-contain p-1.5"
                      />
                    </Link>
                  );
                })}
              </div>

              <Button href={spread.href} variant="primary" arrow>
                {spread.cta}
              </Button>
            </Reveal>
          </section>
        );
      })}

      {/* Dresses & Sets: coming soon */}
      <section className="relative overflow-hidden bg-cocoa px-6 py-[72px] text-ivory md:px-16 md:py-[104px]">
        <div
          aria-hidden="true"
          data-ghost={COMING_SOON_SPREAD.ghostText}
          className="pointer-events-none absolute -right-5 -bottom-15 select-none font-heading text-[clamp(160px,24vw,340px)] italic leading-none text-ivory/5 before:content-[attr(data-ghost)]"
        />

        <Reveal>
          <div className="relative max-w-[760px]">
            <p className="mb-5 font-body text-[12px] font-medium leading-[1.2] tracking-[0.24em] uppercase text-beige">
              {COMING_SOON_SPREAD.eyebrow}
            </p>

            <h2 className="m-0 font-heading text-[clamp(40px,5vw,72px)] font-normal leading-[1.02] tracking-[-0.01em] text-ivory">
              {COMING_SOON_SPREAD.title}{" "}
              <em className="italic text-blush">
                {COMING_SOON_SPREAD.emphasis}
              </em>
            </h2>

            <p className="mt-7 mb-9 max-w-[520px] font-body text-[17px] font-normal leading-[1.7] text-cream">
              {COMING_SOON_SPREAD.description}
            </p>

            <div className="flex flex-wrap gap-4">
              <Button
                href={COMING_SOON_SPREAD.whatsappHref}
                external
                variant="primary"
                arrow
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 1 1-4.3 15.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.8Zm-3 4.2c-.2 0-.5.1-.7.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4 1 2.9.8 3.4.7.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3l-1.9-.9c-.3-.1-.5-.1-.7.1l-.9 1.1c-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.8-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6l.5-.6.3-.5v-.5l-.9-2.1c-.2-.5-.4-.5-.6-.5H9Z" />
                </svg>
                {COMING_SOON_SPREAD.whatsappCta}
              </Button>
              <Button href={COMING_SOON_SPREAD.secondaryHref} variant="light">
                {COMING_SOON_SPREAD.secondaryCta}
              </Button>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
