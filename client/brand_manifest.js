// Plain data only. Change src/index.css and src/boardThemes.css together with this file:
// they repeat the colours and fonts

export const BRAND = {
  name: "Rookery",
  tagline: "Pull up a chair.",
  description: "Two-player chess, on one device or online with a friend.",

  colors: {
    light: {
      background: "#eef1ea",
      card: "#fbfcf8",
      foreground: "#17211b",
      mutedForeground: "#536058",
      primary: "#1f5a41",
      primaryForeground: "#ffffff",
      border: "#cfd6cc",
      destructive: "#b3261e",
    },
    dark: {
      background: "#121a16",
      card: "#1a2520",
      foreground: "#edf0e6",
      mutedForeground: "#a3b0a7",
      primary: "#d9b566",
      primaryForeground: "#17211b",
      border: "#2c3a33",
      destructive: "#f0716a",
    },
  },

  // The first theme is the default. `id` is the value of data-board on <html>
  boardThemes: [
    { id: "baize", name: "Baize", light: "#e9ead6", dark: "#5f8a6b" },
    { id: "walnut", name: "Walnut", light: "#ecd9b9", dark: "#a8754c" },
    { id: "slate", name: "Slate", light: "#dde2e6", dark: "#74879a" },
  ],

  // The first theme is the default. `id` is the value of data-pieces on <html>
  pieceThemes: [
    {
      id: "boxwood",
      name: "Boxwood",
      white: { fill: "#fbf3dd", outline: "#3a2c1c" },
      black: { fill: "#33261d", outline: "#f0e2c4" },
    },
    {
      id: "club",
      name: "Club",
      white: { fill: "#ffffff", outline: "#1c1c1c" },
      black: { fill: "#1c1c1c", outline: "#f2f2f2" },
    },
    {
      id: "porcelain",
      name: "Porcelain",
      white: { fill: "#ffffff", outline: "#1f3a6b" },
      black: { fill: "#1f3a6b", outline: "#eaf0fb" },
    },
  ],

  fonts: {
    heading: "Bricolage Grotesque Variable",
    body: "Figtree Variable",
  },
};
