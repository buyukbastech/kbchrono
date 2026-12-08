import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        onyx: "var(--onyx)",
        ivory: "var(--ivory)",
        smoke: "var(--smoke)",
        ash: "var(--ash)",
        champagne: "var(--champagne)",
        bronze: "var(--bronze)",
        scene: {
          bg: "var(--scene-bg)",
          fg: "var(--scene-fg)",
          muted: "var(--scene-fg-muted)",
          accent: "var(--scene-accent)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      maxWidth: {
        stage: "1440px",
      },
      borderRadius: {
        none: "0px",
        pill: "9999px",
      },
      transitionTimingFunction: {
        "kb-out": "cubic-bezier(0.16, 1, 0.3, 1)",
        "kb-inout": "cubic-bezier(0.76, 0, 0.24, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
