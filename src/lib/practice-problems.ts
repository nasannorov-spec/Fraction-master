import {
  addFractions,
  divideFractions,
  formatFraction,
  multiplyFractions,
  normalizeFraction,
  subtractFractions,
  type RationalFraction,
} from "@/lib/math/fractionEngine";

export type LevelMn = "Мэдлэг" | "Хэрэглээ" | "Задлан шинжлэх";

export interface PracticeProblem {
  id: string;
  moduleCode: "А" | "Б" | "В";
  levelMn: LevelMn;
  promptMn: string;
  hintMn: string;
  expectedAnswer: string;
  points: number;
}

export const LEVEL_POINTS: Record<LevelMn, number> = {
  Мэдлэг: 2,
  Хэрэглээ: 3,
  "Задлан шинжлэх": 5,
};

const LEVEL_MODULE: Record<LevelMn, PracticeProblem["moduleCode"]> = {
  Мэдлэг: "А",
  Хэрэглээ: "Б",
  "Задлан шинжлэх": "В",
};

const BASE_PROBLEMS: Omit<PracticeProblem, "points">[] = [
  {
    id: "q-1",
    moduleCode: "А",
    levelMn: "Мэдлэг",
    promptMn: "2/3 ба 1/6 энгийн бутархайн нийлбэрийг хялбарчилсан хэлбэрээр бич.",
    hintMn: "3 ба 6-ийн хамгийн бага ерөнхий хуваагч (ХБЕХ) нь 6 байна. 2/3-ыг 2-оор өргөтгөөрэй.",
    expectedAnswer: "5/6",
  },
  {
    id: "q-2",
    moduleCode: "Б",
    levelMn: "Хэрэглээ",
    promptMn: "Нэг пиццаны 3/4 хэсгээс 1/2 хэсгийг идсэн бол хэдэн хэсэг үлдсэн бэ?",
    hintMn: "3/4 - 1/2 үйлдлийг бодно. 1/2-ийг 2/4 болгон өргөтгөж хасаарай.",
    expectedAnswer: "1/4",
  },
  {
    id: "q-3",
    moduleCode: "В",
    levelMn: "Задлан шинжлэх",
    promptMn: "(2/3) ÷ (4/9) үйлдлийн утгыг олж хураа.",
    hintMn: "Бутархайд хуваахдаа хуваагчийн урвуу бутархай болох 9/4-өөр үржүүлнэ.",
    expectedAnswer: "3/2",
  },
];

function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Random = () => number;

const int = (rand: Random, min: number, max: number) => min + Math.floor(rand() * (max - min + 1));
const pick = <T,>(rand: Random, items: readonly T[]) => items[Math.floor(rand() * items.length)];

const frac = (num: number, den: number): RationalFraction => normalizeFraction(BigInt(num), BigInt(den));
const str = (f: RationalFraction) => formatFraction(f);
const isGreater = (a: RationalFraction, b: RationalFraction) => a.num * b.den > b.num * a.den;

function properFraction(rand: Random, maxDen = 12): RationalFraction {
  const den = int(rand, 2, maxDen);
  const num = int(rand, 1, den - 1);
  return frac(num, den);
}

type Template = (rand: Random) => Omit<PracticeProblem, "id" | "moduleCode" | "levelMn" | "points">;

const KNOWLEDGE_TEMPLATES: Template[] = [
  (rand) => {
    const base = properFraction(rand, 9);
    const k = int(rand, 2, 6);
    const n = Number(base.num) * k;
    const d = Number(base.den) * k;
    return {
      promptMn: `${n}/${d} бутархайг хураа.`,
      hintMn: `${n} ба ${d}-ийн хамгийн их ерөнхий хуваагчийг олж, хүртвэр болон хуваарийг түүнд хуваа.`,
      expectedAnswer: str(base),
    };
  },
  (rand) => {
    const den = int(rand, 3, 15);
    const a = int(rand, 1, den - 2);
    const b = int(rand, 1, den - a - 1);
    return {
      promptMn: `${a}/${den} + ${b}/${den} нийлбэрийг ол.`,
      hintMn: "Хуваарь адил тул хүртвэрүүдийг нэмээд, хуваарийг хэвээр үлдээнэ. Дараа нь хураана.",
      expectedAnswer: addFractions(frac(a, den), frac(b, den)).simplifiedString,
    };
  },
  (rand) => {
    const den = int(rand, 3, 15);
    const a = int(rand, 2, den - 1);
    const b = int(rand, 1, a - 1);
    return {
      promptMn: `${a}/${den} - ${b}/${den} ялгаврыг ол.`,
      hintMn: "Хуваарь адил тул хүртвэрүүдийг хасаад, хуваарийг хэвээр үлдээнэ.",
      expectedAnswer: subtractFractions(frac(a, den), frac(b, den)).simplifiedString,
    };
  },
  (rand) => {
    const a = properFraction(rand, 8);
    const b = properFraction(rand, 8);
    return {
      promptMn: `${str(a)} + ${str(b)} нийлбэрийг хялбарчилсан хэлбэрээр бич.`,
      hintMn: `${a.den} ба ${b.den}-ийн хамгийн бага ерөнхий хуваагч руу хоёр бутархайг өргөтгөөд нэмээрэй.`,
      expectedAnswer: addFractions(a, b).simplifiedString,
    };
  },
  (rand) => {
    let f = frac(int(rand, 2, 15), int(rand, 2, 15));
    while (f.den === 1n || f.num === 1n) f = frac(int(rand, 2, 15), int(rand, 2, 15));
    return {
      promptMn: `${str(f)} бутархайн урвуу бутархайг бич.`,
      hintMn: "Урвуу бутархай гаргахдаа хүртвэр, хуваарийн байрыг солино.",
      expectedAnswer: str(frac(Number(f.den), Number(f.num))),
    };
  },
  (rand) => {
    const den = int(rand, 2, 9);
    const whole = int(rand, 1, 5);
    const num = int(rand, 1, den - 1);
    return {
      promptMn: `${whole} ${num}/${den} холимог тоог зөв бус бутархай болгож бич.`,
      hintMn: `Бүхэл хэсгийг хуваариар үржүүлээд хүртвэр дээр нэмнэ: ${whole} × ${den} + ${num}.`,
      expectedAnswer: str(frac(whole * den + num, den)),
    };
  },
  (rand) => {
    const a = properFraction(rand, 9);
    const b = properFraction(rand, 9);
    return {
      promptMn: `${str(a)} × ${str(b)} үржвэрийг ол.`,
      hintMn: "Хүртвэрийг хүртвэрээр, хуваарийг хуваариар үржүүлээд хураана.",
      expectedAnswer: multiplyFractions(a, b).simplifiedString,
    };
  },
];

const PEOPLE = ["Болд", "Сараа", "Тэмүүлэн", "Номин", "Анужин", "Батаа", "Үүрцайх", "Мөнх-Эрдэнэ"] as const;

const APPLICATION_TEMPLATES: Template[] = [
  (rand) => {
    const name = pick(rand, PEOPLE);
    const a = properFraction(rand, 8);
    let b = properFraction(rand, 8);
    while (!isGreater(a, b)) b = properFraction(rand, 8);
    return {
      promptMn: `${name} ${str(a)} литр сүүтэй байв. Үүнээс ${str(b)} литрийг уусан бол хэдэн литр үлдсэн бэ?`,
      hintMn: `Үлдсэн хэсэг = ${str(a)} - ${str(b)}. Хуваарийг ижилсгээд хасна.`,
      expectedAnswer: subtractFractions(a, b).simplifiedString,
    };
  },
  (rand) => {
    const name = pick(rand, PEOPLE);
    const a = properFraction(rand, 10);
    const b = properFraction(rand, 10);
    return {
      promptMn: `${name} өглөө ${str(a)} км, орой ${str(b)} км гүйсэн. Нийт хэдэн км гүйсэн бэ?`,
      hintMn: `Нийт зай = ${str(a)} + ${str(b)}. Хамгийн бага ерөнхий хуваагчийг олоорой.`,
      expectedAnswer: addFractions(a, b).simplifiedString,
    };
  },
  (rand) => {
    const count = int(rand, 2, 9);
    const piece = properFraction(rand, 8);
    return {
      promptMn: `Нэг тууз ${str(piece)} м урт. Ийм ${count} туузыг уртааш нь залгавал нийт хэдэн метр болох вэ?`,
      hintMn: `${count} × ${str(piece)}: бүхэл тоог хүртвэрээр үржүүлээд хураана.`,
      expectedAnswer: multiplyFractions(frac(count, 1), piece).simplifiedString,
    };
  },
  (rand) => {
    const total = pick(rand, [12, 18, 20, 24, 30, 36, 40, 48, 60] as const);
    const part = properFraction(rand, 6);
    return {
      promptMn: `Ангид ${total} сурагч байна. Тэдний ${str(part)} нь шатарын дугуйланд явдаг бол хэдэн сурагч явдаг вэ?`,
      hintMn: `${total}-ийн ${str(part)} хэсгийг олохдоо ${total} × ${str(part)} гэж бодно.`,
      expectedAnswer: multiplyFractions(frac(total, 1), part).simplifiedString,
    };
  },
  (rand) => {
    const name = pick(rand, PEOPLE);
    const a = properFraction(rand, 6);
    const b = properFraction(rand, 6);
    const sum = addFractions(a, b).result;
    if (!isGreater(frac(1, 1), sum) || str(sum) === "1") {
      return {
        promptMn: `${name} номынхоо ${str(a)} хэсгийг даваа гарагт, ${str(b)} хэсгийг мягмар гарагт уншсан. Нийт номын хэдэн хэсгийг уншсан бэ?`,
        hintMn: `${str(a)} + ${str(b)} нийлбэрийг ол.`,
        expectedAnswer: addFractions(a, b).simplifiedString,
      };
    }
    return {
      promptMn: `${name} номынхоо ${str(a)} хэсгийг даваа, ${str(b)} хэсгийг мягмар гарагт уншсан. Номын хэдэн хэсэг уншигдаагүй үлдсэн бэ?`,
      hintMn: `Эхлээд уншсан хэсгийг ол: ${str(a)} + ${str(b)}. Дараа нь 1-ээс хас.`,
      expectedAnswer: subtractFractions(frac(1, 1), sum).simplifiedString,
    };
  },
  (rand) => {
    const length = properFraction(rand, 9);
    const width = properFraction(rand, 9);
    return {
      promptMn: `Тэгш өнцөгт талбайн урт ${str(length)} м, өргөн ${str(width)} м. Талбайг ол (м²).`,
      hintMn: "Тэгш өнцөгтийн талбай = урт × өргөн.",
      expectedAnswer: multiplyFractions(length, width).simplifiedString,
    };
  },
  (rand) => {
    const hours = properFraction(rand, 6);
    return {
      promptMn: `${str(hours)} цаг гэдэг хэдэн минут вэ?`,
      hintMn: `1 цаг = 60 минут. 60 × ${str(hours)} гэж бодно.`,
      expectedAnswer: multiplyFractions(frac(60, 1), hours).simplifiedString,
    };
  },
];

const ANALYSIS_TEMPLATES: Template[] = [
  (rand) => {
    const a = properFraction(rand, 9);
    const b = properFraction(rand, 9);
    return {
      promptMn: `(${str(a)}) ÷ (${str(b)}) үйлдлийн утгыг олж хураа.`,
      hintMn: `Хуваагчийн урвуу бутархай ${str(frac(Number(b.den), Number(b.num)))}-өөр үржүүлнэ.`,
      expectedAnswer: divideFractions(a, b).simplifiedString,
    };
  },
  (rand) => {
    const a = properFraction(rand, 6);
    const b = properFraction(rand, 6);
    const c = properFraction(rand, 6);
    return {
      promptMn: `(${str(a)} + ${str(b)}) × ${str(c)} илэрхийллийн утгыг ол.`,
      hintMn: "Эхлээд хаалтан доторх нийлбэрийг бодоод, дараа нь үржүүлнэ.",
      expectedAnswer: multiplyFractions(addFractions(a, b).result, c).simplifiedString,
    };
  },
  (rand) => {
    const w1 = int(rand, 1, 4);
    const d1 = int(rand, 2, 6);
    const n1 = int(rand, 1, d1 - 1);
    const w2 = int(rand, 1, 3);
    const d2 = int(rand, 2, 6);
    const n2 = int(rand, 1, d2 - 1);
    return {
      promptMn: `${w1} ${n1}/${d1} + ${w2} ${n2}/${d2} нийлбэрийг ол.`,
      hintMn: "Холимог тоонуудыг зөв бус бутархай болгоод нэмээрэй. Хариуг холимог тоогоор ч бичиж болно.",
      expectedAnswer: addFractions(frac(w1 * d1 + n1, d1), frac(w2 * d2 + n2, d2)).simplifiedString,
    };
  },
  (rand) => {
    const total = properFraction(rand, 6);
    const share = int(rand, 2, 6);
    return {
      promptMn: `${str(total)} кг чихрийг ${share} хүүхдэд тэнцүү хуваавал нэг хүүхдэд хэдэн кг ногдох вэ?`,
      hintMn: `${str(total)} ÷ ${share} = ${str(total)} × 1/${share}.`,
      expectedAnswer: divideFractions(total, frac(share, 1)).simplifiedString,
    };
  },
  (rand) => {
    const a = properFraction(rand, 8);
    const b = properFraction(rand, 8);
    const c = properFraction(rand, 8);
    const product = multiplyFractions(a, b).result;
    if (!isGreater(c, product)) {
      return {
        promptMn: `${str(a)} × ${str(b)} - ${str(c)} илэрхийллийг бод. (Хариу сөрөг байж болно.)`,
        hintMn: "Үйлдлийн дараалал: эхлээд үржвэр, дараа нь хасах.",
        expectedAnswer: subtractFractions(product, c).simplifiedString,
      };
    }
    return {
      promptMn: `${str(c)} - ${str(a)} × ${str(b)} илэрхийллийг бод.`,
      hintMn: "Үйлдлийн дараалал: эхлээд үржвэр, дараа нь хасах.",
      expectedAnswer: subtractFractions(c, product).simplifiedString,
    };
  },
  (rand) => {
    const part = properFraction(rand, 6);
    const known = int(rand, 2, 12) * Number(part.num);
    return {
      promptMn: `Нэг тооны ${str(part)} нь ${known} бол тэр тоо хэд вэ?`,
      hintMn: `Тоог олохдоо ${known}-ийг ${str(part)}-д хуваана.`,
      expectedAnswer: divideFractions(frac(known, 1), part).simplifiedString,
    };
  },
  (rand) => {
    const speed = properFraction(rand, 5);
    const distance = properFraction(rand, 9);
    return {
      promptMn: `Яст мэлхий цагт ${str(speed)} км явдаг. ${str(distance)} км замыг хэдэн цагт туулах вэ?`,
      hintMn: "Хугацаа = зай ÷ хурд.",
      expectedAnswer: divideFractions(distance, speed).simplifiedString,
    };
  },
];

function generateLevel(rand: Random, level: LevelMn, templates: Template[], count: number, seen: Set<string>) {
  const problems: PracticeProblem[] = [];
  let attempts = 0;
  while (problems.length < count && attempts < count * 50) {
    attempts++;
    const generated = templates[problems.length % templates.length](rand);
    if (seen.has(generated.promptMn)) continue;
    seen.add(generated.promptMn);
    problems.push({
      ...generated,
      id: `g-${LEVEL_MODULE[level]}-${problems.length + 1}`,
      moduleCode: LEVEL_MODULE[level],
      levelMn: level,
      points: LEVEL_POINTS[level],
    });
  }
  return problems;
}

function buildProblemBank(): PracticeProblem[] {
  const rand = createRandom(192);
  const base = BASE_PROBLEMS.map((p) => ({ ...p, points: LEVEL_POINTS[p.levelMn] }));
  const seen = new Set(base.map((p) => p.promptMn));
  const knowledge = generateLevel(rand, "Мэдлэг", KNOWLEDGE_TEMPLATES, 80, seen);
  const application = generateLevel(rand, "Хэрэглээ", APPLICATION_TEMPLATES, 70, seen);
  const analysis = generateLevel(rand, "Задлан шинжлэх", ANALYSIS_TEMPLATES, 50, seen);

  const generated: PracticeProblem[] = [];
  const longest = Math.max(knowledge.length, application.length, analysis.length);
  for (let i = 0; i < longest; i++) {
    for (const group of [knowledge, application, analysis]) {
      if (group[i]) generated.push(group[i]);
    }
  }
  return [...base, ...generated];
}

export const PRACTICE_PROBLEMS: PracticeProblem[] = buildProblemBank();
