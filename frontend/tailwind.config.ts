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
          950: "#1F242B",
          900: "#2C333D",
          800: "#3E4754",
          700: "#586270",
        },
        gold: {
          600: "#967241",
          500: "#C5A16A",
          400: "#D8BC8E",
          100: "#F4EDE2",
        },
        stone: {
          50: "#FAF8F4",
          100: "#F3EFE8",
          200: "#E6DFD4",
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
