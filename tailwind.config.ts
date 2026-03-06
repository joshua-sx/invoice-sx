import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        "n-text": "#37352F",
        "n-secondary": "#9B9A97",
        "n-border": "#EBEBEA",
        "n-bg": "#F7F6F3",
        "n-hover": "#EFEFED",
        "n-blue": "#2383E2",
        "n-placeholder": "#C4C4C0",
        "n-green": "#0F7B6C",
        "n-yellow": "#CB912F",
        "n-red": "#E03E3E"
      },
      fontFamily: {
        sans: [
          "var(--font-inter)",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ]
      }
    }
  },
  plugins: []
};

export default config;
