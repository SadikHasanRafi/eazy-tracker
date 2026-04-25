import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Oswald'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        bg: "#080808",
        surface: "#0f0f0f",
        panel: "#131313",
        border: "#1e1e1e",
        accent: "#00ff88",
        "accent-dim": "#00cc6a",
        "accent-glow": "rgba(0,255,136,0.12)",
        muted: "#444444",
        label: "#888888",
        text: "#e0e0e0",
        danger: "#ff4444",
        warn: "#ffaa00",
      },
      boxShadow: {
        glow: "0 0 20px rgba(0,255,136,0.15)",
        "glow-sm": "0 0 8px rgba(0,255,136,0.2)",
        panel: "0 0 0 1px #1e1e1e",
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease forwards",
        "slide-in": "slideIn 0.25s ease forwards",
        pulse: "pulse 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideIn: {
          from: { opacity: "0", transform: "translateX(-8px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
