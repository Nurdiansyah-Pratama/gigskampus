import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff5ff",
          100: "#dce9ff",
          500: "#3975ee",
          600: "#245bd6",
          700: "#1b46ad",
          900: "#142b62"
        },
        accent: "#ff922e"
      },
      boxShadow: {
        soft: "0 18px 50px rgba(25, 55, 120, .09)"
      }
    }
  },
  plugins: []
};
export default config;
