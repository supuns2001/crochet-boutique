import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/Button";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import {
  STORY_CLOSING_CTA,
  STORY_HERO,
  STORY_MAKER,
  STORY_META,
  STORY_PROCESS,
  STORY_QUOTE,
  STORY_STATS,
  STORY_VALUES,
} from "@/data/story";
import { getBlurDataUrl } from "@/lib/blur-placeholders";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: STORY_META.title,
    description: STORY_META.description,
    path: "/our-story",
    image: "/images/4a4e5e02aeeb4c9d8b12b16d5f07d650.jpg",
    imageAlt: "Woman wearing a handmade marigold crochet top on a veranda",
  });
}

export default function OurStoryPage() {
  return (
    <div>
      {/* Split Hero */}
      <section className="bg-ivory px-6 pt-14 pb-[72px] md:px-16 md:pt-[88px] md:pb-[120px]">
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
          <span aria-current="page">{STORY_HERO.breadcrumb}</span>
        </nav>

        <div className="grid grid-cols-1 items-center gap-14 min-[861px]:grid-cols-2 min-[861px]:gap-[72px]">
          <div>
            <h1 className="m-0 font-heading text-[clamp(52px,8vw,128px)] font-normal leading-[0.96] tracking-[-0.015em] text-cocoa">
              <span className="line-wipe">
                <span style={{ animationDelay: "0.05s" }}>
                  {STORY_HERO.headlineLine1}
                </span>
              </span>
              <span className="line-wipe">
                <span style={{ animationDelay: "0.18s" }}>
                  {STORY_HERO.headlineLine2}{" "}
                  <em className="italic text-terracotta">
                    {STORY_HERO.headlineEmphasis}
                  </em>
                </span>
              </span>
            </h1>

            <p className="my-9 max-w-[480px] font-body text-[18px] font-normal leading-[1.75] text-cocoa-soft">
              {STORY_HERO.body}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Button href={STORY_HERO.primaryCta.href} variant="primary" arrow>
                {STORY_HERO.primaryCta.label}
              </Button>
              <Button href={STORY_HERO.secondaryCta.href} variant="link">
                {STORY_HERO.secondaryCta.label}
              </Button>
            </div>
          </div>

          {/* Pure-CSS 20s 4-image fade slider + detail inset */}
          <div className="relative mb-10 h-[520px] md:h-[680px]">
            <div className="absolute top-0 right-12 bottom-0 left-0 overflow-hidden bg-cream md:right-20">
              {STORY_HERO.mainSlides.map((slide, index) => (
                <Image
                  key={slide.src}
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  loading={index === 0 ? "eager" : "lazy"}
                  sizes="(max-width: 860px) 100vw, 45vw"
                  placeholder="blur"
                  blurDataURL={getBlurDataUrl(slide.src)}
                  style={{ animationDelay: slide.delay }}
                  className={`story-fade ${
                    index === 0 ? "story-fade-first" : ""
                  } object-cover ${slide.objectPosition}`}
                />
              ))}
            </div>

            <div className="absolute right-0 -bottom-10 h-[200px] w-[46%] overflow-hidden border-8 border-ivory bg-cream md:h-[260px] md:w-[42%]">
              {STORY_HERO.detailSlides.map((slide, index) => (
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
                  } object-cover ${slide.objectPosition}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Cocoa Numbers Band */}
      <section className="grid grid-cols-1 bg-cocoa text-ivory min-[861px]:grid-cols-3">
        {STORY_STATS.map((stat, index) => (
          <Reveal key={stat.value} delay={index * 80}>
            <div
              className={`px-6 py-10 md:p-16 ${
                index < STORY_STATS.length - 1
                  ? "border-b border-beige/20 min-[861px]:border-r min-[861px]:border-b-0"
                  : ""
              }`}
            >
              <strong className="block font-heading text-[clamp(56px,6vw,92px)] font-normal leading-none text-blush">
                {stat.value}
              </strong>
              <span className="mt-2.5 block font-body text-[12px] font-medium leading-[1.6] tracking-[0.2em] uppercase text-beige">
                {stat.label}
              </span>
            </div>
          </Reveal>
        ))}
      </section>

      {/* The Process */}
      <section className="bg-cream px-6 py-[72px] md:px-16 md:py-[120px]">
        <div className="grid grid-cols-1 items-start gap-14 min-[861px]:grid-cols-2 min-[861px]:gap-24">
          <Reveal className="min-[861px]:sticky min-[861px]:top-[120px]">
            <SectionHeading
              eyebrow={STORY_PROCESS.eyebrow}
              title={STORY_PROCESS.title}
              description={STORY_PROCESS.description}
            />
          </Reveal>

          <div>
            {STORY_PROCESS.steps.map((step, index) => (
              <Reveal key={step.number} delay={index * 60}>
                <div
                  className={`flex items-center gap-8 border-t border-beige py-8 ${
                    index === STORY_PROCESS.steps.length - 1
                      ? "border-b border-beige"
                      : ""
                  }`}
                >
                  <span className="min-w-[56px] font-heading text-[44px] italic leading-none text-terracotta-hover md:min-w-[84px] md:text-[64px]">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="mb-2 font-heading text-[30px] font-normal leading-[1.1] text-cocoa">
                      {step.title}
                    </h3>
                    <p className="m-0 font-body text-[16px] font-normal leading-[1.6] text-cocoa-soft">
                      {step.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Pull Quote */}
      <section className="relative overflow-hidden bg-terracotta px-6 py-20 text-center text-ivory md:px-16 md:py-[120px]">
        <Reveal>
          <blockquote className="mx-auto max-w-[980px] font-heading text-[clamp(38px,5.2vw,78px)] font-normal italic leading-[1.08] tracking-[-0.01em]">
            {STORY_QUOTE.text}
          </blockquote>
          <p className="mt-8 mb-0 font-body text-[12px] font-medium leading-none tracking-[0.24em] uppercase text-[#F2D3C5]">
            {STORY_QUOTE.attribution}
          </p>
        </Reveal>
      </section>

      {/* The Maker, Values Grid & Closing CTA */}
      <section className="bg-white px-6 py-[72px] md:px-16 md:py-[120px]">
        <div className="grid grid-cols-1 items-center gap-14 min-[861px]:grid-cols-2 min-[861px]:gap-24">
          <Reveal>
            <div className="pattern-dots relative flex aspect-[4/5] items-center justify-center bg-beige px-8 text-center font-body text-[11px] font-medium leading-[1.8] tracking-[0.2em] uppercase text-cocoa-soft">
              <span>{STORY_MAKER.photoPlaceholder}</span>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <SectionHeading
              eyebrow={STORY_MAKER.eyebrow}
              title={
                <>
                  {STORY_MAKER.name}{" "}
                  <em className="italic text-terracotta">
                    {STORY_MAKER.titleEmphasis}
                  </em>
                </>
              }
              description={STORY_MAKER.bio}
            />
          </Reveal>
        </div>

        {/* Values Grid */}
        <div className="mt-16 grid grid-cols-1 gap-6 min-[861px]:grid-cols-3">
          {STORY_VALUES.map((value, index) => (
            <Reveal key={value.title} delay={index * 70}>
              <div className="h-full border-t-2 border-terracotta bg-ivory px-8 pt-9 pb-10 transition-[transform,box-shadow] duration-[600ms] ease-boutique hover:-translate-y-2 hover:shadow-[0_30px_40px_-28px_rgba(57,40,32,0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                <h3 className="mb-2.5 font-heading text-[30px] font-normal leading-[1.1] text-cocoa">
                  {value.title}
                </h3>
                <p className="m-0 font-body text-[15px] font-normal leading-[1.7] text-cocoa-soft">
                  {value.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Closing CTA */}
        <Reveal>
          <div className="mt-[88px] grid grid-cols-1 items-center gap-8 bg-cream px-6 py-10 md:grid-cols-[1fr_auto] md:gap-10 md:px-16 md:py-14">
            <h2 className="m-0 font-heading text-[clamp(30px,3.4vw,48px)] font-normal leading-[1.1] text-cocoa">
              {STORY_CLOSING_CTA.titleBefore}{" "}
              <em className="italic text-terracotta">
                {STORY_CLOSING_CTA.titleEmphasis}
              </em>{" "}
              {STORY_CLOSING_CTA.titleAfter}
            </h2>
            <Button href={STORY_CLOSING_CTA.buttonHref} variant="primary" arrow>
              {STORY_CLOSING_CTA.buttonLabel}
            </Button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
