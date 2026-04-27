import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        cream: "#f6efe9",
        "dusty-rose": "#e8d8d3",
        "taupe-dark": "#847368",
        "taupe-light": "#a39186",
        "taupe-text": "#5E554C"
      },
    },
  },
  plugins: [],
} satisfies Config;
