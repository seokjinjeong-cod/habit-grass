"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ColorKey, Habit } from "@/lib/types";
import { loadHabits, makeId, saveHabits } from "@/lib/storage";
import { buildSampleHabits } from "@/lib/sample";
import { toKey } from "@/lib/dates";
import HabitCard from "@/components/HabitCard";
import AddHabitDialog from "@/components/AddHabitDialog";

const WEEKS = 26; // ~6 months of grass

export default function Home() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [today, setToday] = useState<Date | null>(null);
  const [ready, setReady] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Hydrate on client only (no Date/window during SSR).
  // setState here is intentional: we must read Date/localStorage after mount
  // to avoid SSR hydration mismatch.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const now = new Date();
    setToday(now);
    const stored = loadHabits();
    if (stored && stored.length > 0) {
      setHabits(stored);
    } else {
      setHabits(buildSampleHabits(now));
    }
    setReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Persist on change (after initial hydration).
  useEffect(() => {
    if (ready) saveHabits(habits);
  }, [habits, ready]);

  const toggleToday = useCallback(
    (id: string) => {
      if (!today) return;
      const key = toKey(today);
      setHabits((prev) =>
        prev.map((h) => {
          if (h.id !== id) return h;
          const has = h.completed.includes(key);
          return {
            ...h,
            completed: has
              ? h.completed.filter((d) => d !== key)
              : [...h.completed, key].sort(),
          };
        }),
      );
    },
    [today],
  );

  const deleteHabit = useCallback((id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
  }, []);

  const addHabit = useCallback(
    (name: string, emoji: string, color: ColorKey) => {
      if (!today) return;
      setHabits((prev) => [
        ...prev,
        {
          id: makeId(),
          name,
          emoji,
          color,
          completed: [],
          createdAt: toKey(today),
        },
      ]);
      setDialogOpen(false);
    },
    [today],
  );

  const { doneCount, totalCount, pct } = useMemo(() => {
    if (!today) return { doneCount: 0, totalCount: 0, pct: 0 };
    const key = toKey(today);
    const done = habits.filter((h) => h.completed.includes(key)).length;
    const total = habits.length;
    return {
      doneCount: done,
      totalCount: total,
      pct: total === 0 ? 0 : Math.round((done / total) * 100),
    };
  }, [habits, today]);

  return (
    <div className="min-h-full bg-[#0a0c10] text-zinc-200">
      {/* subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 opacity-60"
        style={{
          background:
            "radial-gradient(60% 50% at 20% -5%, rgba(57,211,83,0.10), transparent 60%), radial-gradient(50% 40% at 95% 0%, rgba(88,166,255,0.08), transparent 60%)",
        }}
      />

      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        {/* Header */}
        <header className="mb-8 flex flex-col gap-6 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-zinc-400">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: "#39d353" }}
              />
              매일 한 칸씩, 잔디 심기
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
              잔디 습관 트래커
            </h1>
            <p className="mt-2 max-w-md text-sm text-zinc-400">
              체크할 때마다 칸이 초록으로 물들어요. 연속으로 채울수록 더
              진해지는 나만의 잔디밭을 가꿔보세요. 🌱
            </p>
          </div>

          <button
            type="button"
            onClick={() => setDialogOpen(true)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 active:scale-95"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            습관 추가
          </button>
        </header>

        {/* Today summary */}
        {ready && (
          <section
            className="mb-8 rounded-2xl border border-white/[0.06] bg-zinc-900/40 p-5 backdrop-blur-sm sm:p-6"
            aria-label="오늘의 진행 상황"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-zinc-500">
                  오늘의 완료
                </p>
                <p className="mt-1 text-2xl font-bold text-zinc-50">
                  {doneCount}
                  <span className="text-zinc-600"> / {totalCount}</span>
                  <span className="ml-2 text-sm font-medium text-emerald-400">
                    완료
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-emerald-400">{pct}%</p>
                <p className="text-xs text-zinc-500">달성률</p>
              </div>
            </div>
            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </section>
        )}

        {/* Loading skeleton (pre-hydration) */}
        {!ready && (
          <div className="grid gap-5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-56 animate-pulse rounded-2xl border border-white/[0.06] bg-zinc-900/40"
              />
            ))}
          </div>
        )}

        {/* Habit cards */}
        {ready && today && (
          <>
            {habits.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 bg-zinc-900/30 p-12 text-center">
                <p className="text-3xl">🌱</p>
                <p className="mt-3 text-sm text-zinc-400">
                  아직 습관이 없어요. 첫 습관을 추가해 잔디밭을 시작해보세요!
                </p>
                <button
                  type="button"
                  onClick={() => setDialogOpen(true)}
                  className="mt-4 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400"
                >
                  습관 추가하기
                </button>
              </div>
            ) : (
              <div className="grid gap-5">
                {habits.map((h) => (
                  <HabitCard
                    key={h.id}
                    habit={h}
                    today={today}
                    weeks={WEEKS}
                    onToggleToday={toggleToday}
                    onDelete={deleteHabit}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* Footer */}
        <footer className="mt-12 text-center text-xs text-zinc-600">
          데이터는 이 브라우저에만 저장돼요 (localStorage). 🔒
        </footer>
      </main>

      <AddHabitDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onAdd={addHabit}
      />
    </div>
  );
}
