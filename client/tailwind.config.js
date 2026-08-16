/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          red: "#ED1D24",
          "red-dark": "#C91820",
          orange: "#F47A20",
          gold: "#FDBB10",
          yellow: "#FFD700",
        },
        charcoal: {
          DEFAULT: "#221E20",
          light: "#2E292B",
        },
        cream: {
          DEFAULT: "#FFF8EA",
          soft: "#FFFDF8",
          beige: "#FFE9C2",
          hover: "#FFF1D6",
        },
        brown: {
          muted: "#725B45",
        },
        border: {
          beige: "#F1C984",
        },
        // Legacy aliases for gradual migration
        navy: {
          DEFAULT: "#221E20",
          light: "#2E292B",
        },
        gold: {
          DEFAULT: "#FDBB10",
          light: "#FFD700",
          dark: "#F47A20",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "1.5rem",
        "card-lg": "1.75rem",
      },
      boxShadow: {
        warm: "0 4px 24px -4px rgba(114, 91, 69, 0.12), 0 2px 8px -2px rgba(114, 91, 69, 0.08)",
        "warm-lg": "0 8px 32px -8px rgba(114, 91, 69, 0.16), 0 4px 12px -4px rgba(114, 91, 69, 0.1)",
      },
    },
  },
  plugins: [],
};
