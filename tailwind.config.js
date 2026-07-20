/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // Design tokens are driven by CSS custom properties (see src/styles/tokens.css)
      // so light/dark/theme switching happens purely in CSS. Tailwind utilities below
      // resolve to those variables, e.g. `bg-card`, `text-ink2`, `border-line`.
      colors: {
        bg: "var(--bg)",
        bg2: "var(--bg2)",
        card: "var(--card)",
        card2: "var(--card2)",
        ink: "var(--ink)",
        ink2: "var(--ink2)",
        ink3: "var(--ink3)",
        line: "var(--line)",
        marigold: "var(--marigold)",
        "marigold-deep": "var(--marigold-deep)",
        "on-marigold": "var(--on-marigold)",
        "marigold-soft": "var(--marigold-soft)",
        teal: "var(--teal)",
        "teal-deep": "var(--teal-deep)",
        "on-teal": "var(--on-teal)",
        "teal-soft": "var(--teal-soft)",
        "teal-text": "var(--teal-text)",
        star: "var(--star)",
        "star-soft": "var(--star-soft)",
        good: "var(--good)",
        "good-soft": "var(--good-soft)",
        redo: "var(--redo)",
        "redo-soft": "var(--redo-soft)",
        focus: "var(--focus)",
        scrim: "var(--scrim)",
      },
      fontFamily: {
        display: ["'Baloo 2'", "cursive"],
        body: ["Nunito", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "var(--shadow)",
        soft: "var(--shadow-sm)",
      },
      borderRadius: {
        pill: "999px",
      },
    },
  },
  plugins: [],
};
