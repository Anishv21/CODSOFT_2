import type { Config } from "tailwindcss";
const config: Config = { content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"], theme: { extend: { colors: { ink: "#14213d", brand: "#ea580c", cream: "#fffaf4" }, boxShadow: { soft: "0 12px 40px rgba(20,33,61,.08)" } } }, plugins: [] };
export default config;
