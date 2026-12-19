import Link from "next/link";
import { buildWhatsAppUrl, SITE_CONFIG } from "@/data/site";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/collections", label: "Collections" },
  { href: "/our-story", label: "Our Story" },
  { href: "/contact", label: "Contact" },
  { href: "/bag", label: "Bag" },
] as const;

const WHATSAPP_HELLO_URL = buildWhatsAppUrl(
  `Hello ${SITE_CONFIG.brandName}! I have a question.`,
);

export function Footer() {
  return (
    <footer className="bg-cocoa px-6 pt-[72px] pb-10 text-cream md:px-16 md:pt-[120px] md:pb-10">
      <div className="grid grid-cols-2 gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-1">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center font-heading text-[28px] font-medium leading-none tracking-[0.22em] text-ivory"
          >
            YOUR LABEL
          </Link>
          <p className="mt-5 max-w-[300px] font-body text-[15px] font-normal leading-[1.7] text-beige">
            Handmade crochet fashion, stitched in Sri Lanka.
          </p>
        </div>

        <div>
          <p className="mb-3 font-body text-[12px] font-medium leading-none tracking-[0.2em] uppercase text-beige">
            Navigate
          </p>
          <ul className="m-0 list-none p-0">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex min-h-[44px] items-center font-body text-[15px] font-normal leading-none text-cream transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-3 font-body text-[12px] font-medium leading-none tracking-[0.2em] uppercase text-beige">
            Contact
          </p>
          <div className="flex flex-col">
            <span className="flex min-h-[44px] items-center font-body text-[15px] font-normal leading-none text-cream">
              {SITE_CONFIG.whatsappDisplay}
            </span>
            <span className="flex min-h-[44px] items-center font-body text-[15px] font-normal leading-none text-cream">
              {SITE_CONFIG.email}
            </span>
            <span className="flex min-h-[44px] items-center font-body text-[15px] font-normal leading-none text-cream">
              {SITE_CONFIG.studioCity}
            </span>
          </div>
        </div>

        <div>
          <p className="mb-3 font-body text-[12px] font-medium leading-none tracking-[0.2em] uppercase text-beige">
            Follow
          </p>
          <div className="flex flex-col">
            <a
              href="#"
              className="flex min-h-[44px] items-center font-body text-[15px] font-normal leading-none text-cream transition-colors hover:text-white"
            >
              Instagram
            </a>
            <a
              href={WHATSAPP_HELLO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center font-body text-[15px] font-normal leading-none text-cream transition-colors hover:text-white"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </div>

      <div className="mt-[72px] border-t border-cocoa-border pt-6 font-body text-[13px] font-normal leading-[1.5] text-beige">
        © 2026 YOUR LABEL. All rights reserved.
      </div>
    </footer>
  );
}
