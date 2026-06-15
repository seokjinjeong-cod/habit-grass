import type { ColorKey, ColorScale } from "./types";

/**
 * Each habit color provides a 5-step scale.
 * Index 0 = "not completed" cell, 1..4 = increasing streak intensity.
 * Colors are explicit hex so they survive Tailwind v4 JIT (no dynamic class names).
 */
export const PALETTE: Record<ColorKey, ColorScale> = {
  green: {
    key: "green",
    label: "잔디 초록",
    accent: "#39d353",
    levels: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"],
  },
  blue: {
    key: "blue",
    label: "하늘 파랑",
    accent: "#58a6ff",
    levels: ["#161b22", "#0c2d6b", "#1f6feb", "#388bfd", "#79c0ff"],
  },
  purple: {
    key: "purple",
    label: "보라",
    accent: "#bc8cff",
    levels: ["#161b22", "#3c1e70", "#6e40c9", "#8957e5", "#bc8cff"],
  },
  orange: {
    key: "orange",
    label: "주황",
    accent: "#ffa657",
    levels: ["#161b22", "#5a2c0d", "#bd561d", "#ec7615", "#ffa657"],
  },
  pink: {
    key: "pink",
    label: "핑크",
    accent: "#ff7eb6",
    levels: ["#161b22", "#5e103e", "#9e2862", "#e0518f", "#ff9bce"],
  },
  red: {
    key: "red",
    label: "레드",
    accent: "#ff7b72",
    levels: ["#161b22", "#67060c", "#b62324", "#e5534b", "#ff7b72"],
  },
  teal: {
    key: "teal",
    label: "청록",
    accent: "#56d4dd",
    levels: ["#161b22", "#0a3f43", "#107d8a", "#1ab3c0", "#56d4dd"],
  },
  amber: {
    key: "amber",
    label: "앰버",
    accent: "#f2cc60",
    levels: ["#161b22", "#574100", "#9e7700", "#d4a72c", "#f2cc60"],
  },
};

export const COLOR_KEYS = Object.keys(PALETTE) as ColorKey[];

export const EMOJI_CHOICES = [
  "🏃",
  "📖",
  "🧘",
  "💧",
  "💪",
  "🥗",
  "😴",
  "✍️",
  "🎸",
  "🧹",
  "🌱",
  "🎯",
  "☀️",
  "🧠",
  "💻",
  "🚭",
];
