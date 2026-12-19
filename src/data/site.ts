export interface FaqItem {
  question: string;
  answer: string;
}

const DEFAULT_WHATSAPP_NUMBER = "94770000000";
const DEFAULT_SITE_URL = "https://crochet-boutique.example.com";

function normalizeWhatsAppNumber(raw: string | undefined): string {
  const digits = (raw ?? "").replace(/\D/g, "");
  return digits.length > 0 ? digits : DEFAULT_WHATSAPP_NUMBER;
}

function normalizeSiteUrl(raw: string | undefined): string {
  const trimmed = (raw ?? "").trim().replace(/\/+$/, "");
  if (!trimmed) return DEFAULT_SITE_URL;
  try {
    return new URL(trimmed).toString().replace(/\/+$/, "");
  } catch {
    return DEFAULT_SITE_URL;
  }
}

const rawEnvNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
const resolvedSiteUrl = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

export const SITE_CONFIG = {
  brandName: "Your Label",
  wordmark: "YOUR LABEL",
  siteUrl: resolvedSiteUrl,
  whatsappNumber: normalizeWhatsAppNumber(rawEnvNumber),
  whatsappDisplay: rawEnvNumber || "[Phone number]",
  instagramHandle: "@yourhandle",
  instagramUrl: "#",
  email: "[Email address]",
  studioCity: "[City], Sri Lanka",
  studioHours: "Mon to Sat, 9am to 6pm. Pick-up by appointment.",
} as const;

export function buildAbsoluteUrl(pathname: string): string {
  const normalizedPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return normalizedPath === "/"
    ? SITE_CONFIG.siteUrl
    : `${SITE_CONFIG.siteUrl}${normalizedPath}`;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    message,
  )}`;
}

export const CONTACT_TOPICS = [
  "Order help",
  "Sizing",
  "Custom piece",
  "Wholesale",
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export const CONTACT_FAQS: readonly FaqItem[] = [
  {
    question: "How long does a made-to-order piece take?",
    answer:
      "Most pieces are stitched within [2 to 3 weeks]. We will confirm the exact timing on WhatsApp before you pay.",
  },
  {
    question: "Can I change the size or colour?",
    answer:
      "Yes. Add a note to your bag or message us. We can adjust length, fit and often colour to suit you.",
  },
  {
    question: "How does ordering work?",
    answer:
      "Add pieces to your bag and send the order to us on WhatsApp. We confirm stock, delivery and payment with you directly. No account and no card details on the site.",
  },
  {
    question: "Where do you deliver?",
    answer:
      "We deliver across Sri Lanka, with international orders on request. Delivery fees are quoted when we confirm your order.",
  },
  {
    question: "How should I care for my piece?",
    answer:
      "Hand wash cool, reshape flat and dry in the shade. Never wring or hang a crochet piece.",
  },
];
