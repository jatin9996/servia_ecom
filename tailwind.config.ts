import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Legacy aliases (keep existing class usage working)
        paper: "#FFFdfB",
        ivory: "#F7F4EF",
        ink: "#1A1814",
        clay: "#1A1814",
        claydeep: "#333333",
        sage: "#1A1814",
        sand: "#EFE8DE",
        stone: "#6B6560",
        line: "#E8E2D9",
        moss: "#1F7A4D",
        accent: "#D8C8B5",
        promo: "#D97706",
        success: "#1F7A4D",
        warning: "#B2631B",
        error: "#B42318",
        primary: {
          DEFAULT: "#1A1814",
          container: "#33302B",
          on: "#FFFFFF",
          "on-container": "#D8C8B5",
        },
        secondary: {
          DEFAULT: "#6B6560",
          container: "#D8C8B5",
          on: "#1A1814",
          "on-container": "#1A1814",
        },
        surface: {
          DEFAULT: "#FFFdfB",
          dim: "#E8E2D9",
          bright: "#FFFFFF",
          lowest: "#FFFFFF",
          low: "#F7F4EF",
          container: "#EFE8DE",
          high: "#E4DCD1",
          highest: "#D8C8B5",
          variant: "#EFE8DE",
        },
        "on-surface": {
          DEFAULT: "#1A1814",
          variant: "#6B6560",
        },
        outline: {
          DEFAULT: "#8A847C",
          variant: "#E8E2D9",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        headline: ["var(--font-display)", "system-ui", "sans-serif"],
        serif: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        title: ["var(--font-sans)", "system-ui", "sans-serif"],
        body: ["var(--font-sans)", "system-ui", "sans-serif"],
        label: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-lg": [
          "56px",
          { lineHeight: "62px", letterSpacing: "-0.03em", fontWeight: "500" },
        ],
        "display-lg-mobile": [
          "36px",
          { lineHeight: "42px", letterSpacing: "-0.02em", fontWeight: "500" },
        ],
        "headline-lg": [
          "40px",
          { lineHeight: "46px", letterSpacing: "-0.025em", fontWeight: "500" },
        ],
        "headline-lg-mobile": [
          "30px",
          { lineHeight: "36px", letterSpacing: "-0.02em", fontWeight: "500" },
        ],
        "headline-md": [
          "26px",
          { lineHeight: "32px", letterSpacing: "-0.02em", fontWeight: "500" },
        ],
        "title-lg": [
          "20px",
          { lineHeight: "28px", letterSpacing: "-0.01em", fontWeight: "500" },
        ],
        "title-md": [
          "16px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "500" },
        ],
        "body-lg": [
          "17px",
          { lineHeight: "28px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-md": [
          "15px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "label-lg": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0.01em", fontWeight: "500" },
        ],
        "label-sm": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.04em", fontWeight: "500" },
        ],
        "mono-md": [
          "13px",
          { lineHeight: "20px", letterSpacing: "0.06em", fontWeight: "500" },
        ],
        "mono-sm": [
          "11px",
          { lineHeight: "16px", letterSpacing: "0.12em", fontWeight: "500" },
        ],
      },
      borderRadius: {
        sm: "2px",
        DEFAULT: "2px",
        md: "4px",
        lg: "6px",
        xl: "8px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        "section-md": "72px",
        "section-lg": "96px",
        "page-margin": "40px",
      },
      boxShadow: {
        sheet: "0 16px 48px rgba(26, 24, 20, 0.08)",
        card: "0 10px 30px rgba(26, 24, 20, 0.06)",
      },
      maxWidth: {
        page: "1240px",
      },
      transitionDuration: {
        "state-change": "180ms",
        "surface-enter": "280ms",
        "surface-exit": "200ms",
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
