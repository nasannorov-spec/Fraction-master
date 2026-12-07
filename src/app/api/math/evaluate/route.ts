import { NextResponse } from "next/server";
import { z } from "zod";
import {
  areAnswersMathematicallyEqual,
  formatFraction,
  formatMixedNumber,
  parseFractionString,
  runOperation,
} from "@/lib/math/fractionEngine";

const fractionText = z.string().trim().min(1).max(64);

const EvaluateSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("calculate"),
    operation: z.enum(["add", "subtract", "multiply", "divide", "reciprocal"]),
    a: fractionText,
    b: fractionText.optional(),
  }),
  z.object({
    mode: z.literal("verify"),
    studentAnswer: fractionText,
    expectedAnswer: fractionText,
  }),
]);

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON формат буруу байна." }, { status: 400 });
  }

  const parsed = EvaluateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Оролтын өгөгдөл буруу байна.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const data = parsed.data;

  if (data.mode === "verify") {
    const parsedStudent = parseFractionString(data.studentAnswer);
    if (!parsedStudent) {
      return NextResponse.json(
        { error: "Бутархайн хариуг зөв форматтай оруулна уу (жишээ нь: 1/2 эсвэл 1 1/2)." },
        { status: 400 },
      );
    }
    return NextResponse.json({
      isCorrect: areAnswersMathematicallyEqual(data.studentAnswer, data.expectedAnswer),
      normalizedAnswer: formatFraction(parsedStudent),
    });
  }

  const fracA = parseFractionString(data.a);
  if (!fracA) {
    return NextResponse.json(
      { error: "Эхний бутархай буруу байна (жишээ нь: 2/3 эсвэл 1 1/2)." },
      { status: 400 },
    );
  }

  let fracB = null;
  if (data.operation !== "reciprocal") {
    fracB = data.b ? parseFractionString(data.b) : null;
    if (!fracB) {
      return NextResponse.json(
        { error: "Хоёр дахь бутархай буруу байна (жишээ нь: 1/6)." },
        { status: 400 },
      );
    }
  }

  try {
    const result = runOperation(data.operation, fracA, fracB);
    return NextResponse.json({
      result: result.simplifiedString,
      mixedResult: formatMixedNumber(result.mixed),
      stepsMn: result.stepsMn,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Тооцоололд алдаа гарлаа." },
      { status: 400 },
    );
  }
}
