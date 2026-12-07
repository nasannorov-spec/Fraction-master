"use client";

import { useState } from "react";

const LEVELS = [
  { key: "knowledge", label: "Мэдлэг", initial: 10 },
  { key: "application", label: "Хэрэглээ", initial: 12 },
  { key: "analysis", label: "Задлан шинжлэх", initial: 8 },
] as const;

type LevelKey = (typeof LEVELS)[number]["key"];

export function AssessmentPanel() {
  const [points, setPoints] = useState<Record<LevelKey, number>>({ knowledge: 10, application: 12, analysis: 8 });
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const total = points.knowledge + points.application + points.analysis;
  const isValid = total === 30;

  function update(key: LevelKey, raw: string) {
    const value = Math.min(30, Math.max(0, Math.floor(Number(raw) || 0)));
    setPoints((prev) => ({ ...prev, [key]: value }));
    setSavedMsg(null);
  }

  return (
    <div className="flex flex-col gap-5 rounded-lg border border-border bg-card p-6 text-card-foreground">
      <div>
        <h2 className="text-lg font-bold">30 онооны нэгжийн үнэлгээ үүсгэх</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Мэдлэг, Хэрэглээ, Задлан шинжлэх түвшний онооны нийлбэр яг 30 байх ёстой.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {LEVELS.map((level) => (
          <div key={level.key} className="flex flex-col gap-1">
            <label htmlFor={`pts-${level.key}`} className="text-sm font-semibold text-muted-foreground">
              {level.label} (оноо)
            </label>
            <input
              id={`pts-${level.key}`}
              type="number"
              min={0}
              max={30}
              value={points[level.key]}
              onChange={(e) => update(level.key, e.target.value)}
              className="w-full rounded-lg border border-border bg-card px-3.5 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-lg bg-muted px-4 py-3 text-sm">
        <span>Нийт оноо:</span>
        <strong className={`font-mono ${isValid ? "text-success" : "text-destructive"}`} aria-live="polite">
          {total} / 30 оноо
        </strong>
      </div>

      <button
        type="button"
        disabled={!isValid}
        onClick={() =>
          setSavedMsg(
            `30 онооны нэгжийн сорил бэлэн боллоо: Мэдлэг ${points.knowledge}, Хэрэглээ ${points.application}, Задлан шинжлэх ${points.analysis}.`,
          )
        }
        className="self-start rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        30 онооны сорил үүсгэх
      </button>

      {savedMsg && (
        <div role="status" className="rounded-lg border border-success bg-success-soft p-4 text-sm text-success">
          {savedMsg}
        </div>
      )}
    </div>
  );
}
