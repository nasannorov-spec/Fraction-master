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

export type FractionOperation = "add" | "subtract" | "multiply" | "divide" | "reciprocal";

const MAX_INPUT_DIGITS = 18;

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
  return `${norm.num.toString()}/${norm.den.toString()}`;
}

export function toMixedNumber(frac: RationalFraction): MixedFraction {
  const norm = normalizeFraction(frac.num, frac.den);
  if (norm.den === 1n) {
    return { whole: norm.num, num: 0n, den: 1n };
  }
  const absNum = absBigInt(norm.num);
  if (absNum < norm.den) {
    return { whole: 0n, num: norm.num, den: norm.den };
  }
  const sign = norm.num < 0n ? -1n : 1n;
  const whole = sign * (absNum / norm.den);
  const rem = absNum % norm.den;
  return { whole, num: rem, den: norm.den };
}

export function formatMixedNumber(mixed: MixedFraction): string {
  if (mixed.num === 0n || mixed.den === 1n) {
    return mixed.whole.toString();
  }
  if (mixed.whole === 0n) {
    return `${mixed.num.toString()}/${mixed.den.toString()}`;
  }
  return `${mixed.whole.toString()} ${mixed.num.toString()}/${mixed.den.toString()}`;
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
 * Parses "3/4", "-2/5", "1 1/2" (mixed number) and "5" (integer).
 */
export function parseFractionString(input: string): RationalFraction | null {
  const trimmed = input.trim().replace(/\s+/g, " ");
  if (!trimmed || trimmed.replace(/\D/g, "").length > MAX_INPUT_DIGITS * 3) return null;

  const mixedMatch = trimmed.match(/^([+-]?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixedMatch) {
    const den = BigInt(mixedMatch[3]);
    if (den === 0n) return null;
    return fromMixedNumber({ whole: BigInt(mixedMatch[1]), num: BigInt(mixedMatch[2]), den });
  }

  const fracMatch = trimmed.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
  if (fracMatch) {
    const den = BigInt(fracMatch[2]);
    if (den === 0n) return null;
    return normalizeFraction(BigInt(fracMatch[1]), den);
  }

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

function mixedSuffix(mixed: MixedFraction): string {
  return mixed.whole !== 0n && mixed.num !== 0n ? ` (холимог бутархайгаар ${formatMixedNumber(mixed)})` : "";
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
        detailMn: `${formatFraction(left)} ба ${formatFraction(right)} бутархайн хуваарийн ХБЕХ нь ${commonDen} байна.`,
      },
      {
        stepNumber: 2,
        titleMn: "Бутархайг өргөтгөж хүртвэрийг нэмэх",
        detailMn: `(${left.num}×${leftFactor} + ${right.num}×${rightFactor}) / ${commonDen} = ${sumNum}/${commonDen}`,
      },
      {
        stepNumber: 3,
        titleMn: "Хураах ба холимог бутархайгаар бичих",
        detailMn: `Хялбаршуулсан хариу: ${formatFraction(result)}${mixedSuffix(mixed)}.`,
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
        detailMn: `${formatFraction(left)} ба ${formatFraction(right)} бутархайн хуваарийн ХБЕХ нь ${commonDen} байна.`,
      },
      {
        stepNumber: 2,
        titleMn: "Бутархайг өргөтгөж хүртвэрийг хасах",
        detailMn: `(${left.num}×${leftFactor} − ${right.num}×${rightFactor}) / ${commonDen} = ${diffNum}/${commonDen}`,
      },
      {
        stepNumber: 3,
        titleMn: "Хураах ба хялбарчлах",
        detailMn: `Хялбаршуулсан хариу: ${formatFraction(result)}${mixedSuffix(mixed)}.`,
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
        detailMn: `(${formatFraction(left)}) × (${formatFraction(right)}) = ${rawNum}/${rawDen}`,
      },
      {
        stepNumber: 2,
        titleMn: "Бутархайг хурааж хялбарчлах",
        detailMn: `Хялбаршуулсан хариу: ${formatFraction(result)}${mixedSuffix(mixed)}.`,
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
        detailMn: `(${formatFraction(left)}) ÷ (${formatFraction(right)}) = (${formatFraction(left)}) × (${formatFraction(inv)}) = ${rawNum}/${rawDen}`,
      },
      {
        stepNumber: 3,
        titleMn: "Хурааж хялбарчлах",
        detailMn: `Хялбаршуулсан хариу: ${formatFraction(result)}${mixedSuffix(mixed)}.`,
      },
    ],
  };
}

export function reciprocalOperation(a: RationalFraction): FractionOperationResult {
  const source = normalizeFraction(a.num, a.den);
  const result = reciprocalFraction(source);
  return {
    result,
    mixed: toMixedNumber(result),
    simplifiedString: formatFraction(result),
    stepsMn: [
      {
        stepNumber: 1,
        titleMn: "Урвуу бутархай олох",
        detailMn: `${formatFraction(source)} бутархайн хүртвэр, хуваарийг сэлгэхэд ${formatFraction(result)} болно.`,
      },
    ],
  };
}

export function runOperation(
  operation: FractionOperation,
  a: RationalFraction,
  b: RationalFraction | null,
): FractionOperationResult {
  if (operation === "reciprocal") return reciprocalOperation(a);
  if (!b) throw new Error("Хоёр дахь бутархайг оруулна уу.");
  switch (operation) {
    case "add":
      return addFractions(a, b);
    case "subtract":
      return subtractFractions(a, b);
    case "multiply":
      return multiplyFractions(a, b);
    case "divide":
      return divideFractions(a, b);
  }
}

export function areAnswersMathematicallyEqual(studentInput: string, expectedInput: string): boolean {
  const studentFrac = parseFractionString(studentInput);
  const expectedFrac = parseFractionString(expectedInput);
  if (!studentFrac || !expectedFrac) return false;
  return studentFrac.num * expectedFrac.den === expectedFrac.num * studentFrac.den;
}
