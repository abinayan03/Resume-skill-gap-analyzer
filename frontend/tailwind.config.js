/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // SaaS Neutral Theme (Zinc & Slate)
        canvasBg: "#09090b",       // Zinc-950
        panelBg: "#18181b",        // Zinc-900
        panelBgHover: "#27272a",   // Zinc-800
        panelBorder: "#27272a",    // Zinc-800
        "zinc-850": "#1f1f23",
        
        // Brand & Accents
        primaryBlue: "#2563eb",    // Blue-600
        primaryBlueHover: "#1d4ed8", // Blue-700
        successGreen: "#10b981",   // Emerald-500
        dangerRed: "#f43f5e",      // Rose-500
        warningOrange: "#f59e0b",  // Amber-500
        
        // Text Palette
        textPrimary: "#f4f4f5",    // Zinc-100
        textMuted: "#a1a1aa",      // Zinc-400
        textDimmed: "#71717a",     // Zinc-500
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        heading: ["Outfit", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
}
