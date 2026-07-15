import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // NeSy brand palette (mirrors lib/constants COLORS — locked values).
        // Additive only: lets new UI use className-based styling instead of
        // inline styles. Existing components are unaffected.
        nesy: {
          bg: "#0F1E33",
          bgAlt: "#1a2940",
          accent: "#3B5A80",
          surface: "#DCE9F5",
          positive: "#7FB69E",
          muted: "#8B95A5",
          warm: "#D9A566",
        },
      },
      boxShadow: {
        glow: "0 0 40px rgba(59, 90, 128, 0.35)",
      },
    },
  },
  plugins: [],
};
export default config;
