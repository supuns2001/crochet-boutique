import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ivory: "var(--ivory)",
        cream: "var(--cream)",
        terracotta: {
          DEFAULT: "var(--terracotta)",
          hover: "var(--terracotta-hover)",
        },
        "terracotta-hover": "var(--terracotta-hover)",
        cocoa: {
          DEFAULT: "var(--cocoa)",
          soft: "var(--cocoa-soft)",
          muted: "var(--cocoa-muted)",
          border: "var(--cocoa-border)",
        },
        beige: "var(--beige)",
        blush: "var(--blush)",
        sand: {
          DEFAULT: "var(--sand)",
          light: "var(--sand-light)",
          placeholder: "var(--sand-placeholder)",
        },
        clay: "var(--clay)",
        olive: "var(--olive)",
        rust: "var(--rust)",
      },
      fontFamily: {
        heading: ["var(--font-cormorant-garamond)", "Georgia", "serif"],
        serif: ["var(--font-cormorant-garamond)", "Georgia", "serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      transitionTimingFunction: {
        boutique: "cubic-bezier(0.2, 0.8, 0.2, 1)",
        editorial: "cubic-bezier(0.2, 0.7, 0.2, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
