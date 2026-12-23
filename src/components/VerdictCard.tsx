import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  Check,
  Copy,
  Loader2,
  Scale,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import {
  computeWeightedVerdict,
  getScoreBand,
  getScoreBandLabel,
  JUDGE_PROFILE_MAP,
  JUDGE_PROFILES,
  WEIGHTING_MODES,
} from "../data/rubric";
import type {
  JudgeId,
  JudgeVerdict,
  PanelEvaluationResult,
  WeightingModeId,
} from "../types/verdict";

interface VerdictCardProps {
  evaluation: PanelEvaluationResult | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

const SCALE_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const ANCHORS = new Set([2, 5, 9]);

function JudgeAvatar({ id }: { id: JudgeId }) {
  const [failed, setFailed] = useState(false);
  const profile = JUDGE_PROFILE_MAP[id];

  if (failed) {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-line bg-pitch-soft text-pitch font-display text-xl font-bold">
        {profile.initials}
      </div>
    );
  }

  return (
    <img
      src={profile.avatarUrl}
      alt={profile.name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-12 w-12 shrink-0 rounded-md border border-line object-cover object-top"
    />
  );
}

function getTone(score: number) {
  const band = getScoreBand(score);
  if (band === "strong") {
    return {
      text: "text-pitch",
      surface: "bg-pitch-soft",
      activeBar: "bg-pitch text-white",
      border: "border-pitch/25",
      Icon: Award,
    };
  }
  if (band === "partial") {
    return {
      text: "text-amber-ref",
      surface: "bg-amber-soft",
      activeBar: "bg-amber-ref text-white",
      border: "border-amber-ref/25",
      Icon: TrendingUp,
    };
  }
  return {
    text: "text-red-ref",
    surface: "bg-red-soft",
    activeBar: "bg-red-ref text-white",
    border: "border-red-ref/25",
    Icon: ShieldAlert,
  };
}

function SingleJudgeCard({ verdict }: { verdict: JudgeVerdict }) {
  const [copied, setCopied] = useState(false);
  const tone = getTone(verdict.score);
  const profile = JUDGE_PROFILE_MAP[verdict.id];
  const BandIcon = tone.Icon;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${verdict.name}\n\n${verdict.rawText}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className="flex h-full flex-col justify-between rounded-lg border border-line bg-surface p-6">
      <div>
        <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
          <div className="flex min-w-0 items-center gap-3">
            <JudgeAvatar id={verdict.id} />
            <div className="min-w-0">
              <h4 className="font-display text-2xl font-bold leading-tight tracking-tight text-ink truncate">
                {verdict.name}
              </h4>
              <p className="text-xs font-medium text-ink-muted truncate">
                {profile.lensTitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            aria-label={`Copy ${verdict.name}'s verdict`}
            className="inline-flex min-h-[32px] items-center gap-1 rounded border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-pitch" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>

        <div className="mt-5 flex items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-wider text-ink-muted">
              SCORE:
            </p>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span
                className={`font-display text-5xl font-bold leading-none tabular-nums ${tone.text}`}
              >
                {verdict.score}
              </span>
              <span className="font-mono text-sm font-medium text-ink-muted tabular-nums">
                / 10
              </span>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1 text-xs font-semibold ${tone.text} whitespace-nowrap`}
          >
            <BandIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {getScoreBandLabel(verdict.score)}
          </span>
        </div>

        {/* Compact 1-10 progress bar */}
        <div
          className="mt-4 grid grid-cols-10 gap-1"
          aria-hidden="true"
        >
          {SCALE_NUMBERS.map((num) => (
            <div
              key={num}
              className={`h-2 rounded-xs ${
                num <= verdict.score
                  ? num === verdict.score
                    ? tone.activeBar
                    : tone.surface
                  : "bg-canvas border border-line/70"
              }`}
            />
          ))}
        </div>

        <div className="mt-5 rounded-md border border-line bg-canvas/70 p-4">
          <p className="font-mono text-[11px] font-semibold tracking-wider text-ink">
            REASON:
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink">
            {verdict.reason}
          </p>
        </div>
      </div>

      <p className="mt-4 border-t border-line pt-3 text-xs text-ink-muted">
        Rubric lens · {profile.role}
      </p>
    </article>
  );
}

export function VerdictCard({
  evaluation,
  isLoading,
  error,
  onRetry,
}: VerdictCardProps) {
  const [weightingId, setWeightingId] = useState<WeightingModeId>("equal");
  const [copiedAll, setCopiedAll] = useState(false);

  const activeMode =
    WEIGHTING_MODES.find((m) => m.id === weightingId) ?? WEIGHTING_MODES[0];

  const combined = useMemo(() => {
    if (!evaluation) return null;
    return computeWeightedVerdict(evaluation.judges, activeMode);
  }, [evaluation, activeMode]);

  const handleCopyAll = async () => {
    if (!evaluation || !combined) return;
    const summaryBlock = [
      `FINAL PANEL SCORE: ${combined.roundedScore} / 10 (Average: ${combined.exactAverage.toFixed(1)}, ${activeMode.label})`,
      `CONSENSUS: ${combined.consensus} (Range: ${combined.minScore}–${combined.maxScore})`,
      "",
      ...evaluation.judges.map((j) => `${j.name} (${j.role})\n${j.rawText}`),
    ].join("\n\n");

    try {
      await navigator.clipboard.writeText(summaryBlock);
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      setCopiedAll(false);
    }
  };

  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-lg border border-line bg-surface p-6 sm:p-8"
      >
        <div className="flex flex-col items-center justify-center gap-4 py-8 text-center">
          <Loader2
            className="h-8 w-8 animate-spin text-pitch"
            aria-hidden="true"
          />
          <div>
            <h3 className="font-display text-3xl font-bold tracking-tight text-ink">
              All three judges are deliberating
            </h3>
            <p className="mt-1 max-w-lg text-sm text-ink-secondary">
              The Mario, The Analyst, and The Supporter are each scoring your
              argument independently using their own rubric before combining
              their marks.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-line pt-6 md:grid-cols-3">
          {JUDGE_PROFILES.map((profile) => (
            <div
              key={profile.id}
              className="flex items-center gap-3 rounded-md border border-line bg-canvas p-4"
            >
              <JudgeAvatar id={profile.id} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink truncate">
                  {profile.name}
                </p>
                <p className="text-xs text-ink-muted truncate">
                  Checking {profile.lensTitle.toLowerCase()}…
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-ref/30 bg-surface p-6 sm:p-8"
      >
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-red-ref">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            Panel evaluation error
          </div>
          <h3 className="font-display text-3xl font-bold tracking-tight text-ink">
            Could not complete the panel verdict
          </h3>
          <p className="max-w-[68ch] text-base leading-relaxed text-ink-secondary">
            {error}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
          <span className="text-xs text-ink-muted">
            Your submitted soccer opinion is still in the box above.
          </span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[40px] items-center rounded-md border border-line bg-canvas px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!evaluation || !combined) {
    return (
      <div className="rounded-lg border border-line bg-surface p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-ink-muted">
              Three-Judge Verdict Board
            </p>
            <h3 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink">
              Waiting for kickoff
            </h3>
          </div>
          <p className="max-w-[44ch] text-sm text-ink-secondary">
            Submit a soccer opinion above. Each judge scores independently from
            1 to 10 with exactly two sentences, then the panel combines all
            three scores into one final verdict.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {JUDGE_PROFILES.map((profile) => (
            <div
              key={profile.id}
              className="rounded-md border border-line bg-canvas p-5"
            >
              <div className="flex items-center gap-3">
                <JudgeAvatar id={profile.id} />
                <div>
                  <p className="font-display text-xl font-bold leading-tight text-ink">
                    {profile.name}
                  </p>
                  <p className="text-xs text-ink-muted">{profile.lensTitle}</p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-ink-secondary">
                {profile.bio}
              </p>
              <div className="mt-4 border-t border-line pt-3 font-mono text-[11px] text-ink-muted">
                SCORE: [1–10] · REASON: [2 sentences]
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const finalTone = getTone(combined.roundedScore);
  const FinalIcon = finalTone.Icon;
  const formattedTime = new Date(evaluation.evaluatedAt).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div aria-live="polite" className="space-y-6">
      {/* Combined Final Panel Verdict */}
      <article className="rounded-lg border border-line bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
          <div>
            <div
              className={`inline-flex items-center gap-1.5 text-sm font-semibold ${finalTone.text}`}
            >
              <FinalIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{combined.consensus}</span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
              <span>Final Three-Judge Verdict</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Range {combined.minScore}–{combined.maxScore}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Spread {combined.spread}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formattedTime}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch"
          >
            {copiedAll ? (
              <>
                <Check className="h-3.5 w-3.5 text-pitch" aria-hidden="true" />
                Copied panel
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy full verdict
              </>
            )}
          </button>
        </div>

        {/* Final Score + 1-10 Scale */}
        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-end gap-8">
            <div>
              <p className="font-mono text-xs font-semibold tracking-wider text-ink-muted">
                FINAL SCORE:
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span
                  className={`font-display text-7xl font-bold leading-none tabular-nums ${finalTone.text}`}
                >
                  {combined.roundedScore}
                </span>
                <span className="font-mono text-lg font-medium text-ink-muted tabular-nums">
                  / 10
                </span>
              </div>
            </div>

            <div className="border-l border-line pl-6">
              <p className="text-xs font-medium text-ink-muted">
                Exact weighted average
              </p>
              <p className="mt-1 font-display text-4xl font-bold leading-none tabular-nums text-ink">
                {combined.exactAverage.toFixed(1)}
              </p>
              <p className="mt-1.5 font-mono text-xs text-ink-secondary tabular-nums">
                {combined.formulaText}
              </p>
            </div>
          </div>

          <div className="w-full lg:max-w-[360px]">
            <div
              className="grid grid-cols-10 gap-1"
              aria-label={`Final panel score ${combined.roundedScore} out of 10`}
            >
              {SCALE_NUMBERS.map((num) => {
                const isSelected = num === combined.roundedScore;
                const isFilled = num < combined.roundedScore;
                const isAnchor = ANCHORS.has(num);

                return (
                  <div key={num} className="flex flex-col items-center gap-1">
                    <div
                      className={`flex h-9 w-full items-center justify-center rounded font-mono text-xs font-semibold tabular-nums transition-colors ${
                        isSelected
                          ? finalTone.activeBar
                          : isFilled
                            ? `${finalTone.surface} ${finalTone.text}`
                            : "border border-line/80 bg-canvas text-ink-muted"
                      }`}
                    >
                      {num}
                    </div>
                    <span className="h-3 text-[10px] font-medium text-ink-muted">
                      {isAnchor ? "Ref" : ""}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Verdict summary & interactive weighting mode */}
        <div className="mt-6 flex flex-col gap-4 rounded-md border border-line bg-canvas p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-[58ch]">
            <p className="text-xs font-semibold text-ink-muted">
              Combine method · {activeMode.label}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-ink">
              {evaluation.finalVerdict.summary}{" "}
              <span className="text-ink-secondary">{activeMode.description}</span>
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Panel score weighting mode"
            className="flex flex-wrap items-center gap-1 rounded-md border border-line bg-surface p-1 shrink-0"
          >
            {WEIGHTING_MODES.map((mode) => {
              const isActive = mode.id === weightingId;
              return (
                <button
                  key={mode.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setWeightingId(mode.id)}
                  className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch ${
                    isActive
                      ? "bg-pitch text-white"
                      : "text-ink-secondary hover:bg-canvas hover:text-ink"
                  }`}
                >
                  {mode.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Evaluated quote */}
        <div className="mt-5 border-t border-line pt-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <Scale className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Evaluated soccer opinion</span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
            &ldquo;{evaluation.opinion}&rdquo;
          </p>
        </div>
      </article>

      {/* Three Individual Judge Evaluations */}
      <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-3">
        {evaluation.judges.map((judge) => (
          <SingleJudgeCard key={judge.id} verdict={judge} />
        ))}
      </div>
    </div>
  );
}
