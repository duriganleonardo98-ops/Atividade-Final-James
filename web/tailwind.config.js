/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          50:  "#eef4ff",
          100: "#dae6ff",
          200: "#bcd2ff",
          300: "#8db3ff",
          400: "#5a8aff",
          500: "#2f63ff",
          600: "#1a47e6",
          700: "#1638b4",
          800: "#16328f",
          900: "#172e74",
        },
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(47,99,255,0.25), 0 10px 40px -10px rgba(47,99,255,0.45)",
      },
      keyframes: {
        floaty: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
      animation: {
        floaty: "floaty 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
