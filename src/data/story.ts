export interface StorySlide {
  src: string;
  alt: string;
  objectPosition: string;
  delay: string;
}

export interface StoryStat {
  value: string;
  label: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface StoryValue {
  title: string;
  description: string;
}

export const STORY_META = {
  title: "Our Story",
  description:
    "Slow, on purpose. Handmade crochet fashion stitched loop by loop in Sri Lanka in small batches.",
} as const;

export const STORY_HERO = {
  breadcrumb: "Our Story",
  headlineLine1: "Slow,",
  headlineLine2: "on",
  headlineEmphasis: "purpose.",
  body: "Handmade crochet takes hours that no machine can shorten. Each piece begins as a sketch and a single thread, and ends as something nobody else will be wearing. [YOUR STORY: a few honest lines about who you are and why you started.]",
  primaryCta: {
    label: "Shop the pieces",
    href: "/shop",
  },
  secondaryCta: {
    label: "Talk to the maker",
    href: "/contact",
  },
  mainSlides: [
    {
      src: "/images/d3decdf70900a796b31ddb225f383df7.jpg",
      alt: "Woman wearing a handmade terracotta crochet top on the beach at sunset",
      objectPosition: "object-[50%_25%]",
      delay: "-1s",
    },
    {
      src: "/images/c059ea876b6f69af307302069f675f6d.jpg",
      alt: "Woman in a handmade turquoise crochet top in a sunlit garden",
      objectPosition: "object-[50%_22%]",
      delay: "4s",
    },
    {
      src: "/images/4a4e5e02aeeb4c9d8b12b16d5f07d650.jpg",
      alt: "Woman in a handmade yellow crochet top on a veranda",
      objectPosition: "object-[50%_20%]",
      delay: "9s",
    },
    {
      src: "/images/b78afa66bf632d5c4b3f463ffe5aeff4.jpg",
      alt: "Woman in a handmade striped crochet sweater by a window",
      objectPosition: "object-[50%_25%]",
      delay: "14s",
    },
  ] satisfies StorySlide[],
  detailSlides: [
    {
      src: "/images/aec6d282100cb7abe153953d9552f8f3.jpg",
      alt: "Close-up of the terracotta crochet stitching",
      objectPosition: "object-center",
      delay: "-1s",
    },
    {
      src: "/images/474ddf633b546d49b3944186a4947602.jpg",
      alt: "Close-up of the turquoise wave-stitch crochet",
      objectPosition: "object-center",
      delay: "4s",
    },
    {
      src: "/images/dbc66d3dfadadbe7a3c97be38ca8735d.jpg",
      alt: "Close-up of the yellow crochet stitching",
      objectPosition: "object-center",
      delay: "9s",
    },
    {
      src: "/images/d06f7117c85ed51321b5b471a158de84.jpg",
      alt: "Close-up of the striped mesh crochet",
      objectPosition: "object-center",
      delay: "14s",
    },
  ] satisfies StorySlide[],
} as const;

export const STORY_STATS: StoryStat[] = [
  {
    value: "1 pair",
    label: "of hands behind every piece",
  },
  {
    value: "0",
    label: "machines, shortcuts or factories",
  },
  {
    value: "1 of 1",
    label: "stitched in small batches",
  },
];

export const STORY_PROCESS = {
  eyebrow: "The process",
  title: "From a thread to a keepsake.",
  description:
    "Five quiet steps, always in the same order, always by the same two hands.",
  steps: [
    {
      number: "01",
      title: "Sketch & colour",
      description:
        "Every piece starts on paper, with a palette pulled from clay, sand, spice and sea.",
    },
    {
      number: "02",
      title: "Chosen yarn",
      description:
        "Soft, breathable fibres in earthy tones that hold their shape and colour.",
    },
    {
      number: "03",
      title: "Stitched loop by loop",
      description:
        "No machines, no shortcuts. Tension and pattern are checked as each row grows.",
    },
    {
      number: "04",
      title: "Finished by hand",
      description: "Edges, ends and fit are refined one piece at a time.",
    },
    {
      number: "05",
      title: "Packed with care",
      description:
        "Wrapped and sent to your door, ready to be worn and loved.",
    },
  ] satisfies ProcessStep[],
} as const;

export const STORY_QUOTE = {
  text: "“Nobody else will be wearing it.”",
  attribution: "The promise behind every loop",
} as const;

export const STORY_MAKER = {
  photoPlaceholder: "[YOUR STORY: Photo of the maker at work]",
  eyebrow: "The maker",
  name: "[Your name],",
  titleEmphasis: "and a very patient hook.",
  bio: "[YOUR STORY: where you learned to crochet, what you love about it, and what you hope each person feels when they put a piece on for the first time.]",
} as const;

export const STORY_VALUES: StoryValue[] = [
  {
    title: "Chosen yarn",
    description:
      "Only soft, breathable fibres that feel as good as they look.",
  },
  {
    title: "Made to measure",
    description:
      "Need a different size or length? We stitch it to fit you.",
  },
  {
    title: "Small batches",
    description:
      "Limited runs keep every piece personal and never mass-produced.",
  },
];

export const STORY_CLOSING_CTA = {
  titleBefore: "Ready to find",
  titleEmphasis: "your",
  titleAfter: "piece?",
  buttonLabel: "Shop the collection",
  buttonHref: "/shop",
} as const;
