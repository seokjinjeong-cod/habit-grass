/**
 * Date helpers. All functions operate on local-time "YYYY-MM-DD" keys
 * to avoid timezone drift. Never call these during SSR — gate behind useEffect.
 */

export function toKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function fromKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(d: Date, n: number): Date {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
}

export function todayKey(): string {
  return toKey(new Date());
}

/** 0 = Sunday ... 6 = Saturday */
export function dayOfWeek(d: Date): number {
  return d.getDay();
}

const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];
export function weekdayLabel(i: number): string {
  return WEEKDAY_LABELS[i] ?? "";
}

const MONTH_LABELS = [
  "1월",
  "2월",
  "3월",
  "4월",
  "5월",
  "6월",
  "7월",
  "8월",
  "9월",
  "10월",
  "11월",
  "12월",
];
export function monthLabel(i: number): string {
  return MONTH_LABELS[i] ?? "";
}

/**
 * Build a grid of `weeks` columns ending on `endDate` (inclusive),
 * each column = a Sunday→Saturday week. Returns columns of 7 cells.
 * Cells after `endDate` (future) are null.
 */
export interface GridCell {
  key: string;
  date: Date;
  /** future cell that should not be rendered */
  isFuture: boolean;
}

export function buildGrid(endDate: Date, weeks: number): GridCell[][] {
  // Find the Saturday of the end date's week to align columns.
  const endDow = endDate.getDay(); // 0..6
  // Last column's Saturday
  const lastSaturday = addDays(endDate, 6 - endDow);
  const columns: GridCell[][] = [];

  // Start from the earliest Sunday: lastSaturday - (weeks*7 - 1) days back to its Sunday.
  const firstSunday = addDays(lastSaturday, -(weeks * 7 - 1));

  let cursor = new Date(firstSunday);
  for (let w = 0; w < weeks; w++) {
    const col: GridCell[] = [];
    for (let dow = 0; dow < 7; dow++) {
      const date = new Date(cursor);
      col.push({
        key: toKey(date),
        date,
        isFuture: date.getTime() > endDate.getTime(),
      });
      cursor = addDays(cursor, 1);
    }
    columns.push(col);
  }
  return columns;
}

/** Human friendly date e.g. "2026년 6월 15일 (일)" */
export function prettyDate(key: string): string {
  const d = fromKey(key);
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${weekdayLabel(
    d.getDay(),
  )})`;
}

/**
 * Current streak: number of consecutive completed days ending at `today`
 * (today counts if completed; if not, streak counts up to yesterday).
 */
export function currentStreak(completedSet: Set<string>, today: Date): number {
  let streak = 0;
  let cursor = new Date(today);
  // If today not done, start counting from yesterday.
  if (!completedSet.has(toKey(cursor))) {
    cursor = addDays(cursor, -1);
  }
  while (completedSet.has(toKey(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

/** Longest run of consecutive completed days anywhere in history. */
export function longestStreak(completed: string[]): number {
  if (completed.length === 0) return 0;
  const sorted = [...completed].sort();
  let best = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = fromKey(sorted[i - 1]);
    const cur = fromKey(sorted[i]);
    const diff = Math.round(
      (cur.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24),
    );
    if (diff === 1) {
      run++;
      best = Math.max(best, run);
    } else if (diff === 0) {
      // duplicate, ignore
    } else {
      run = 1;
    }
  }
  return best;
}
