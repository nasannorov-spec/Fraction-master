"use client";

import { useState } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { areAnswersMathematicallyEqual, parseFractionString } from "@/lib/math/fractionEngine";
import { LEVEL_POINTS, PRACTICE_PROBLEMS, type LevelMn, type PracticeProblem } from "@/lib/practice-problems";

const TEST_BLUEPRINT: { level: LevelMn; count: number }[] = [
  { level: "Мэдлэг", count: 4 },
  { level: "Хэрэглээ", count: 4 },
  { level: "Задлан шинжлэх", count: 2 },
];

const TOTAL_POINTS = TEST_BLUEPRINT.reduce((sum, part) => sum + part.count * LEVEL_POINTS[part.level], 0);

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildTest(): PracticeProblem[] {
  return TEST_BLUEPRINT.flatMap(({ level, count }) =>
    shuffle(PRACTICE_PROBLEMS.filter((p) => p.levelMn === level)).slice(0, count),
  );
}

export function AssessmentPanel({ onScore }: { onScore: (points: number) => void }) {
  const [questions, setQuestions] = useState<PracticeProblem[] | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  function startTest() {
    setQuestions(buildTest());
    setAnswers({});
    setSubmitted(false);
  }

  if (!questions) {
    return (
      <div className="flex flex-col gap-5 rounded-lg border border-border bg-card p-6 text-card-foreground">
        <div>
          <h2 className="text-lg font-bold">{TOTAL_POINTS} онооны сорил</h2>
          <p className="mt-1 text-pretty text-sm leading-relaxed text-muted-foreground">
            {PRACTICE_PROBLEMS.length} бодлогын сангаас санамсаргүй 10 бодлого сонгогдоно. Хариугаа бүгдийг бичээд
            нэг дор шалгуулна.
          </p>
        </div>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {TEST_BLUEPRINT.map(({ level, count }) => (
            <li key={level} className="flex flex-col gap-1 rounded-lg bg-muted px-4 py-3 text-sm">
              <span className="font-semibold">{level}</span>
              <span className="font-mono text-muted-foreground">
                {count} × {LEVEL_POINTS[level]} = {count * LEVEL_POINTS[level]} оноо
              </span>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={startTest}
          className="self-start rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Сорил эхлүүлэх
        </button>
      </div>
    );
  }

  const results = questions.map((q) => {
    const answer = answers[q.id] ?? "";
    return { q, answer, correct: areAnswersMathematicallyEqual(answer, q.expectedAnswer) };
  });
  const earned = results.reduce((sum, r) => sum + (r.correct ? r.q.points : 0), 0);
  const answeredCount = results.filter((r) => r.answer.trim() !== "").length;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitted) return;
    setSubmitted(true);
    onScore(earned);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {submitted && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-5 text-card-foreground"
        >
          <div>
            <p className="text-sm text-muted-foreground">Таны дүн</p>
            <p className="font-mono text-2xl font-bold">
              {earned} / {TOTAL_POINTS} оноо
            </p>
          </div>
          <button
            type="button"
            onClick={startTest}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Шинэ сорил
          </button>
        </div>
      )}

      <ol className="flex flex-col gap-3">
        {results.map(({ q, answer, correct }, index) => {
          const invalid = answer.trim() !== "" && !parseFractionString(answer);
          return (
            <li
              key={q.id}
              className={`flex flex-col gap-3 rounded-lg border bg-card p-5 text-card-foreground ${
                submitted ? (correct ? "border-success" : "border-destructive") : "border-border"
              }`}
            >
              <div className="flex items-center justify-between text-sm font-medium text-muted-foreground">
                <span>
                  {index + 1}. {q.levelMn}
                </span>
                <span>{q.points} оноо</span>
              </div>
              <p className="text-pretty font-semibold leading-relaxed">{q.promptMn}</p>
              <label htmlFor={`test-${q.id}`} className="sr-only">
                {index + 1}-р бодлогын хариу
              </label>
              <input
                id={`test-${q.id}`}
                type="text"
                autoComplete="off"
                disabled={submitted}
                value={answer}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                placeholder="Хариу (жишээ: 5/6 эсвэл 1 1/2)"
                aria-invalid={invalid}
                className="rounded-lg border border-border bg-card px-4 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:bg-muted"
              />
              {invalid && !submitted && (
                <p className="text-sm text-destructive">Бутархай хэлбэрээр бичнэ үү (жишээ: 3/4).</p>
              )}
              {submitted && (
                <p className={`flex items-center gap-2 text-sm ${correct ? "text-success" : "text-destructive"}`}>
                  {correct ? (
                    <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="size-4 shrink-0" aria-hidden="true" />
                  )}
                  {correct ? "Зөв" : `Буруу. Зөв хариу: ${q.expectedAnswer}`}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      {!submitted && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted px-4 py-3 text-sm">
          <span>
            Хариулсан: <strong className="font-mono">{answeredCount} / {questions.length}</strong>
          </span>
          <button
            type="submit"
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Сорил дуусгах
          </button>
        </div>
      )}
    </form>
  );
}
