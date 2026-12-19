import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Button } from "@/components/Button";
import { ContactForm } from "@/components/ContactForm";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { buildWhatsAppUrl, CONTACT_FAQS, SITE_CONFIG } from "@/data/site";
import { buildPageMetadata } from "@/lib/seo";

const FaqAccordion = dynamic(() =>
  import("@/components/FaqAccordion").then((mod) => mod.FaqAccordion),
);

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: "Contact",
    description:
      "Questions about sizing, colours or a custom handmade crochet piece? Chat with us on WhatsApp or send a message.",
    path: "/contact",
    image: "/images/48f92b2d9d821503985aa83a49735b8c.jpg",
    imageAlt: "Handmade terracotta crochet crop top crafted in Sri Lanka",
  });
}

const CONTACT_DETAILS = [
  {
    label: "WhatsApp",
    value: SITE_CONFIG.whatsappDisplay,
    note: "Fastest way to order or ask a question",
  },
  {
    label: "Instagram",
    value: SITE_CONFIG.instagramHandle,
    note: "New pieces and behind the scenes",
  },
  {
    label: "Email",
    value: SITE_CONFIG.email,
    note: "For wholesale and collaborations",
  },
  {
    label: "Studio",
    value: SITE_CONFIG.studioCity,
    note: SITE_CONFIG.studioHours,
  },
] as const;

export default function ContactPage() {
  const whatsappHelloUrl = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.brandName}! I have a question.`,
  );

  return (
    <div>
      {/* Page Head */}
      <section className="relative overflow-hidden bg-ivory px-6 pt-14 pb-12 md:px-16 md:pt-[88px] md:pb-[72px]">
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
          <span aria-current="page">Contact</span>
        </nav>

        <h1 className="m-0 font-heading text-[clamp(46px,6.2vw,92px)] font-normal leading-none tracking-[-0.01em] text-cocoa">
          <span className="line-wipe">
            <span style={{ animationDelay: "0.05s" }}>Let&apos;s talk</span>
          </span>
          <span className="line-wipe">
            <span style={{ animationDelay: "0.18s" }}>
              about <em className="italic text-terracotta">your piece.</em>
            </span>
          </span>
        </h1>

        <p className="mt-7 max-w-[520px] font-body text-[17px] font-normal leading-[1.7] text-cocoa-soft">
          Questions about sizing, colours or a custom order? Message us on
          WhatsApp and the maker replies personally.
        </p>

        <div
          aria-hidden="true"
          data-ghost="04"
          className="pointer-events-none absolute top-9 right-14 hidden select-none font-heading text-[clamp(120px,18vw,260px)] italic leading-none text-terracotta/9 before:content-[attr(data-ghost)] md:block"
        />
      </section>

      {/* Contact Details + WhatsApp Form */}
      <section className="bg-cream px-6 pt-16 pb-20 md:px-16 md:pt-[88px] md:pb-[104px]">
        <div className="grid grid-cols-1 items-start gap-16 min-[1101px]:grid-cols-[1fr_1.1fr] min-[1101px]:gap-24">
          <Reveal>
            <div>
              {CONTACT_DETAILS.map((item, index) => (
                <div
                  key={item.label}
                  className={`flex flex-col items-start gap-2 border-t border-beige py-7 md:flex-row md:gap-6 ${
                    index === CONTACT_DETAILS.length - 1
                      ? "border-b border-beige"
                      : ""
                  }`}
                >
                  <span className="block min-w-[104px] pt-1.5 font-body text-[11px] font-semibold leading-[1.6] tracking-[0.2em] uppercase text-terracotta-hover">
                    {item.label}
                  </span>
                  <div>
                    <strong className="block font-heading text-[28px] font-normal leading-[1.15] text-cocoa">
                      {item.value}
                    </strong>
                    <span className="mt-1 block font-body text-[14px] font-normal leading-[1.6] text-cocoa-muted">
                      {item.note}
                    </span>
                  </div>
                </div>
              ))}

              <div className="mt-9">
                <Button href={whatsappHelloUrl} external variant="primary">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 1 1-4.3 15.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.8Zm-3 4.2c-.2 0-.5.1-.7.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4 1 2.9.8 3.4.7.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3l-1.9-.9c-.3-.1-.5-.1-.7.1l-.9 1.1c-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.8-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6l.5-.6.3-.5v-.5l-.9-2.1c-.2-.5-.4-.5-.6-.5H9Z" />
                  </svg>
                  Chat on WhatsApp
                </Button>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <ContactForm />
          </Reveal>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="bg-ivory px-6 py-[72px] md:px-16 md:py-[120px]">
        <div className="grid grid-cols-1 items-start gap-14 min-[861px]:grid-cols-2 min-[861px]:gap-24">
          <Reveal>
            <SectionHeading
              eyebrow="Good to know"
              title={
                <>
                  Questions,{" "}
                  <em className="italic text-terracotta">answered.</em>
                </>
              }
            />
          </Reveal>

          <Reveal delay={80}>
            <FaqAccordion items={CONTACT_FAQS} />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
