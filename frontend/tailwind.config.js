/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/components/**/*.{js,jsx,ts,tsx}",
    "./src/pages/**/*.{js,jsx,ts,tsx}",
    "./src/context/**/*.{js,jsx,ts,tsx}",
    "./src/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Onest"', "system-ui", "sans-serif"],
        cardi: ['"Instrument Serif"', "Georgia", "serif"],
        serif: ['"Instrument Serif"', "Georgia", "serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        slatebase: {
          DEFAULT: "#2C2C2C",
          deep: "#232323",
          card: "#353535",
          elevated: "#3D3D3D",
          border: "#464646",
        },
        lighttext: {
          DEFAULT: "#E4E4E4",
          muted: "#B4B4B4",
          subtle: "#8E8E8E",
        },
        cyanaccent: {
          DEFAULT: "#A8DADC",
          hover: "#BCE4E6",
          dim: "rgba(168, 218, 220, 0.14)",
        },
        pinkaccent: {
          DEFAULT: "#FFC1CC",
          hover: "#FFD1DA",
          dim: "rgba(255, 193, 204, 0.14)",
        },
        lavender: {
          DEFAULT: "#B39CD0",
          hover: "#C4B0DD",
          dark: "#997EBC",
          dim: "rgba(179, 156, 208, 0.16)",
        },
        // Keep legacy utility aliases mapped cleanly
        "top-blue": "#A8DADC",
        white1: "#353535",
        blue1: "#2C2C2C",
      },
      boxShadow: {
        card: "0 2px 6px rgba(0, 0, 0, 0.25), 0 10px 28px -8px rgba(0, 0, 0, 0.35)",
        "card-hover":
          "0 6px 16px rgba(0, 0, 0, 0.32), 0 18px 36px -10px rgba(0, 0, 0, 0.45)",
        nav: "0 1px 0 rgba(255, 255, 255, 0.06), 0 8px 24px -16px rgba(0, 0, 0, 0.6)",
        glow: "0 8px 24px -6px rgba(179, 156, 208, 0.42)",
        "glow-cyan": "0 8px 24px -6px rgba(168, 218, 220, 0.32)",
        "glow-pink": "0 8px 24px -6px rgba(255, 193, 204, 0.32)",
      },
      backgroundImage: {
        "grid-subtle":
          "linear-gradient(to right, rgba(228, 228, 228, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(228, 228, 228, 0.045) 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid-28": "28px 28px",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.375rem",
      },
    },
  },
  plugins: [],
};
