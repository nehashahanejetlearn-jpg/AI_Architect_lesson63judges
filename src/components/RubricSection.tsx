import { useState } from "react";
import { getScoreBand, JUDGE_PROFILES, WEIGHTING_MODES } from "../data/rubric";
import type { JudgeId } from "../types/verdict";

type RubricTabId = JudgeId | "combined";

export function RubricSection() {
  const [activeTab, setActiveTab] = useState<RubricTabId>("mario");
  const [selectedScore, setSelectedScore] = useState<number>(9);

  const activeJudge =
    activeTab === "combined"
      ? null
      : JUDGE_PROFILES.find((j) => j.id === activeTab) ?? JUDGE_PROFILES[0];

  const anchorLevels = activeJudge
    ? activeJudge.rubricLevels
        .filter((level) => level.isAnchor)
        .sort((a, b) => b.score - a.score)
    : [];

  const activeScoreInfo = activeJudge
    ? activeJudge.rubricLevels.find((level) => level.score === selectedScore) ??
      activeJudge.rubricLevels[8]
    : null;

  const toneForScore = (score: number) => {
    const band = getScoreBand(score);
    if (band === "strong") return "text-pitch border-pitch/25 bg-pitch-soft";
    if (band === "partial")
      return "text-amber-ref border-amber-ref/25 bg-amber-soft";
    return "text-red-ref border-red-ref/25 bg-red-soft";
  };

  return (
    <section
      id="rubric"
      aria-labelledby="rubric-heading"
      className="border-t border-line py-14 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1180px] px-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold text-ink-muted">
              Distinct Panel Rubrics
            </p>
            <h2
              id="rubric-heading"
              className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl"
            >
              How each judge scores — and how verdicts combine
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Select judge rubric"
            className="flex flex-wrap items-center gap-1 rounded-md border border-line bg-surface p-1 shrink-0"
          >
            {JUDGE_PROFILES.map((judge) => {
              const isSelected = activeTab === judge.id;
              return (
                <button
                  key={judge.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(judge.id)}
                  className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch ${
                    isSelected
                      ? "bg-canvas text-ink"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  {judge.name}
                </button>
              );
            })}
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "combined"}
              onClick={() => setActiveTab("combined")}
              className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch ${
                activeTab === "combined"
                  ? "bg-canvas text-ink"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              Final verdict
            </button>
          </div>
        </div>

        {activeTab === "combined" ? (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-lg border border-line bg-surface p-6">
              <p className="text-xs font-semibold text-ink-muted">
                Default panel formula
              </p>
              <h3 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">
                Equal-weight average
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                All three judges evaluate the exact same opinion independently.
                Their whole-number scores are averaged and rounded to the
                nearest whole number from 1 to 10.
              </p>
              <div className="mt-5 rounded-md border border-line bg-canvas p-4 font-mono text-sm text-ink">
                Final Score = round((Mario + Analyst + Supporter) ÷ 3)
              </div>
              <div className="mt-5 space-y-2 border-t border-line pt-4 text-sm text-ink-secondary">
                <p>
                  <strong className="font-semibold text-ink">
                    Strong consensus:
                  </strong>{" "}
                  Spread of 0–1 marks between highest and lowest judge.
                </p>
                <p>
                  <strong className="font-semibold text-ink">
                    Moderate agreement:
                  </strong>{" "}
                  Spread of 2–3 marks across the panel.
                </p>
                <p>
                  <strong className="font-semibold text-ink">
                    Split verdict:
                  </strong>{" "}
                  Spread of 4 or more marks showing sharply different views.
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-line bg-surface p-6">
              <p className="text-xs font-semibold text-ink-muted">
                Interactive weighting modes
              </p>
              <h3 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">
                Shift emphasis on the verdict card
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                After evaluating a submission, toggle weighting modes on the
                verdict card to compare how different priorities change the
                combined score without calling the AI again.
              </p>
              <ul className="mt-5 divide-y divide-line border-t border-line">
                {WEIGHTING_MODES.map((mode) => (
                  <li key={mode.id} className="py-3 text-sm">
                    <span className="font-semibold text-ink">{mode.label}</span>
                    <span className="mx-2 text-ink-muted">·</span>
                    <span className="text-ink-secondary">
                      {mode.description}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : activeJudge && activeScoreInfo ? (
          <>
            <p className="mt-4 max-w-[68ch] text-sm leading-relaxed text-ink-secondary">
              <strong className="font-semibold text-ink">
                {activeJudge.name} ({activeJudge.lensTitle}):
              </strong>{" "}
              {activeJudge.bio}
            </p>

            {/* 3 Reference Anchor Cards */}
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
              {anchorLevels.map((anchor) => {
                const band = getScoreBand(anchor.score);
                const scoreColor =
                  band === "strong"
                    ? "text-pitch"
                    : band === "partial"
                      ? "text-amber-ref"
                      : "text-red-ref";

                return (
                  <div
                    key={anchor.score}
                    className="flex flex-col justify-between rounded-lg border border-line bg-surface p-6"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
                        <span
                          className={`font-display text-5xl font-bold leading-none tabular-nums ${scoreColor}`}
                        >
                          {anchor.score}
                        </span>
                        <span className="text-xs font-medium text-ink-muted">
                          Reference anchor
                        </span>
                      </div>
                      <h3 className="mt-4 text-lg font-semibold text-ink">
                        {anchor.label}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                        {anchor.summary}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Interactive 1-10 Explorer */}
            <div className="mt-6 rounded-lg border border-line bg-surface p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h3 className="text-base font-semibold text-ink">
                    Explore {activeJudge.name}&apos;s 1–10 scale
                  </h3>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Select any whole number to see how this judge calibrates
                    scores between reference levels.
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label={`${activeJudge.name} score selector`}
                  className="grid grid-cols-5 gap-1.5 sm:grid-cols-10"
                >
                  {activeJudge.rubricLevels.map((level) => {
                    const isSelected = level.score === selectedScore;
                    return (
                      <button
                        key={level.score}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setSelectedScore(level.score)}
                        className={`flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border font-mono text-sm font-semibold tabular-nums transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch ${
                          isSelected
                            ? toneForScore(level.score)
                            : "border-line bg-canvas text-ink-secondary hover:bg-surface-muted hover:text-ink"
                        }`}
                      >
                        {level.score}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                role="tabpanel"
                className="mt-6 flex flex-col gap-2 border-t border-line pt-5 sm:flex-row sm:items-baseline sm:gap-5"
              >
                <div className="shrink-0 font-display text-3xl font-bold tabular-nums text-ink">
                  {activeScoreInfo.score} / 10
                </div>
                <div>
                  <p className="text-base font-semibold text-ink">
                    {activeScoreInfo.label}
                    {activeScoreInfo.isAnchor ? " · Reference level" : ""}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                    {activeScoreInfo.summary}
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
