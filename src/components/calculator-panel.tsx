"use client";

import { useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import {
  type FractionOperation,
  formatMixedNumber,
  parseFractionString,
  runOperation,
} from "@/lib/math/fractionEngine";

const OPERATIONS: { value: FractionOperation; label: string }[] = [
  { value: "add", label: "Нэмэх (+)" },
  { value: "subtract", label: "Хасах (−)" },
  { value: "multiply", label: "Үржих (×)" },
  { value: "divide", label: "Хуваах (÷)" },
  { value: "reciprocal", label: "Урвуу тоо" },
];

const inputClass =
  "w-full rounded-lg border border-border bg-card px-3.5 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary";

export function CalculatorPanel() {
  const [fracA, setFracA] = useState("2/3");
  const [fracB, setFracB] = useState("1/6");
  const [operation, setOperation] = useState<FractionOperation>("add");

  const output = useMemo(() => {
    const a = parseFractionString(fracA);
    if (!a) return { error: "Эхний бутархайг зөв оруулна уу (жишээ: 2/3 эсвэл 1 1/2)." };
    let b = null;
    if (operation !== "reciprocal") {
      b = parseFractionString(fracB);
      if (!b) return { error: "Хоёр дахь бутархайг зөв оруулна уу (жишээ: 1/6)." };
    }
    try {
      const res = runOperation(operation, a, b);
      return { resultText: res.simplifiedString, mixedText: formatMixedNumber(res.mixed), steps: res.stepsMn };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Тооцоололд алдаа гарлаа." };
    }
  }, [fracA, fracB, operation]);

  return (
    <div className="flex flex-col gap-5 rounded-lg border border-border bg-card p-6 text-card-foreground">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <Sparkles className="size-5 text-primary" aria-hidden="true" />
        <span>Алхамчилсан бутархайн тооны машин</span>
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="frac-a" className="text-sm font-semibold text-muted-foreground">
            1-р бутархай
          </label>
          <input id="frac-a" type="text" autoComplete="off" value={fracA} onChange={(e) => setFracA(e.target.value)} className={inputClass} />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="operation" className="text-sm font-semibold text-muted-foreground">
            Үйлдэл
          </label>
          <select
            id="operation"
            value={operation}
            onChange={(e) => setOperation(e.target.value as FractionOperation)}
            className="w-full rounded-lg border border-border bg-card px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {OPERATIONS.map((op) => (
              <option key={op.value} value={op.value}>
                {op.label}
              </option>
            ))}
          </select>
        </div>

        {operation !== "reciprocal" && (
          <div className="flex flex-col gap-1">
            <label htmlFor="frac-b" className="text-sm font-semibold text-muted-foreground">
              2-р бутархай
            </label>
            <input id="frac-b" type="text" autoComplete="off" value={fracB} onChange={(e) => setFracB(e.target.value)} className={inputClass} />
          </div>
        )}
      </div>

      <div aria-live="polite">
        {"error" in output ? (
          <div className="rounded-lg border border-destructive bg-destructive-soft p-4 text-sm text-destructive">{output.error}</div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-primary p-5 text-primary-foreground">
              <div>
                <div className="text-sm opacity-80">Хялбаршуулсан хариу</div>
                <div className="font-mono text-3xl font-bold">{output.resultText}</div>
              </div>
              <div className="text-right">
                <div className="text-sm opacity-80">Холимог хэлбэр</div>
                <div className="font-mono text-lg font-semibold">{output.mixedText}</div>
              </div>
            </div>

            <ol className="flex flex-col gap-2">
              {output.steps.map((s) => (
                <li key={s.stepNumber} className="rounded-lg border border-border bg-muted p-4">
                  <div className="text-sm font-bold">
                    Алхам {s.stepNumber}: {s.titleMn}
                  </div>
                  <div className="mt-1 font-mono text-sm leading-relaxed text-muted-foreground">{s.detailMn}</div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
