"use client";

import { useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, Lightbulb, Shuffle, XCircle } from "lucide-react";
import { areAnswersMathematicallyEqual, parseFractionString } from "@/lib/math/fractionEngine";
import { PRACTICE_PROBLEMS } from "@/lib/practice-problems";

export function PracticePanel({ onScore }: { onScore: (points: number) => void }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [studentAnswer, setStudentAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [solved, setSolved] = useState<Set<string>>(new Set());

  const problem = PRACTICE_PROBLEMS[currentIdx];
  const alreadySolved = solved.has(problem.id);

  function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    if (!parseFractionString(studentAnswer)) {
      setFeedback({ ok: false, text: "Хариугаа зөв форматаар бичнэ үү (жишээ: 5/6 эсвэл 1 1/2)." });
      return;
    }
    if (areAnswersMathematicallyEqual(studentAnswer, problem.expectedAnswer)) {
      if (!alreadySolved) {
        onScore(problem.points);
        setSolved((prev) => new Set(prev).add(problem.id));
      }
      setFeedback({
        ok: true,
        text: alreadySolved
          ? `Зөв байна! Хариу: ${problem.expectedAnswer}`
          : `Зөв байна! (+${problem.points} оноо) Хариу: ${problem.expectedAnswer}`,
      });
    } else {
      setShowHint(true);
      setFeedback({ ok: false, text: "Дахин бодоод үзээрэй. Доорх санамжийг ашиглаарай." });
    }
  }

  function goTo(index: number) {
    const total = PRACTICE_PROBLEMS.length;
    setFeedback(null);
    setShowHint(false);
    setStudentAnswer("");
    setCurrentIdx(((index % total) + total) % total);
  }

  function handleNext() {
    goTo(currentIdx + 1);
  }

  return (
    <div className="flex flex-col gap-5 rounded-lg border border-border bg-card p-6 text-card-foreground">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium text-muted-foreground">
        <span>
          Бүлэг {problem.moduleCode} • {problem.levelMn} • {currentIdx + 1}/{PRACTICE_PROBLEMS.length} •{" "}
          {problem.points} оноо
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => goTo(currentIdx - 1)}
            aria-label="Өмнөх бодлого"
            className="rounded-md p-1.5 hover:bg-muted"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => goTo(Math.floor(Math.random() * PRACTICE_PROBLEMS.length))}
            className="flex items-center gap-1.5 rounded-md px-2 py-1.5 hover:bg-muted"
          >
            <Shuffle className="size-4" aria-hidden="true" />
            <span>Санамсаргүй</span>
          </button>
          <button
            type="button"
            onClick={() => goTo(currentIdx + 1)}
            aria-label="Дараагийн бодлого"
            className="rounded-md p-1.5 hover:bg-muted"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <h2 className="text-pretty text-lg font-bold">{problem.promptMn}</h2>

      <form onSubmit={handleCheck} className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="student-answer" className="sr-only">
          Таны хариу
        </label>
        <input
          id="student-answer"
          type="text"
          inputMode="text"
          autoComplete="off"
          value={studentAnswer}
          onChange={(e) => setStudentAnswer(e.target.value)}
          placeholder="Хариугаа бичнэ үү (жишээ: 5/6)"
          className="flex-1 rounded-lg border border-border bg-card px-4 py-2.5 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <button
          type="submit"
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Шалгах
        </button>
        <button
          type="button"
          aria-expanded={showHint}
          onClick={() => setShowHint((prev) => !prev)}
          className="flex items-center justify-center gap-2 rounded-lg border border-accent bg-accent-soft px-4 py-2.5 text-sm font-medium text-accent-foreground"
        >
          <Lightbulb className="size-4" aria-hidden="true" />
          <span>Санамж</span>
        </button>
      </form>

      {showHint && (
        <div className="rounded-lg border border-accent bg-accent-soft p-4 text-sm leading-relaxed text-accent-foreground">
          <strong>Санамж:</strong> {problem.hintMn}
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4 text-sm ${
            feedback.ok
              ? "border-success bg-success-soft text-success"
              : "border-destructive bg-destructive-soft text-destructive"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.ok ? (
              <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
            ) : (
              <XCircle className="size-5 shrink-0" aria-hidden="true" />
            )}
            <span className="font-medium">{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="shrink-0 rounded-lg bg-foreground px-4 py-1.5 text-sm font-semibold text-background"
          >
            Дараагийн бодлого
          </button>
        </div>
      )}
    </div>
  );
}
