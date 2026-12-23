import { useMemo, useState } from "react";
import { ArrowUpRight, Trash2 } from "lucide-react";
import { getScoreBand } from "../data/rubric";
import type { PanelEvaluationResult, ScoreBand } from "../types/verdict";

interface HistorySectionProps {
  items: PanelEvaluationResult[];
  activeId: string | null;
  onSelect: (item: PanelEvaluationResult) => void;
  onClear: () => void;
}

type FilterOption = "all" | ScoreBand;

export function HistorySection({
  items,
  activeId,
  onSelect,
  onClear,
}: HistorySectionProps) {
  const [filter, setFilter] = useState<FilterOption>("all");

  const filteredItems = useMemo(() => {
    if (filter === "all") return items;
    return items.filter(
      (item) => getScoreBand(item.finalVerdict.score) === filter
    );
  }, [items, filter]);

  const filterButtons: { id: FilterOption; label: string }[] = [
    { id: "all", label: "All" },
    { id: "strong", label: "Strong (8–10)" },
    { id: "partial", label: "Partial (5–7)" },
    { id: "low", label: "Low (1–4)" },
  ];

  return (
    <section
      id="history"
      aria-labelledby="history-heading"
      className="border-t border-line py-14 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1180px] px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-ink-muted">
              Recent Panel Evaluations
            </p>
            <h2
              id="history-heading"
              className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl"
            >
              Past verdicts
            </h2>
          </div>

          {items.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <div
                role="tablist"
                aria-label="Filter verdicts by final score tier"
                className="flex flex-wrap items-center gap-1 rounded-md border border-line bg-surface p-1"
              >
                {filterButtons.map((btn) => {
                  const isActive = filter === btn.id;
                  return (
                    <button
                      key={btn.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setFilter(btn.id)}
                      className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch ${
                        isActive
                          ? "bg-canvas text-ink"
                          : "text-ink-secondary hover:text-ink"
                      }`}
                    >
                      {btn.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={onClear}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-red-ref whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear history
              </button>
            </div>
          )}
        </div>

        {items.length === 0 ? (
          <div className="mt-8 rounded-lg border border-line bg-surface px-6 py-10 text-center">
            <p className="text-base font-medium text-ink">
              No panel verdicts yet
            </p>
            <p className="mt-1 text-sm text-ink-secondary">
              Submit a soccer opinion above to compare how The Mario, The
              Analyst, and The Supporter score it together.
            </p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="mt-8 rounded-lg border border-line bg-surface px-6 py-8 text-center">
            <p className="text-sm text-ink-secondary">
              No panel verdicts match that score filter yet.
            </p>
          </div>
        ) : (
          <div className="mt-8 overflow-hidden rounded-lg border border-line bg-surface">
            <ul className="divide-y divide-line">
              {filteredItems.map((item) => {
                const band = getScoreBand(item.finalVerdict.score);
                const scoreColor =
                  band === "strong"
                    ? "text-pitch"
                    : band === "partial"
                      ? "text-amber-ref"
                      : "text-red-ref";
                const isSelected = item.id === activeId;

                const mario = item.judges.find((j) => j.id === "mario")?.score;
                const analyst = item.judges.find((j) => j.id === "analyst")?.score;
                const supporter = item.judges.find((j) => j.id === "supporter")?.score;

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelect(item)}
                      className={`flex w-full flex-col gap-3 px-6 py-5 text-left transition-colors sm:flex-row sm:items-center sm:justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pitch ${
                        isSelected
                          ? "bg-pitch-soft/45"
                          : "hover:bg-canvas/80"
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-5">
                        <div className="w-14 shrink-0 text-left">
                          <span
                            className={`font-display text-4xl font-bold leading-none tabular-nums ${scoreColor}`}
                          >
                            {item.finalVerdict.score}
                          </span>
                          <span className="ml-0.5 font-mono text-xs text-ink-muted tabular-nums">
                            /10
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-sm font-medium text-ink">
                            &ldquo;{item.opinion}&rdquo;
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted tabular-nums">
                            <span className={scoreColor}>
                              {item.finalVerdict.consensus}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>Mario {mario}</span>
                            <span aria-hidden="true">·</span>
                            <span>Analyst {analyst}</span>
                            <span aria-hidden="true">·</span>
                            <span>Supporter {supporter}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {new Date(item.evaluatedAt).toLocaleString([], {
                                month: "short",
                                day: "numeric",
                                hour: "numeric",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                        </div>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-pitch whitespace-nowrap">
                        View verdict
                        <ArrowUpRight
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
