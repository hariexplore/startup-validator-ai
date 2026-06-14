import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#EEF2FF",
          100: "#E0E7FF",
          400: "#818CF8",
          500: "#6366F1",
          600: "#4F46E5",
          700: "#4338CA",
          900: "#1E1B4B",
        },
        surface: {
          DEFAULT: "#0F0F23",
          card: "#16163A",
          border: "rgba(99,102,241,0.15)",
        },
        agent: {
          ceo: "#6366F1",
          market: "#0EA5E9",
          competitor: "#8B5CF6",
          product: "#10B981",
          finance: "#F59E0B",
          risk: "#EF4444",
          investor: "#EC4899",
        },
        score: {
          excellent: "#10B981",
          good: "#22D3EE",
          average: "#F59E0B",
          poor: "#EF4444",
        },
        glass: {
          DEFAULT: "rgba(255,255,255,0.04)",
          border: "rgba(255,255,255,0.08)",
          hover: "rgba(255,255,255,0.07)",
        },
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgba(99,102,241,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(99,102,241,.04) 1px,transparent 1px)",
        "hero-glow":
          "radial-gradient(ellipse 80% 60% at 50% -10%,rgba(99,102,241,.35),transparent)",
        "card-glow":
          "radial-gradient(ellipse 60% 40% at 50% 0%,rgba(99,102,241,.12),transparent)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(.4,0,.6,1) infinite",
        "fade-in": "fadeIn .4s ease forwards",
        "slide-up": "slideUp .5s ease forwards",
        "slide-in-right": "slideInRight .4s ease forwards",
        shimmer: "shimmer 1.5s infinite",
        "spin-slow": "spin 3s linear infinite",
        "bounce-slow": "bounce 2s infinite",
        "glow-pulse": "glowPulse 2s ease-in-out infinite",
        "typing": "typing 1.4s steps(3,end) infinite",
      },
      keyframes: {
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: {
          from: { opacity: "0", transform: "translateY(20px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        slideInRight: {
          from: { opacity: "0", transform: "translateX(20px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        glowPulse: {
          "0%, 100%": { boxShadow: "0 0 20px rgba(99,102,241,0.3)" },
          "50%": { boxShadow: "0 0 40px rgba(99,102,241,0.6)" },
        },
        typing: {
          "0%": { content: "''" },
          "33%": { content: "'.'" },
          "66%": { content: "'..'" },
          "100%": { content: "'...'" },
        },
      },
      backdropBlur: { xs: "2px" },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
