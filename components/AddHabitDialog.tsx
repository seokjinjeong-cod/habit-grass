"use client";

import { useEffect, useState } from "react";
import type { ColorKey } from "@/lib/types";
import { COLOR_KEYS, EMOJI_CHOICES, PALETTE } from "@/lib/colors";

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (name: string, emoji: string, color: ColorKey) => void;
}

export default function AddHabitDialog({ open, onClose, onAdd }: Props) {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState(EMOJI_CHOICES[0]);
  const [color, setColor] = useState<ColorKey>("green");

  // Reset form fields when the dialog opens. Intentional setState-in-effect:
  // we sync local form state to the external "open" prop.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (open) {
      setName("");
      setEmoji(EMOJI_CHOICES[0]);
      setColor("green");
    }
  }, [open]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd(trimmed.slice(0, 40), emoji, color);
  };

  const accent = PALETTE[color].accent;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="새 습관 추가"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-zinc-900 p-6 shadow-2xl shadow-black/50">
        <h2 className="mb-1 text-lg font-semibold text-zinc-100">
          새 습관 추가 🌱
        </h2>
        <p className="mb-5 text-sm text-zinc-500">
          매일 한 칸씩, 잔디를 채워봐요.
        </p>

        {/* Name */}
        <label className="mb-1.5 block text-xs font-medium text-zinc-400">
          습관 이름
        </label>
        <input
          autoFocus
          value={name}
          maxLength={40}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
          }}
          placeholder="예: 물 2L 마시기"
          className="mb-5 w-full rounded-lg border border-white/10 bg-zinc-800/60 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition-colors focus:border-white/30"
        />

        {/* Emoji */}
        <label className="mb-1.5 block text-xs font-medium text-zinc-400">
          이모지
        </label>
        <div className="mb-5 grid grid-cols-8 gap-1.5">
          {EMOJI_CHOICES.map((em) => (
            <button
              key={em}
              type="button"
              aria-label={`이모지 ${em} 선택`}
              aria-pressed={emoji === em}
              onClick={() => setEmoji(em)}
              className={`flex h-9 items-center justify-center rounded-lg text-lg transition-all ${
                emoji === em
                  ? "bg-white/15 ring-2 ring-white/40"
                  : "bg-white/[0.04] hover:bg-white/10"
              }`}
            >
              {em}
            </button>
          ))}
        </div>

        {/* Color */}
        <label className="mb-1.5 block text-xs font-medium text-zinc-400">
          색상
        </label>
        <div className="mb-6 flex flex-wrap gap-2">
          {COLOR_KEYS.map((key) => {
            const c = PALETTE[key];
            const active = color === key;
            return (
              <button
                key={key}
                type="button"
                aria-label={`색상 ${c.label} 선택`}
                aria-pressed={active}
                onClick={() => setColor(key)}
                className={`h-8 w-8 rounded-full transition-transform ${
                  active ? "scale-110 ring-2 ring-white/70" : "hover:scale-105"
                }`}
                style={{ backgroundColor: c.accent }}
              />
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-400 transition-colors hover:bg-white/5 hover:text-zinc-200"
          >
            취소
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={!name.trim()}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-zinc-950 transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            style={{ backgroundColor: accent }}
          >
            추가하기
          </button>
        </div>
      </div>
    </div>
  );
}
