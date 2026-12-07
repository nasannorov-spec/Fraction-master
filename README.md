// src/lib/math/fractionEngine.ts

export interface RationalFraction {
  num: bigint;
  den: bigint;
}

export interface MixedFraction {
  whole: bigint;
  num: bigint;
  den: bigint;
}

export interface MathStepMn {
  stepNumber: number;
  titleMn: string;
  detailMn: string;
}

export interface FractionOperationResult {
  result: RationalFraction;
  mixed: MixedFraction;
  simplifiedString: string;
  stepsMn: MathStepMn[];
}

export function absBigInt(value: bigint): bigint {
  return value < 0n ? -value : value;
}

export function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = absBigInt(a);
  let y = absBigInt(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

export function lcmBigInt(a: bigint, b: bigint): bigint {
  const x = absBigInt(a);
  const y = absBigInt(b);
  if (x === 0n || y === 0n) return 0n;
  return (x / gcdBigInt(x, y)) * y;
}

export function normalizeFraction(num: bigint, den: bigint): RationalFraction {
  if (den === 0n) {
    throw new Error("Хуваарь 0 байж болохгүй.");
  }
  if (num === 0n) {
    return { num: 0n, den: 1n };
  }
  const sign = den < 0n ? -1n : 1n;
  const signedNum = num * sign;
  const positiveDen = absBigInt(den);
  const divisor = gcdBigInt(signedNum, positiveDen);
  return {
    num: signedNum / divisor,
    den: positiveDen / divisor,
  };
}

export function formatFraction(frac: RationalFraction): string {
  const norm = normalizeFraction(frac.num, frac.den);
  if (norm.den === 1n) return norm.num.toString();
  return `${norm.num.toString()}/${norm.den.toString()}`; }  export function toMixedNumber(frac: RationalFraction): MixedFraction { const norm = normalizeFraction(frac.num, frac.den); if (norm.den === 1n) { return { whole: norm.num, num: 0n, den: 1n }; } const absNum = absBigInt(norm.num); if (absNum < norm.den) { return { whole: 0n, num: norm.num, den: norm.den }; } const sign = norm.num < 0n ? -1n : 1n; const whole = sign * (absNum / norm.den); const rem = absNum \% norm.den; return { whole, num: rem, den: norm.den }; }  export function formatMixedNumber(mixed: MixedFraction): string { if (mixed.num === 0n \vert{}\vert{} mixed.den === 1n) { return mixed.whole.toString(); } if (mixed.whole === 0n) { return `${mixed.num.toString()}/${mixed.den.toString()}`; } return `${mixed.whole.toString()} ${mixed.num.toString()}/${mixed.den.toString()}`;
}

export function fromMixedNumber(mixed: MixedFraction): RationalFraction {
  if (mixed.den === 0n) {
    throw new Error("Хуваарь 0 байж болохгүй.");
  }
  const sign = mixed.whole < 0n || mixed.num < 0n ? -1n : 1n;
  const absWhole = absBigInt(mixed.whole);
  const absNum = absBigInt(mixed.num);
  const absDen = absBigInt(mixed.den);
  const improperNum = sign * (absWhole * absDen + absNum);
  return normalizeFraction(improperNum, absDen);
}

/**
 * Parses formats like:
 * - "3/4"
 * - "-2/5"
 * - "1 1/2" (mixed number)
 * - "5" (integer)
 */
export function parseFractionString(input: string): RationalFraction | null {
  const trimmed = input.trim().replace(/\s+/g, " ");
  if (!trimmed) return null;

  // Mixed number: "a b/c"
  const mixedMatch = trimmed.match(/^([+-]?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixedMatch) {
    const whole = BigInt(mixedMatch[1]);
    const num = BigInt(mixedMatch[2]);
    const den = BigInt(mixedMatch[3]);
    if (den === 0n) return null;
    try {
      return fromMixedNumber({ whole, num, den });
    } catch {
      return null;
    }
  }

  // Simple fraction: "a/b"
  const fracMatch = trimmed.match(/^([+-]?\d+)\s*\/\s*(\d+)$/);
  if (fracMatch) {
    const num = BigInt(fracMatch[1]);
    const den = BigInt(fracMatch[2]);
    if (den === 0n) return null;
    try {
      return normalizeFraction(num, den);
    } catch {
      return null;
    }
  }

  // Integer: "a"
  const intMatch = trimmed.match(/^([+-]?\d+)$/);
  if (intMatch) {
    return normalizeFraction(BigInt(intMatch[1]), 1n);
  }

  return null;
}

export function reciprocalFraction(frac: RationalFraction): RationalFraction {
  const norm = normalizeFraction(frac.num, frac.den);
  if (norm.num === 0n) {
    throw new Error("0 тооны урвуу бутархай оршихгүй.");
  }
  return normalizeFraction(norm.den, norm.num);
}

export function addFractions(a: RationalFraction, b: RationalFraction): FractionOperationResult {
  const left = normalizeFraction(a.num, a.den);
  const right = normalizeFraction(b.num, b.den);
  const commonDen = lcmBigInt(left.den, right.den);
  const leftFactor = commonDen / left.den;
  const rightFactor = commonDen / right.den;
  const sumNum = left.num * leftFactor + right.num * rightFactor;
  const result = normalizeFraction(sumNum, commonDen);
  const mixed = toMixedNumber(result);

  return {
    result,
    mixed,
    simplifiedString: formatFraction(result),
    stepsMn: [
      {
        stepNumber: 1,
        titleMn: "Ерөнхий хуваарь (ХБЕХ) олох",
        detailMn: `${formatFraction(left)} ба ${formatFraction(right)} бутархайн хуваарийн ХБЕХ нь ${commonDen.toString()} байна.`, }, { stepNumber: 2, titleMn: "Бутархайг өргөтгөж хүртвэрийг нэмэх", detailMn: `(${left.num.toString()}×${leftFactor.toString()} +${right.num.toString()}×${rightFactor.toString()}) /${commonDen.toString()} = ${sumNum.toString()}/${commonDen.toString()}.`,
      },
      {
        stepNumber: 3,
        titleMn: "Хураах ба холимог бутархайгаар бичих",
        detailMn: `Хялбаршуулсан хариу: ${formatFraction(result)}${mixed.whole !== 0n && mixed.num !== 0n ? ` (холимог бутархайгаар ${formatMixedNumber(mixed)})` : ""}.`,
      },
    ],
  };
}

export function subtractFractions(a: RationalFraction, b: RationalFraction): FractionOperationResult {
  const left = normalizeFraction(a.num, a.den);
  const right = normalizeFraction(b.num, b.den);
  const commonDen = lcmBigInt(left.den, right.den);
  const leftFactor = commonDen / left.den;
  const rightFactor = commonDen / right.den;
  const diffNum = left.num * leftFactor - right.num * rightFactor;
  const result = normalizeFraction(diffNum, commonDen);
  const mixed = toMixedNumber(result);

  return {
    result,
    mixed,
    simplifiedString: formatFraction(result),
    stepsMn: [
      {
        stepNumber: 1,
        titleMn: "Ерөнхий хуваарь (ХБЕХ) олох",
        detailMn: `${formatFraction(left)} ба ${formatFraction(right)} бутархайн хуваарийн ХБЕХ нь ${commonDen.toString()} байна.`, }, { stepNumber: 2, titleMn: "Бутархайг өргөтгөж хүртвэрийг хасах", detailMn: `(${left.num.toString()}×${leftFactor.toString()} -${right.num.toString()}×${rightFactor.toString()}) /${commonDen.toString()} = ${diffNum.toString()}/${commonDen.toString()}.`,
      },
      {
        stepNumber: 3,
        titleMn: "Хураах ба хялбарчлах",
        detailMn: `Хялбаршуулсан хариу: ${formatFraction(result)}${mixed.whole !== 0n && mixed.num !== 0n ? ` (${formatMixedNumber(mixed)})` : ""}.`,
      },
    ],
  };
}

export function multiplyFractions(a: RationalFraction, b: RationalFraction): FractionOperationResult {
  const left = normalizeFraction(a.num, a.den);
  const right = normalizeFraction(b.num, b.den);
  const rawNum = left.num * right.num;
  const rawDen = left.den * right.den;
  const result = normalizeFraction(rawNum, rawDen);
  const mixed = toMixedNumber(result);

  return {
    result,
    mixed,
    simplifiedString: formatFraction(result),
    stepsMn: [
      {
        stepNumber: 1,
        titleMn: "Хүртвэрийг хүртвэрт, хуваарийг хуваарьт үржих",
        detailMn: `(${formatFraction(left)}) × (${formatFraction(right)}) = ${rawNum.toString()}/${rawDen.toString()}.`,
      },
      {
        stepNumber: 2,
        titleMn: "Бутархайг хурааж хялбарчлах",
        detailMn: `Хялбаршуулсан хариу: ${formatFraction(result)}${mixed.whole !== 0n && mixed.num !== 0n ? ` (${formatMixedNumber(mixed)})` : ""}.`,
      },
    ],
  };
}

export function divideFractions(a: RationalFraction, b: RationalFraction): FractionOperationResult {
  const left = normalizeFraction(a.num, a.den);
  const right = normalizeFraction(b.num, b.den);
  if (right.num === 0n) {
    throw new Error("0 бутархайд хувааж болохгүй.");
  }
  const inv = reciprocalFraction(right);
  const rawNum = left.num * inv.num;
  const rawDen = left.den * inv.den;
  const result = normalizeFraction(rawNum, rawDen);
  const mixed = toMixedNumber(result);

  return {
    result,
    mixed,
    simplifiedString: formatFraction(result),
    stepsMn: [
      {
        stepNumber: 1,
        titleMn: "Хуваагч бутархайн урвуу тоог олох",
        detailMn: `${formatFraction(right)} бутархайн урвуу бутархай нь ${formatFraction(inv)} байна.`,
      },
      {
        stepNumber: 2,
        titleMn: "Үржих үйлдэлд шилжүүлж бодох",
        detailMn: `(${formatFraction(left)}) ÷ (${formatFraction(right)}) = (${formatFraction(left)}) × (${formatFraction(inv)}) = ${rawNum.toString()}/${rawDen.toString()}.`,
      },
      {
        stepNumber: 3,
        titleMn: "Хурааж хялбарчлах",
        detailMn: `Хялбаршуулсан хариу: ${formatFraction(result)}${mixed.whole !== 0n && mixed.num !== 0n ? ` (${formatMixedNumber(mixed)})` : ""}.`,
      },
    ],
  };
}

export function areAnswersMathematicallyEqual(studentInput: string, expectedInput: string): boolean {
  const studentFrac = parseFractionString(studentInput);
  const expectedFrac = parseFractionString(expectedInput);
  if (!studentFrac || !expectedFrac) return false;
  return studentFrac.num * expectedFrac.den === expectedFrac.num * studentFrac.den;
}
// src/app/api/math/evaluate/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  addFractions,
  areAnswersMathematicallyEqual,
  divideFractions,
  formatFraction,
  formatMixedNumber,
  multiplyFractions,
  parseFractionString,
  reciprocalFraction,
  subtractFractions,
} from "@/lib/math/fractionEngine";

const EvaluateSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("calculate"),
    operation: z.enum(["add", "subtract", "multiply", "divide", "reciprocal"]),
    a: z.string().min(1),
    b: z.string().optional(),
  }),
  z.object({
    mode: z.literal("verify"),
    studentAnswer: z.string().min(1),
    expectedAnswer: z.string().min(1),
  }),
]);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = EvaluateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Оролтын өгөгдөл буруу байна.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (data.mode === "verify") {
      const parsedStudent = parseFractionString(data.studentAnswer);
      if (!parsedStudent) {
        return NextResponse.json(
          { error: "Бутархайн хариуг зөв форматтай оруулна уу (жишээ нь: 1/2 эсвэл 1 1/2)." },
          { status: 400 }
        );
      }
      const isCorrect = areAnswersMathematicallyEqual(data.studentAnswer, data.expectedAnswer);
      return NextResponse.json({
        isCorrect,
        normalizedAnswer: formatFraction(parsedStudent),
      });
    }

    const fracA = parseFractionString(data.a);
    if (!fracA) {
      return NextResponse.json(
        { error: "Эхний бутархай буруу байна (жишээ нь: 2/3 эсвэл 1 1/2)." },
        { status: 400 }
      );
    }

    if (data.operation === "reciprocal") {
      try {
        const rec = reciprocalFraction(fracA);
        return NextResponse.json({
          result: formatFraction(rec),
          stepsMn: [
            {
              stepNumber: 1,
              titleMn: "Урвуу бутархай олох дүрэм",
              detailMn: `${formatFraction(fracA)} бутархайн хүртвэр ба хуваарийг байр солиход ${formatFraction(rec)} гарна.`,
            },
          ],
        });
      } catch (err) {
        return NextResponse.json(
          { error: err instanceof Error ? err.message : "Урвуу бутархай олдсонгүй." },
          { status: 400 }
        );
      }
    }

    if (!data.b) {
      return NextResponse.json({ error: "Хоёр дахь бутархайг оруулна уу." }, { status: 400 });
    }

    const fracB = parseFractionString(data.b);
    if (!fracB) {
      return NextResponse.json(
        { error: "Хоёр дахь бутархай буруу байна (жишээ нь: 1/6)." },
        { status: 400 }
      );
    }

    try {
      const opResult =
        data.operation === "add"
          ? addFractions(fracA, fracB)
          : data.operation === "subtract"
          ? subtractFractions(fracA, fracB)
          : data.operation === "multiply"
          ? multiplyFractions(fracA, fracB)
          : divideFractions(fracA, fracB);

      return NextResponse.json({
        result: opResult.simplifiedString,
        mixedResult: formatMixedNumber(opResult.mixed),
        stepsMn: opResult.stepsMn,
      });
    } catch (err) {
    // src/app/page.tsx
"use client";

import React, { useMemo, useState } from "react";
import {
  Calculator,
  BookOpen,
  Sparkles,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Lightbulb,
} from "lucide-react";
import {
  addFractions,
  areAnswersMathematicallyEqual,
  divideFractions,
  formatFraction,
  formatMixedNumber,
  multiplyFractions,
  parseFractionString,
  reciprocalFraction,
  subtractFractions,
} from "@/lib/math/fractionEngine";

interface PracticeProblem {
  id: string;
  moduleCode: "А" | "Б" | "В";
  levelMn: "Мэдлэг" | "Хэрэглээ" | "Задлан шинжлэх";
  promptMn: string;
  hintMn: string;
  expectedAnswer: string;
  points: number;
}

const PRACTICE_PROBLEMS: PracticeProblem[] = [
  {
    id: "q-1",
    moduleCode: "А",
    levelMn: "Мэдлэг",
    promptMn: "2/3 ба 1/6 энгийн бутархайн нийлбэрийг хялбарчилсан хэлбэрээр бич.",
    hintMn: "3 ба 6-ийн хамгийн бага ерөнхий хуваагч (ХБЕХ) нь 6 байна. 2/3-ыг 2-оор өргөтгөөрэй.",
    expectedAnswer: "5/6",
    points: 5,
  },
  {
    id: "q-2",
    moduleCode: "Б",
    levelMn: "Хэрэглээ",
    promptMn: "Нэг пиццаны 3/4 хэсгээс 1/2 хэсгийг идсэн бол хэдэн хэсэг үлдсэн бэ?",
    hintMn: "3/4 - 1/2 үйлдлийг бодно. 1/2-ийг 2/4 болгон өргөтгөж хасаарай.",
    expectedAnswer: "1/4",
    points: 5,
  },
  {
    id: "q-3",
    moduleCode: "В",
    levelMn: "Задлан шинжлэх",
    promptMn: "(2/3) ÷ (4/9) үйлдлийн утгыг олж хураа.",
    hintMn: "Бутархайд хуваахдаа хуваагчийн урвуу бутархай болох 9/4-өөр үржүүлнэ.",
    expectedAnswer: "3/2",
    points: 5,
  },
];

export default function FractionMasterHomePage() {
  const [activeTab, setActiveTab] = useState<"learn" | "calculator" | "assessment">("learn");

  // Practice state
  const [currentIdx, setCurrentIdx] = useState(0);
  const [studentAnswer, setStudentAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [score, setScore] = useState(0);

  // Calculator state
  const [fracAInput, setFracAInput] = useState("2/3");
  const [fracBInput, setFracBInput] = useState("1/6");
  const [operation, setOperation] = useState<"add" | "subtract" | "multiply" | "divide" | "reciprocal">("add");

  // 30-point assessment builder state
  const [knowledgePts, setKnowledgePts] = useState(10);
  const [applicationPts, setApplicationPts] = useState(12);
  const [analysisPts, setAnalysisPts] = useState(8);
  const [assessmentSavedMsg, setAssessmentSavedMsg] = useState<string | null>(null);

  const currentProblem = PRACTICE_PROBLEMS[currentIdx];
  const totalExamPoints = knowledgePts + applicationPts + analysisPts;
  const isValid30 = totalExamPoints === 30;

  const calcOutput = useMemo(() => {
    const parsedA = parseFractionString(fracAInput);
    if (!parsedA) {
      return { error: "Эхний бутархайг зөв оруулна уу (жишээ: 2/3 эсвэл 1 1/2)." };
    }
    if (operation === "reciprocal") {
      try {
        const rec = reciprocalFraction(parsedA);
        return {
          resultText: formatFraction(rec),
          mixedText: formatMixedNumber({ whole: 0n, num: rec.num, den: rec.den }),
          steps: [
            {
              stepNumber: 1,
              titleMn: "Урвуу бутархай олох",
              detailMn: `${formatFraction(parsedA)} бутархайн хүртвэр, хуваарийг сэлгэхэд ${formatFraction(rec)} болно.`,
            },
          ],
        };
      } catch (e) {
        return { error: e instanceof Error ? e.message : "Алдаа гарлаа." };
      }
    }

    const parsedB = parseFractionString(fracBInput);
    if (!parsedB) {
      return { error: "Хоёр дахь бутархайг зөв оруулна уу (жишээ: 1/6)." };
    }

    try {
      const res =
        operation === "add"
          ? addFractions(parsedA, parsedB)
          : operation === "subtract"
          ? subtractFractions(parsedA, parsedB)
          : operation === "multiply"
          ? multiplyFractions(parsedA, parsedB)
          : divideFractions(parsedA, parsedB);

      return {
        resultText: res.simplifiedString,
        mixedText: formatMixedNumber(res.mixed),
        steps: res.stepsMn,
      };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Тооцоололд алдаа гарлаа." };
    }
  }, [fracAInput, fracBInput, operation]);

  function handleCheckAnswer(e: React.FormEvent) {
    e.preventDefault();
    const ok = areAnswersMathematicallyEqual(studentAnswer, currentProblem.expectedAnswer);
    if (ok) {
      setScore((prev) => prev + currentProblem.points);
      setFeedback({
        ok: true,
        text: `Зөв байна! (+${currentProblem.points} оноо) Хариу: ${currentProblem.expectedAnswer}`,
      });
    } else {
      setShowHint(true);
      setFeedback({
        ok: false,
        text: "Дахин бодоод үзээрэй. Доорх санамжийг ашиглаарай.",
      });
    }
  }

  function handleNextProblem() {
    setFeedback(null);
    setShowHint(false);
    setStudentAnswer("");
    setCurrentIdx((prev) => (prev + 1) % PRACTICE_PROBLEMS.length);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-indigo-700 text-white shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">Fraction Master — Энгийн бутархай</h1>
            <p className="text-xs text-indigo-100">6-р ангийн математикийн интерактив сургалт</p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="bg-indigo-800 px-3 py-1 rounded-full font-semibold">
              Оноо: {score}
            </span>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 pb-3 flex gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("learn")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition ${
              activeTab === "learn" ? "bg-white text-indigo-800" : "bg-indigo-600 text-white hover:bg-indigo-500"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Бодлого бодох</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("calculator")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition ${
              activeTab === "calculator" ? "bg-white text-indigo-800" : "bg-indigo-600 text-white hover:bg-indigo-500"
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Бутархай тоо</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("assessment")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition ${
              activeTab === "assessment" ? "bg-white text-indigo-800" : "bg-indigo-600 text-white hover:bg-indigo-500"
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>30 онооны сорил</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        {activeTab === "learn" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>
                Бүлэг {currentProblem.moduleCode} • {currentProblem.levelMn}
              </span>
              <span>{currentProblem.points} оноо</span>
            </div>

            <h2 className="text-lg font-bold text-slate-900">{currentProblem.promptMn}</h2>

            <form onSubmit={handleCheckAnswer} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={studentAnswer}
                onChange={(e) => setStudentAnswer(e.target.value)}
                placeholder="Хариугаа бичнэ үү (жишээ: 5/6)"
                className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 text-sm transition"
              >
                Шалгах
              </button>
              <button
                type="button"
                onClick={() => setShowHint((prev) => !prev)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 font-medium px-4 py-2.5 text-sm"
              >
                <Lightbulb className="w-4 h-4" />
                <span>Санамж</span>
              </button>
            </form>

            {showHint && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950">
                <strong>Санамж:</strong> {currentProblem.hintMn}
              </div>
            )}

            {feedback && (
              <div
                className={`flex items-center justify-between gap-3 rounded-xl p-4 text-sm ${
                  feedback.ok
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                    : "bg-rose-50 border border-rose-200 text-rose-900"
                }`}
              >
                <div className="flex items-center gap-2">
                  {feedback.ok ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                  <span>{feedback.text}</span>
                </div>
                <button
                  type="button"
                  onClick={handleNextProblem}
                  className="rounded-lg bg-slate-900 text-white px-3.5 py-1.5 text-xs font-semibold shrink-0"
                >
                  Дараагийн бодлого
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === "calculator" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-2 text-lg font-bold">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <span>Алхамчилсан бутархайн тооны машин</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  1-р бутархай
                </label>
                <input
                  type="text"
                  value={fracAInput}
                  onChange={(e) => setFracAInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Үйлдэл
                </label>
                <select
                  value={operation}
                  onChange={(e) =>
                    setOperation(
                      e.target.value as "add" | "subtract" | "multiply" | "divide" | "reciprocal"
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
                >
                  <option value="add">Нэмэх (+)</option>
                  <option value="subtract">Хасах (-)</option>
                  <option value="multiply">Үржих (×)</option>
                  <option value="divide">Хуваах (÷)</option>
                  <option value="reciprocal">Урвуу тоо</option>
                </select>
              </div>

              {operation !== "reciprocal" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    2-р бутархай
                  </label>
                  <input
                    type="text"
                    value={fracBInput}
                    onChange={(e) => setFracBInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
              )}
            </div>

            {"error" in calcOutput ? (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800">
                {calcOutput.error}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-indigo-700">Хялбаршуулсан хариу</div>
                    <div className="text-2xl font-bold text-indigo-950">{calcOutput.resultText}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-indigo-700">Холимог / бусад хэлбэр</div>
                    <div className="text-base font-semibold text-indigo-900">{calcOutput.mixedText}</div>
                  </div>
                </div>

                <div className="space-y-2">
                  {calcOutput.steps?.map((s) => (
                    <div
                      key={s.stepNumber}
                      className="rounded-xl border border-slate-200 p-3.5 bg-slate-50"
                    >
                      <div className="text-xs font-bold text-slate-700">
                        Алхам {s.stepNumber}: {s.titleMn}
                      </div>
                      <div className="text-sm text-slate-600 mt-0.5">{s.detailMn}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "assessment" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div>
              <h2 className="text-lg font-bold">30 онооны нэгжийн үнэлгээ үүсгэх</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Мэдлэг, Хэрэглээ, Задлан шинжлэх түвшний онооны нийлбэр яг 30 байх ёстой.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Мэдлэг (оноо)
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={knowledgePts}
                  onChange={(e) => setKnowledgePts(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Хэрэглээ (оноо)
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={applicationPts}
                  onChange={(e) => setApplicationPts(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Задлан шинжлэх (оноо)
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={analysisPts}
                  onChange={(e) => setAnalysisPts(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-100 px-4 py-3 text-sm">
              <span>Нийт оноо:</span>
              <strong className={isValid30 ? "text-emerald-700" : "text-rose-700"}>
                {totalExamPoints} / 30 оноо
              </strong>
            </div>

            <button
              type="button"
              disabled={!isValid30}
              onClick={() =>
                setAssessmentSavedMsg(
                  `30 онооны нэгжийн сорил бэлэн боллоо: Мэдлэг ${knowledgePts}, Хэрэглээ ${applicationPts}, Задлан шинжлэх ${analysisPts}.`
                )
              }
              className="rounded-xl bg-indigo-600 disabled:bg-slate-300 text-white font-semibold px-5 py-2.5 text-sm transition"
            >
              30 онооны сорил үүсгэх
            </button>

            {assessmentSavedMsg && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900">
                {assessmentSavedMsg}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}npm run build
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Тооцоололд алдаа гарлаа." },
        { status: 400 }
      );
    }
  } catch {
    return NextResponse.json({ error: "Хүсэлт боловсруулахад алдаа гарлаа." }, { status: 500 });
  }
}
