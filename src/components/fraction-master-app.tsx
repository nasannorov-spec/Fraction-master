"use client";

import { useState } from "react";
import { BookOpen, Calculator, ClipboardCheck } from "lucide-react";
import { PracticePanel } from "@/components/practice-panel";
import { CalculatorPanel } from "@/components/calculator-panel";
import { AssessmentPanel } from "@/components/assessment-panel";

type TabId = "learn" | "calculator" | "assessment";

const TABS: { id: TabId; label: string; Icon: typeof BookOpen }[] = [
  { id: "learn", label: "Бодлого бодох", Icon: BookOpen },
  { id: "calculator", label: "Бутархай тоо", Icon: Calculator },
  { id: "assessment", label: "30 онооны сорил", Icon: ClipboardCheck },
];

export function FractionMasterApp() {
  const [activeTab, setActiveTab] = useState<TabId>("learn");
  const [score, setScore] = useState(0);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-5">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 flex-col items-center justify-center rounded-lg bg-primary-foreground font-mono text-sm font-bold leading-none text-primary"
            >
              <span>1</span>
              <span className="my-0.5 h-px w-4 bg-primary" />
              <span>2</span>
            </span>
            <div>
              <h1 className="text-balance text-xl font-bold">Fraction Master — Энгийн бутархай</h1>
              <p className="text-sm opacity-80">НЕБ-ын 192 дугаар сургууль • 6-р ангийн математикийн интерактив сургалт</p>
            </div>
          </div>
          <p className="rounded-full bg-primary-foreground/15 px-4 py-1.5 text-sm font-semibold" aria-live="polite">
            Оноо: <span className="font-mono">{score}</span>
          </p>
        </div>

        <nav className="mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 pb-4" role="tablist" aria-label="Хэсгүүд">
          {TABS.map(({ id, label, Icon }) => {
            const selected = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-selected={selected}
                aria-controls={`panel-${id}`}
                onClick={() => setActiveTab(id)}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  selected
                    ? "bg-primary-foreground text-primary"
                    : "bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
                }`}
              >
                <Icon className="size-4" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <section role="tabpanel" id={`panel-${activeTab}`} aria-labelledby={`tab-${activeTab}`}>
          {activeTab === "learn" && <PracticePanel onScore={(pts) => setScore((s) => s + pts)} />}
          {activeTab === "calculator" && <CalculatorPanel />}
          {activeTab === "assessment" && <AssessmentPanel onScore={(pts) => setScore((s) => s + pts)} />}
        </section>
      </main>
    </div>
  );
}
