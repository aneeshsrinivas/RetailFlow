import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./features/**/*.{ts,tsx}",
    "./config/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#5046E5",
          hover: "#4338CA",
          active: "#3730A3",
          container: "#EEF2FF",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#7C3AED",
          container: "#F5F3FF",
          foreground: "#FFFFFF",
        },
        background: "#F7F8FC",
        surface: {
          DEFAULT: "#FFFFFF",
          variant: "#F8F9FC",
          hover: "#F1F3F9",
        },
        ink: {
          DEFAULT: "#111827",
          secondary: "#475569",
          muted: "#64748B",
        },
        outline: {
          DEFAULT: "#E2E5EC",
          subtle: "#E8EAF0",
          focus: "#6366F1",
        },
        success: {
          DEFAULT: "#15803D",
          container: "#F0FDF4",
          foreground: "#14532D",
        },
        warning: {
          DEFAULT: "#B45309",
          container: "#FFFBEB",
          foreground: "#78350F",
        },
        error: {
          DEFAULT: "#DC2626",
          container: "#FEF2F2",
          foreground: "#7F1D1D",
        },
        info: {
          DEFAULT: "#2563EB",
          container: "#EFF6FF",
          foreground: "#1E3A8A",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "JetBrains Mono", "ui-monospace", "monospace"],
      },
      borderRadius: {
        sm: "6px",
        DEFAULT: "8px",
        md: "12px",
        lg: "16px",
        xl: "20px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(17, 24, 39, 0.04)",
        elevated: "0 8px 24px rgba(17, 24, 39, 0.08)",
      },
      width: {
        sidebar: "248px",
        "sidebar-collapsed": "72px",
      },
      height: {
        topbar: "64px",
      },
    },
  },
  plugins: [],
};

export default config;
