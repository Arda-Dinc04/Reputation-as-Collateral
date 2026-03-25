import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        panel: "#f5f1e8",
        ink: "#181513",
        smoke: "#61564b",
        ember: "#e35b2f",
        gold: "#c4a34c",
        moss: "#4a6554",
        sand: "#efe7d8"
      },
      fontFamily: {
        display: ["'Bricolage Grotesque'", "sans-serif"],
        body: ["'Manrope'", "sans-serif"]
      },
      boxShadow: {
        card: "0 24px 60px rgba(24, 21, 19, 0.12)"
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(24, 21, 19, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(24, 21, 19, 0.08) 1px, transparent 1px)"
      }
    }
  },
  plugins: []
};

export default config;
