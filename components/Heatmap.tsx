"use client";

import { useMemo, useState } from "react";
import type { ColorScale } from "@/lib/types";
import {
  buildGrid,
  monthLabel,
  prettyDate,
  toKey,
  weekdayLabel,
  type GridCell,
} from "@/lib/dates";

interface Props {
  /** completed date keys */
  completed: Set<string>;
  scale: ColorScale;
  today: Date;
  weeks: number;
  /** click handler — only "today" cell is interactive */
  onToggleToday: () => void;
}

interface Tip {
  x: number;
  y: number;
  text: string;
  done: boolean;
}

/**
 * Compute the intensity level (0..4) for a completed cell.
 * Level rises with the length of the consecutive run ending at that cell,
 * so longer streaks read darker — like GitHub momentum.
 */
function intensityFor(key: string, completed: Set<string>): number {
  if (!completed.has(key)) return 0;
  // count back-run length
  let run = 0;
  const [y, m, d] = key.split("-").map(Number);
  const cursor = new Date(y, m - 1, d);
  while (completed.has(toKey(cursor))) {
    run++;
    cursor.setDate(cursor.getDate() - 1);
  }
  if (run >= 6) return 4;
  if (run >= 4) return 3;
  if (run >= 2) return 2;
  return 1;
}

export default function Heatmap({
  completed,
  scale,
  today,
  weeks,
  onToggleToday,
}: Props) {
  const [tip, setTip] = useState<Tip | null>(null);
  const todayK = toKey(today);

  const columns = useMemo(() => buildGrid(today, weeks), [today, weeks]);

  // Month labels above columns: show label when month changes from prev column.
  const monthMarks = useMemo(() => {
    const marks: { col: number; label: string }[] = [];
    let lastMonth = -1;
    columns.forEach((col, idx) => {
      // use first non-future cell of the column
      const cell = col.find((c) => !c.isFuture) ?? col[0];
      const month = cell.date.getMonth();
      if (month !== lastMonth) {
        marks.push({ col: idx, label: monthLabel(month) });
        lastMonth = month;
      }
    });
    return marks;
  }, [columns]);

  const handleEnter = (e: React.MouseEvent, cell: GridCell) => {
    const rect = (
      e.currentTarget as HTMLElement
    ).getBoundingClientRect();
    const containerRect = (
      e.currentTarget.closest("[data-grid-root]") as HTMLElement
    )?.getBoundingClientRect();
    if (!containerRect) return;
    const done = completed.has(cell.key);
    setTip({
      x: rect.left - containerRect.left + rect.width / 2,
      y: rect.top - containerRect.top,
      text: `${prettyDate(cell.key)} · ${done ? "완료 ✅" : "미완료"}`,
      done,
    });
  };

  const cellSize = 13;
  const gap = 3;

  return (
    <div className="relative" data-grid-root>
      {/* Tooltip */}
      {tip && (
        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md border border-white/10 bg-zinc-900/95 px-2.5 py-1.5 text-xs font-medium text-zinc-100 shadow-lg shadow-black/40 backdrop-blur"
          style={{ left: tip.x, top: tip.y - 6 }}
        >
          {tip.text}
        </div>
      )}

      <div className="overflow-x-auto pb-1">
        <div className="inline-block min-w-full">
          {/* Month labels */}
          <div
            className="relative mb-1 ml-7 h-4 text-[10px] text-zinc-500"
            style={{ width: columns.length * (cellSize + gap) }}
          >
            {monthMarks.map((m) => (
              <span
                key={`${m.col}-${m.label}`}
                className="absolute top-0"
                style={{ left: m.col * (cellSize + gap) }}
              >
                {m.label}
              </span>
            ))}
          </div>

          <div className="flex gap-[3px]">
            {/* Weekday labels (Mon/Wed/Fri) */}
            <div
              className="mr-1 flex flex-col text-[10px] leading-none text-zinc-500"
              style={{ gap, paddingTop: 0 }}
            >
              {[0, 1, 2, 3, 4, 5, 6].map((dow) => (
                <div
                  key={dow}
                  className="flex items-center"
                  style={{ height: cellSize }}
                >
                  {dow % 2 === 1 ? weekdayLabel(dow) : ""}
                </div>
              ))}
            </div>

            {/* Columns */}
            {columns.map((col, ci) => (
              <div
                key={ci}
                className="flex flex-col"
                style={{ gap }}
              >
                {col.map((cell) => {
                  if (cell.isFuture) {
                    return (
                      <div
                        key={cell.key}
                        style={{ width: cellSize, height: cellSize }}
                      />
                    );
                  }
                  const level = intensityFor(cell.key, completed);
                  const isToday = cell.key === todayK;
                  return (
                    <button
                      key={cell.key}
                      type="button"
                      aria-label={`${prettyDate(cell.key)} ${
                        completed.has(cell.key) ? "완료" : "미완료"
                      }${isToday ? " (오늘, 클릭하여 토글)" : ""}`}
                      disabled={!isToday}
                      onClick={isToday ? onToggleToday : undefined}
                      onMouseEnter={(e) => handleEnter(e, cell)}
                      onMouseLeave={() => setTip(null)}
                      className={`rounded-[3px] transition-transform duration-100 ${
                        isToday
                          ? "cursor-pointer ring-2 ring-white/70 hover:scale-110"
                          : "hover:scale-110"
                      }`}
                      style={{
                        width: cellSize,
                        height: cellSize,
                        backgroundColor: scale.levels[level],
                        outline: "1px solid rgba(255,255,255,0.03)",
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] text-zinc-500">
        <span>적음</span>
        {scale.levels.map((c, i) => (
          <span
            key={i}
            className="rounded-[3px]"
            style={{
              width: 11,
              height: 11,
              backgroundColor: c,
              outline: "1px solid rgba(255,255,255,0.04)",
            }}
          />
        ))}
        <span>많음</span>
      </div>
    </div>
  );
}
