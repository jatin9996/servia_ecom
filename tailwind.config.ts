import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Legacy aliases (keep existing class usage working)
        paper: "#FAF9FE",
        ivory: "#F4F3F8",
        ink: "#1A1B1F",
        clay: "#002555",
        claydeep: "#1B3B6F",
        sage: "#002555",
        sand: "#EEEDF2",
        stone: "#43474F",
        line: "#C4C6D1",
        moss: "#1B6E4A",
        // Stitch design tokens
        accent: "#B5651D",
        success: "#1B6E4A",
        warning: "#B2631B",
        error: "#BA1A1A",
        primary: {
          DEFAULT: "#002555",
          container: "#1B3B6F",
          on: "#FFFFFF",
          "on-container": "#8AA7E1",
        },
        secondary: {
          DEFAULT: "#934B00",
          container: "#FEA054",
          on: "#FFFFFF",
          "on-container": "#703800",
        },
        surface: {
          DEFAULT: "#FAF9FE",
          dim: "#DAD9DE",
          bright: "#FAF9FE",
          lowest: "#FFFFFF",
          low: "#F4F3F8",
          container: "#EEEDF2",
          high: "#E9E7ED",
          highest: "#E3E2E7",
          variant: "#E0E2ED",
        },
        "on-surface": {
          DEFAULT: "#1A1B1F",
          variant: "#43474F",
        },
        outline: {
          DEFAULT: "#747780",
          variant: "#C4C6D1",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        headline: ["var(--font-display)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        title: ["var(--font-sans)", "system-ui", "sans-serif"],
        body: ["var(--font-sans)", "system-ui", "sans-serif"],
        label: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        "display-lg": [
          "48px",
          { lineHeight: "54px", letterSpacing: "-0.02em", fontWeight: "700" },
        ],
        "display-lg-mobile": [
          "32px",
          { lineHeight: "38px", letterSpacing: "-0.015em", fontWeight: "700" },
        ],
        "headline-lg": [
          "36px",
          { lineHeight: "42px", letterSpacing: "-0.015em", fontWeight: "700" },
        ],
        "headline-lg-mobile": [
          "28px",
          { lineHeight: "34px", letterSpacing: "-0.01em", fontWeight: "700" },
        ],
        "headline-md": [
          "24px",
          { lineHeight: "30px", letterSpacing: "-0.01em", fontWeight: "600" },
        ],
        "title-lg": [
          "20px",
          { lineHeight: "28px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "title-md": [
          "16px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "body-lg": [
          "16px",
          { lineHeight: "26px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-md": [
          "14px",
          { lineHeight: "22px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "label-lg": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0.01em", fontWeight: "600" },
        ],
        "label-sm": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.02em", fontWeight: "500" },
        ],
        "mono-md": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0.02em", fontWeight: "500" },
        ],
        "mono-sm": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.03em", fontWeight: "500" },
        ],
      },
      borderRadius: {
        sm: "6px",
        DEFAULT: "8px",
        md: "12px",
        lg: "16px",
        xl: "20px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        "section-md": "48px",
        "section-lg": "64px",
        "page-margin": "32px",
      },
      boxShadow: {
        sheet: "0 24px 80px rgba(0, 37, 85, 0.16)",
      },
      maxWidth: {
        page: "1280px",
      },
      transitionDuration: {
        "state-change": "120ms",
        "surface-enter": "260ms",
        "surface-exit": "180ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
        "surface-exit": "cubic-bezier(0.3, 0, 1, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
