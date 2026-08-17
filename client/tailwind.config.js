/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Northline brand tokens - deliberately not the generic
        // cream/terracotta AI-default palette. Slate + shingle-gold reads
        // as "roofing contractor," not "SaaS landing page."
        slate: {
          950: "#101820",
          900: "#182430",
          800: "#223244",
          700: "#324459",
        },
        shingle: {
          400: "#E8A33D",
          500: "#D68F27",
          600: "#B5721A",
        },
        brick: {
          500: "#B4472C",
          600: "#8F3720",
        },
        chalk: "#F6F4EF",
      },
      fontFamily: {
        display: ['"Barlow Condensed"', "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
