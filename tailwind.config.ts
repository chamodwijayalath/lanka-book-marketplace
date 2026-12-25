import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "#25352f", leaf: "#47765c", cream: "#f7f5ef", clay: "#d98e68" }, boxShadow: { soft: "0 12px 35px rgba(37,53,47,.08)" } } },
  plugins: []
};
export default config;