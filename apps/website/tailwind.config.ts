import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx}",
    "../../packages/design-tokens/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#0F2C4F",
          "navy-dark": "#0A1E37",
          gold: "#B8923D",
          charcoal: "#2D3748",
          bg: "#F7FAFC",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "var(--font-tamil)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
