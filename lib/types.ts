export interface Habit {
  id: string;
  name: string;
  emoji: string;
  /** Tailwind-friendly base color key from PALETTE */
  color: ColorKey;
  /** ISO date strings "YYYY-MM-DD" that are marked complete */
  completed: string[];
  createdAt: string;
}

export type ColorKey =
  | "green"
  | "blue"
  | "purple"
  | "orange"
  | "pink"
  | "red"
  | "teal"
  | "amber";

export interface ColorScale {
  key: ColorKey;
  label: string;
  /** accent used for emoji ring / highlights */
  accent: string;
  /** 5 levels: index 0 = empty, 1..4 = increasing intensity */
  levels: [string, string, string, string, string];
}
