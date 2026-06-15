"use client";

import { useMemo } from "react";
import type { Habit } from "@/lib/types";
import { PALETTE } from "@/lib/colors";
import { currentStreak, longestStreak, toKey } from "@/lib/dates";
import Heatmap from "./Heatmap";

interface Props {
  habit: Habit;
  today: Date;
  weeks: number;
  onToggleToday: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function HabitCard({
  habit,
  today,
  weeks,
  onToggleToday,
  onDelete,
}: Props) {
  const scale = PALETTE[habit.color] ?? PALETTE.green;
  const completedSet = useMemo(
    () => new Set(habit.completed),
    [habit.completed],
  );

  const doneToday = completedSet.has(toKey(today));
  const streak = currentStreak(completedSet, today);
  const longest = longestStreak(habit.completed);
  const total = habit.completed.length;

  return (
    <article className="group rounded-2xl border border-white/[0.06] bg-zinc-900/40 p-5 shadow-xl shadow-black/20 backdrop-blur-sm transition-colors hover:border-white/[0.12] sm:p-6">
      {/* Header */}
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl ring-1"
            style={{
              backgroundColor: `${scale.accent}1a`,
              color: scale.accent,
              boxShadow: `inset 0 0 0 1px ${scale.accent}33`,
            }}
          >
            {habit.emoji}
          </span>
          <div>
            <h3 className="text-base font-semibold text-zinc-100">
              {habit.name}
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500">
              총 {total}일 완료 · 최장 {longest}일 연속
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleToday(habit.id)}
            aria-pressed={doneToday}
            aria-label={
              doneToday ? "오늘 완료 취소" : "오늘 완료로 표시"
            }
            className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-all active:scale-95"
            style={
              doneToday
                ? {
                    backgroundColor: scale.accent,
                    color: "#0a0a0a",
                    boxShadow: `0 4px 14px ${scale.accent}55`,
                  }
                : {
                    backgroundColor: "rgba(255,255,255,0.06)",
                    color: "#d4d4d8",
                  }
            }
          >
            {doneToday ? "오늘 완료 ✓" : "오늘 체크"}
          </button>
          <button
            type="button"
            onClick={() => onDelete(habit.id)}
            aria-label={`${habit.name} 습관 삭제`}
            className="rounded-lg p-1.5 text-zinc-600 opacity-0 transition-all hover:bg-red-500/10 hover:text-red-400 focus:opacity-100 group-hover:opacity-100"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
              <path d="M10 11v6M14 11v6" />
            </svg>
          </button>
        </div>
      </div>

      {/* Streak chips */}
      <div className="mb-5 flex flex-wrap gap-2">
        <div className="flex items-center gap-1.5 rounded-full bg-white/[0.04] px-3 py-1 text-xs">
          <span aria-hidden="true">🔥</span>
          <span className="font-semibold text-zinc-100">{streak}일</span>
          <span className="text-zinc-500">현재 연속</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-white/[0.04] px-3 py-1 text-xs">
          <span aria-hidden="true">🏆</span>
          <span className="font-semibold text-zinc-100">{longest}일</span>
          <span className="text-zinc-500">최장 기록</span>
        </div>
      </div>

      {/* Heatmap */}
      <Heatmap
        completed={completedSet}
        scale={scale}
        today={today}
        weeks={weeks}
        onToggleToday={() => onToggleToday(habit.id)}
      />
    </article>
  );
}
