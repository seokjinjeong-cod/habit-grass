import type { Habit } from "./types";
import { addDays, toKey } from "./dates";

/**
 * Deterministic-ish sample data so the very first load looks lush.
 * We generate completions for the last ~120 days with per-habit density.
 */
function makeHistory(
  today: Date,
  days: number,
  density: number,
  seed: number,
): string[] {
  const out: string[] = [];
  let s = seed;
  // simple LCG for repeatable pseudo-randomness (client-side only)
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = days; i >= 0; i--) {
    const d = addDays(today, -i);
    // weekends slightly lower for variety
    const dow = d.getDay();
    const weekendPenalty = dow === 0 || dow === 6 ? 0.12 : 0;
    // recent days a bit denser to build a satisfying current streak
    const recencyBoost = i < 10 ? 0.25 : 0;
    if (rand() < density - weekendPenalty + recencyBoost) {
      out.push(toKey(d));
    }
  }
  return out;
}

/** Build the 3 starter habits filled with rich sample history. */
export function buildSampleHabits(today: Date): Habit[] {
  const createdAt = toKey(addDays(today, -160));
  return [
    {
      id: "sample-run",
      name: "운동",
      emoji: "🏃",
      color: "green",
      createdAt,
      completed: ensureRecent(makeHistory(today, 150, 0.62, 7), today, 6),
    },
    {
      id: "sample-read",
      name: "독서",
      emoji: "📖",
      color: "blue",
      createdAt,
      completed: ensureRecent(makeHistory(today, 150, 0.55, 23), today, 4),
    },
    {
      id: "sample-meditate",
      name: "명상",
      emoji: "🧘",
      color: "purple",
      createdAt,
      completed: ensureRecent(makeHistory(today, 150, 0.7, 41), today, 9),
    },
  ];
}

/** Force the last `n` days (including today) to be complete for a nice streak. */
function ensureRecent(list: string[], today: Date, n: number): string[] {
  const set = new Set(list);
  for (let i = 0; i < n; i++) {
    set.add(toKey(addDays(today, -i)));
  }
  return Array.from(set).sort();
}
