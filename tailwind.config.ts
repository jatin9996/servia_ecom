import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FFFFFF",
        ivory: "#F7F9FC",
        ink: "#0A192F",
        clay: "#1B3F73",
        claydeep: "#122C52",
        sage: "#0F294D",
        sand: "#EBF0F7",
        stone: "#5A6B82",
        line: "#D6E0EC",
        moss: "#1B3F73",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        sheet: "0 24px 80px rgba(10, 25, 47, 0.18)",
      },
      maxWidth: {
        page: "1240px",
      },
    },
  },
  plugins: [],
};

export default config;
