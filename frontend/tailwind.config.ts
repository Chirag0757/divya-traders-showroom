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
          950: "#081A33",
          900: "#0E2D52",
          800: "#163E6E",
          700: "#225188",
        },
        gold: {
          600: "#A57E22",
          500: "#C59B38",
          400: "#D7B45C",
          100: "#F8F1DE",
        },
        stone: {
          50: "#FAF9F6",
          100: "#F3F1EC",
          200: "#E6E2D8",
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', '"Segoe UI"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
