import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/Button";
import { HeroVideo } from "@/components/HeroVideo";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { getBlurDataUrl } from "@/lib/blur-placeholders";
import { getFeatured, toHomeProductCard } from "@/lib/products";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: "YOUR LABEL — Handmade Crochet Fashion",
    absoluteTitle: true,
    description:
      "One-of-one handmade crochet tops, sweaters, dresses and sets, stitched loop by loop in warm, earthy tones in Sri Lanka.",
    path: "/",
    image: "/images/d3decdf70900a796b31ddb225f383df7.jpg",
    imageAlt: "Terracotta handmade crochet top on the beach at sunset",
  });
}

const COLLECTION_CARDS = [
  {
    title: "Crochet Tops",
    cta: "Explore →",
    src: "/images/d3decdf70900a796b31ddb225f383df7.jpg",
    alt: "Terracotta crochet top on the beach at sunset",
    position: "object-[50%_30%]",
    gridClass: "min-[861px]:row-span-2",
    sizes: "(max-width: 860px) 100vw, 42vw",
  },
  {
    title: "Crochet Dresses",
    cta: "Explore →",
    src: "/images/c059ea876b6f69af307302069f675f6d.jpg",
    alt: "Turquoise crochet top in a sunlit garden",
    position: "object-[50%_25%]",
    gridClass: "",
    sizes: "(max-width: 860px) 100vw, 30vw",
  },
  {
    title: "Crochet Sets",
    cta: "Explore →",
    src: "/images/4a4e5e02aeeb4c9d8b12b16d5f07d650.jpg",
    alt: "Yellow crochet top on a colonial veranda",
    position: "object-[50%_28%]",
    gridClass: "",
    sizes: "(max-width: 860px) 100vw, 30vw",
  },
  {
    title: "New Arrivals",
    cta: "Just stitched →",
    src: "/images/b78afa66bf632d5c4b3f463ffe5aeff4.jpg",
    alt: "Striped crochet sweater by a window",
    position: "object-[50%_35%]",
    gridClass: "min-[861px]:col-span-2",
    sizes: "(max-width: 860px) 100vw, 60vw",
  },
] as const;

const STORY_MAIN_SLIDES = [
  {
    src: "/images/d3decdf70900a796b31ddb225f383df7.jpg",
    alt: "Woman wearing a handmade terracotta crochet top on the beach at sunset",
    position: "object-[50%_25%]",
    delay: "-1s",
  },
  {
    src: "/images/c059ea876b6f69af307302069f675f6d.jpg",
    alt: "Woman in a handmade turquoise crochet top in a sunlit garden",
    position: "object-[50%_22%]",
    delay: "4s",
  },
  {
    src: "/images/4a4e5e02aeeb4c9d8b12b16d5f07d650.jpg",
    alt: "Woman in a handmade yellow crochet top on a veranda",
    position: "object-[50%_20%]",
    delay: "9s",
  },
  {
    src: "/images/b78afa66bf632d5c4b3f463ffe5aeff4.jpg",
    alt: "Woman in a handmade striped crochet sweater by a window",
    position: "object-[50%_25%]",
    delay: "14s",
  },
] as const;

const STORY_DETAIL_SLIDES = [
  {
    src: "/images/aec6d282100cb7abe153953d9552f8f3.jpg",
    alt: "Close-up of the terracotta crochet stitching",
    delay: "-1s",
  },
  {
    src: "/images/474ddf633b546d49b3944186a4947602.jpg",
    alt: "Close-up of the turquoise wave-stitch crochet",
    delay: "4s",
  },
  {
    src: "/images/dbc66d3dfadadbe7a3c97be38ca8735d.jpg",
    alt: "Close-up of the yellow crochet stitching",
    delay: "9s",
  },
  {
    src: "/images/d06f7117c85ed51321b5b471a158de84.jpg",
    alt: "Close-up of the striped mesh crochet",
    delay: "14s",
  },
] as const;

const CRAFTSMANSHIP_STEPS = [
  {
    num: "01",
    title: "Chosen yarn",
    body: "Soft, breathable fibres in earthy tones that hold their shape and colour.",
  },
  {
    num: "02",
    title: "Stitched loop by loop",
    body: "No machines, no shortcuts. Tension and pattern are checked as each row grows.",
  },
  {
    num: "03",
    title: "Finished by hand",
    body: "Edges, ends and fit are refined one piece at a time before it is packed for you.",
  },
] as const;

const INSTAGRAM_TILES = [
  { tone: "bg-terracotta text-white", label: "Post" },
  { tone: "bg-cream text-cocoa", label: "Post" },
  { tone: "bg-cocoa-border text-ivory", label: "Post" },
  { tone: "bg-beige text-cocoa", label: "Post" },
  { tone: "bg-clay text-[#2A1D17]", label: "Post" },
  { tone: "bg-terracotta text-white", label: "Post" },
] as const;

export default function HomePage() {
  const featuredProducts = getFeatured().map(toHomeProductCard);

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[calc(100svh-73px)] w-full flex-col justify-center overflow-hidden bg-cocoa min-[861px]:min-h-[820px]">
        <HeroVideo />

        {/* Readability gradients */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(57,40,32,0.82)_0%,rgba(57,40,32,0.5)_45%,rgba(57,40,32,0.08)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-[260px] bg-[linear-gradient(0deg,rgba(57,40,32,0.7),rgba(57,40,32,0))]"
        />

        <div className="relative z-10 flex max-w-[820px] flex-1 flex-col justify-center px-6 pt-16 pb-28 md:px-16 md:pt-20 md:pb-32">
          <p className="hero-r1 mb-6 font-body text-[13px] font-medium leading-[1.4] tracking-[0.24em] uppercase text-beige">
            Handmade crochet fashion · Sri Lanka
          </p>

          <h1 className="hero-r2 mb-7 font-heading text-[clamp(52px,7.4vw,112px)] font-normal leading-[0.98] tracking-[-0.01em] text-ivory">
            Crocheted by hand.
            <br />
            <em className="italic text-blush">Worn like a story.</em>
          </h1>

          <p className="hero-r3 mb-10 max-w-[460px] font-body text-[17px] font-normal leading-[1.65] text-cream">
            One-of-one crochet tops, dresses and sets, stitched loop by loop in
            warm, earthy tones for the woman who likes her wardrobe a little
            more personal.
          </p>

          <div className="hero-r3 flex flex-wrap gap-4">
            <Button href="/shop" variant="primary">
              Shop Collection
            </Button>
            <Button href="/collections" variant="light">
              Explore Collection
            </Button>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-9 left-6 z-10 flex items-center gap-3.5 font-body text-[12px] font-medium leading-none tracking-[0.2em] uppercase text-cream md:left-16"
        >
          <span className="hero-cue block h-12 w-px bg-cream" />
          Scroll
        </div>
      </section>

      {/* Four ways to wear handmade */}
      <section className="bg-ivory px-6 py-[72px] md:px-16 md:py-[120px]">
        <Reveal>
          <SectionHeading
            eyebrow="Collections"
            title="Four ways to wear handmade."
            titleClassName="max-w-[720px]"
          />
        </Reveal>

        <div className="mt-14 grid grid-cols-1 auto-rows-[300px] gap-5 min-[861px]:grid-cols-[1.25fr_1fr_1fr] min-[861px]:grid-rows-[360px_360px]">
          {COLLECTION_CARDS.map((card, index) => (
            <Reveal
              key={card.title}
              delay={index * 70}
              className={`h-full ${card.gridClass}`}
            >
              <Link
                href="/collections"
                className="group relative block h-full min-h-[300px] overflow-hidden bg-cocoa text-white"
              >
                <Image
                  src={card.src}
                  alt={card.alt}
                  fill
                  sizes={card.sizes}
                  placeholder="blur"
                  blurDataURL={getBlurDataUrl(card.src)}
                  className={`object-cover ${card.position} transition-transform duration-[800ms] ease-editorial group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100`}
                />
                <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,rgba(57,40,32,0.8),rgba(57,40,32,0))] px-7 pt-12 pb-7">
                  <strong className="mb-2 block font-heading text-[36px] font-normal leading-[1.05]">
                    {card.title}
                  </strong>
                  <span className="font-body text-[12px] font-semibold leading-none tracking-[0.16em] uppercase">
                    {card.cta}
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Fresh off the hook */}
      <section className="bg-white px-6 py-[72px] md:px-16 md:py-[120px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <SectionHeading
              eyebrow="New Arrivals"
              title="Fresh off the hook."
            />
          </Reveal>

          <Button href="/shop" variant="link">
            Shop all
          </Button>
        </div>

        <div className="product-grid-home mt-14">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              variant="home"
              href={`/shop/${product.slug}`}
            />
          ))}
        </div>
      </section>

      {/* Every loop is a decision */}
      <section className="bg-cocoa px-6 py-[72px] md:px-16 md:py-[120px]">
        <div className="grid grid-cols-1 items-center gap-14 min-[861px]:grid-cols-2 min-[861px]:gap-24">
          <Reveal>
            <div className="relative mb-10 h-[520px] md:h-[680px]">
              <div className="absolute top-0 right-12 bottom-0 left-0 overflow-hidden bg-cocoa-border md:right-20">
                {STORY_MAIN_SLIDES.map((slide, index) => (
                  <Image
                    key={slide.src}
                    src={slide.src}
                    alt={slide.alt}
                    fill
                    sizes="(max-width: 860px) 100vw, 45vw"
                    placeholder="blur"
                    blurDataURL={getBlurDataUrl(slide.src)}
                    style={{ animationDelay: slide.delay }}
                    className={`story-fade ${
                      index === 0 ? "story-fade-first" : ""
                    } object-cover ${slide.position}`}
                  />
                ))}
              </div>

              <div className="absolute right-0 -bottom-10 h-[200px] w-[46%] overflow-hidden border-8 border-cocoa bg-cocoa-border md:h-[260px] md:w-[42%]">
                {STORY_DETAIL_SLIDES.map((slide, index) => (
                  <Image
                    key={slide.src}
                    src={slide.src}
                    alt={slide.alt}
                    fill
                    sizes="(max-width: 860px) 46vw, 20vw"
                    placeholder="blur"
                    blurDataURL={getBlurDataUrl(slide.src)}
                    style={{ animationDelay: slide.delay }}
                    className={`story-fade ${
                      index === 0 ? "story-fade-first" : ""
                    } object-cover object-center`}
                  />
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <SectionHeading
              tone="dark"
              eyebrow="Our Story"
              title="Every loop is a decision."
              description="Handmade crochet is slow on purpose. Each piece starts as a single thread and a sketch, and becomes something nobody else will be wearing — made by hand in Sri Lanka, in small batches."
            />
            <div className="mt-9">
              <Button href="/our-story" variant="link-light" arrow>
                Read our story
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Craftsmanship */}
      <section className="bg-cream px-6 py-[72px] md:px-16 md:py-[120px]">
        <div className="grid grid-cols-1 items-start gap-14 min-[861px]:grid-cols-2 min-[861px]:gap-24">
          <Reveal>
            <SectionHeading
              eyebrow="Craftsmanship"
              title="The detail is the design."
              description="From the first chain stitch to the last woven-in end, every garment passes through the same two hands."
            />
          </Reveal>

          <div>
            {CRAFTSMANSHIP_STEPS.map((step, index) => (
              <Reveal key={step.num} delay={index * 80}>
                <div
                  className={`flex items-center gap-8 border-t border-beige py-8 ${
                    index === CRAFTSMANSHIP_STEPS.length - 1
                      ? "border-b border-beige"
                      : ""
                  }`}
                >
                  <span className="min-w-[56px] font-heading text-[44px] leading-none italic text-terracotta-hover md:min-w-[84px] md:text-[64px]">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="mb-2 font-heading text-[30px] font-normal leading-[1.1] text-cocoa">
                      {step.title}
                    </h3>
                    <p className="m-0 font-body text-[16px] font-normal leading-[1.6] text-cocoa-soft">
                      {step.body}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Closing call-to-action band */}
      <section className="bg-ivory px-6 py-[72px] text-center md:px-16 md:py-[120px]">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="On Instagram"
            title="@yourhandle"
            description="New one-of-one drops, yarn palettes and pieces fresh off the hook — or message us directly for a custom stitch."
          />
        </Reveal>

        <div className="mt-14 mb-12 grid grid-cols-3 gap-3 min-[861px]:grid-cols-6">
          {INSTAGRAM_TILES.map((tile, index) => (
            <Link
              key={index}
              href="/contact"
              className="group relative block aspect-square overflow-hidden"
            >
              <div
                className={`pattern-dots absolute inset-0 flex items-center justify-center font-body text-[11px] font-medium leading-none tracking-[0.2em] uppercase transition-transform duration-[800ms] ease-editorial group-hover:scale-[1.08] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${tile.tone}`}
              >
                {tile.label}
              </div>
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Button href="/contact" variant="primary">
            Follow Us
          </Button>
          <Button href="/shop" variant="ghost" arrow>
            Shop Collection
          </Button>
        </div>
      </section>
    </>
  );
}
