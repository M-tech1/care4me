// Theme-aware tokens resolve to CSS variables defined in styles/globals.css (dark default, [data-theme="light"] override).
const themed = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Clash Display'", "sans-serif"],
        body: ["'Cabinet Grotesk'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        forest: {
          50:  "#f0faf4",
          100: "#d9f2e3",
          200: "#b6e4cb",
          300: "#84cfa9",
          400: "#4eb283",
          500: "#2d9467",
          600: "#1e7a52",
          700: "#196142",
          800: "#164d36",
          900: "#13402d",
          950: "#0a2419",
        },
        clay: themed("clay"),
        sand: "#e8ddd0",
        ember: "#c4572a",
        gold: "#d4a843",
      },
      backgroundColor: {
        veil: themed("veil"),
        forest: { 800: themed("surface-800"), 900: themed("surface-900"), 950: themed("surface-950") },
        red: { 950: themed("surface-red") },
        amber: { 950: themed("surface-amber") },
      },
      borderColor: {
        veil: themed("veil"),
      },
      textColor: {
        gold: themed("ink-gold"),
        forest: { 300: themed("ink-forest-300"), 400: themed("ink-forest-400") },
        red: { 300: themed("ink-red-300"), 400: themed("ink-red-400") },
        amber: { 300: themed("ink-amber-300"), 400: themed("ink-amber-400") },
        blue: { 300: themed("ink-blue-300"), 400: themed("ink-blue-400") },
      },
      animation: {
        "fade-up": "fadeUp 0.6s ease forwards",
        "fade-in": "fadeIn 0.4s ease forwards",
        "pulse-slow": "pulse 3s infinite",
        "float": "float 6s ease-in-out infinite",
        "shimmer": "shimmer 2s linear infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: 0, transform: "translateY(20px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
}
