import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Inter", "Syne", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"]
      },
      colors: {
        bg: "var(--bg)",
        bg2: "var(--bg-2)",
        bg3: "var(--bg-3)",
        surface: "var(--surface)",
        surface2: "var(--surface-2)",
        surface3: "var(--surface-3)",
        accent: "var(--accent)",
        accent2: "var(--accent-2)",
        accent3: "var(--accent-3)",
        success: "var(--success)",
        warning: "var(--warning)",
        error: "var(--error)",
        text: "var(--text)",
        "text-secondary": "var(--text-secondary)",
        muted: "var(--muted)",
        glass: "var(--glass)",
        "glass-border": "var(--glass-border)",
        "glass-hover": "var(--glass-hover)"
      },
      borderRadius: {
        ui: "8px",
        card: "16px",
        modal: "24px"
      },
      boxShadow: {
        "3d": "var(--shadow-3d)",
        "glow": "var(--shadow-glow)",
        "card": "var(--shadow-card)"
      },
      backgroundImage: {
        "gradient-primary": "var(--gradient-primary)",
        "gradient-surface": "var(--gradient-surface)",
        "gradient-radial": "var(--gradient-radial)",
        "gradient-mesh": "var(--gradient-mesh)"
      },
      animation: {
        "float": "float 6s ease-in-out infinite",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        "rotate-slow": "rotateSlow 20s linear infinite"
      }
    }
  },
  plugins: []
} satisfies Config;
