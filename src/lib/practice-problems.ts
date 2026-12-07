export interface PracticeProblem {
  id: string;
  moduleCode: "А" | "Б" | "В";
  levelMn: "Мэдлэг" | "Хэрэглээ" | "Задлан шинжлэх";
  promptMn: string;
  hintMn: string;
  expectedAnswer: string;
  points: number;
}

export const PRACTICE_PROBLEMS: PracticeProblem[] = [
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
