import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#FFFCF7",
        sand: "#F3EEE6",
        line: "#EFE7DC",
        coral: { DEFAULT: "#E8604C", dark: "#B8402E" },
        peach: { DEFAULT: "#FFE3D8", deep: "#F7C9B8" },
        butter: "#FFF0C2",
        mint: "#DDF1E7",
        ink: { DEFAULT: "#211922", soft: "#5E524D", muted: "#6B5F5A" },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', "system-ui", "sans-serif"],
        hand: ["Caveat", "cursive"],
      },
      borderRadius: { "4xl": "28px" },
      boxShadow: {
        pin: "0 1px 0 #EFE7DC, 0 10px 24px rgba(33,25,34,0.06)",
        lift: "0 18px 40px rgba(33,25,34,0.12)",
      },
      keyframes: {
        floaty: { "0%,100%": { transform: "translateY(0) rotate(0deg)" }, "50%": { transform: "translateY(-12px) rotate(6deg)" } },
        rise: { from: { opacity: "0", transform: "translateY(16px)" }, to: { opacity: "1", transform: "none" } },
        shimmer: { "0%": { backgroundPosition: "-400px 0" }, "100%": { backgroundPosition: "400px 0" } },
      },
      animation: {
        floaty: "floaty 6s ease-in-out infinite",
        rise: "rise .6s cubic-bezier(.2,.7,.2,1) both",
        shimmer: "shimmer 1.4s linear infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
