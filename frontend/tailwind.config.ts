import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#0A233E",
          900: "#11375E",
          800: "#1B4B7A",
          700: "#2C5E8E",
          100: "#E8EFF6",
          50: "#F2F6FA",
        },
        gold: {
          700: "#8A6B25",
          600: "#9E7B2E",
          500: "#C1993E",
          400: "#D5B464",
          300: "#E3CA8B",
          100: "#F6EFE0",
          50: "#FBF7EE",
        },
        stone: {
          50: "#FAF8F4",
          100: "#F3EFE7",
          200: "#E6DFD2",
        },
      },
      fontFamily: {
        serif: ['"Inter Tight"', '"Inter"', "system-ui", "sans-serif"],
        display: ['"Inter Tight"', '"Inter"', "system-ui", "sans-serif"],
        sans: ['"Inter"', '"Segoe UI"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
