import type { ProductCategory } from "@/lib/product-types";
import { buildWhatsAppUrl, SITE_CONFIG } from "@/data/site";

export interface CollectionSpread {
  id: string;
  number: string;
  title: string;
  emphasis: string;
  description: string;
  category: ProductCategory;
  href: string;
  cta: string;
  background: "ivory" | "cream";
  reversed?: boolean;
  image: {
    src: string;
    alt: string;
    objectPosition?: string;
  };
  productIds: string[];
}

export interface ComingSoonSpread {
  eyebrow: string;
  ghostText: string;
  title: string;
  emphasis: string;
  description: string;
  whatsappHref: string;
  whatsappCta: string;
  secondaryCta: string;
  secondaryHref: string;
}

export const COLLECTIONS_INTRO = {
  eyebrow: "Collections",
  number: "02",
  headlineLine1: "Four ways",
  headlineLine2: "to wear",
  headlineEmphasis: "handmade.",
  lede: "Each collection grows slowly, one piece at a time. Start with what is ready now, or tell us what you would like stitched next.",
} as const;

export const COLLECTIONS_TICKER = [
  "Handmade crochet",
  "Stitched loop by loop",
  "Made in Sri Lanka",
  "One of a kind",
  "Worn like a story",
] as const;

export const COLLECTION_SPREADS: CollectionSpread[] = [
  {
    id: "crochet-tops",
    number: "01",
    title: "Crochet",
    emphasis: "Tops",
    description:
      "Ruffle straps, wave stitches and sun-warmed colours. Light, fitted pieces for long, warm days.",
    category: "Tops",
    href: "/shop?category=Tops",
    cta: "Shop the tops",
    background: "ivory",
    reversed: false,
    image: {
      src: "/images/d3decdf70900a796b31ddb225f383df7.jpg",
      alt: "Woman in a terracotta crochet top on a beach at sunset",
      objectPosition: "object-[50%_25%]",
    },
    productIds: ["seafoam", "marigold", "terracotta"],
  },
  {
    id: "sweaters-pullovers",
    number: "02",
    title: "Sweaters &",
    emphasis: "Pullovers",
    description:
      "Generous shapes in earthy bands of colour. Open mesh and balloon sleeves for cooler evenings.",
    category: "Sweaters",
    href: "/shop?category=Sweaters",
    cta: "Shop the sweaters",
    background: "cream",
    reversed: true,
    image: {
      src: "/images/b78afa66bf632d5c4b3f463ffe5aeff4.jpg",
      alt: "Woman in a striped crochet sweater by a window",
      objectPosition: "object-[50%_25%]",
    },
    productIds: ["berry", "harvest"],
  },
];

export const COMING_SOON_SPREAD: ComingSoonSpread = {
  eyebrow: "Coming next",
  ghostText: "Soon",
  title: "Dresses & Sets:",
  emphasis: "coming soon.",
  description:
    "We are stitching the first dresses and matching two-piece sets now. Message us on WhatsApp to request a custom piece stitched to your measurements, or to be notified the moment they land.",
  whatsappHref: buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.brandName}! I would love to ask about a custom crochet dress or matching set.`,
  ),
  whatsappCta: "Ask for a custom piece",
  secondaryCta: "Shop what is ready",
  secondaryHref: "/shop",
};
