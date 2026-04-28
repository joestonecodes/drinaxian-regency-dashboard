/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        void: "#0f1720",
        hull: "#151f2b",
        bulkhead: "#1b2634",
        plate: "#243244",
        phosphor: "#8fb8a3",
        signal: "#8fb0c9",
        caution: "#d4a94f",
        threat: "#d36b6b",
      },
      boxShadow: {
        terminal: "0 14px 34px rgba(0, 0, 0, 0.18)",
        insetGlow: "0 1px 0 rgba(255, 255, 255, 0.03)",
      },
      fontFamily: {
        interface: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["Roboto Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};
