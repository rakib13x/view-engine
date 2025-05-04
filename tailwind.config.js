module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: "#161616",
        "surface-variant": "#222222",
        "on-surface-container": "#333333",
        "cyan-accent": "#00D0DF",
      },
      transformStyle: {
        "preserve-3d": "preserve-3d",
      },
      backfaceVisibility: {
        hidden: "hidden",
      },
      perspective: {
        800: "800px",
      },
      scale: {
        80: "0.8",
      },
    },
  },
  plugins: [],
};
