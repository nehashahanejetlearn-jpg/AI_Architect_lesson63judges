import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { AlertCircle, Send } from "lucide-react";
import { Header } from "./components/Header";
import { HistorySection } from "./components/HistorySection";
import { RubricSection } from "./components/RubricSection";
import { VerdictCard } from "./components/VerdictCard";
import {
  JUDGE_PROFILES,
  SAMPLE_OPINIONS,
  STADIUM_BANNER_URL,
} from "./data/rubric";
import type {
  FinalPanelVerdict,
  JudgeVerdict,
  PanelEvaluationResult,
} from "./types/verdict";

const STORAGE_KEY = "marios-verdict-panel-history-v2";
const MAX_OPINION_LENGTH = 1500;
const EMPTY_MESSAGE = "Please enter your soccer opinion before submitting.";

function loadStoredHistory(): PanelEvaluationResult[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is PanelEvaluationResult =>
        Boolean(item) &&
        typeof item.id === "string" &&
        typeof item.opinion === "string" &&
        typeof item.evaluatedAt === "string" &&
        Array.isArray(item.judges) &&
        item.judges.length === 3 &&
        Boolean(item.finalVerdict) &&
        typeof item.finalVerdict.score === "number"
    );
  } catch {
    return [];
  }
}

function RosterPortrait({
  src,
  alt,
  initials,
}: {
  src: string;
  alt: string;
  initials: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-pitch-soft font-display text-3xl font-bold text-pitch">
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover object-top"
    />
  );
}

export default function App() {
  const [opinion, setOpinion] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeEvaluation, setActiveEvaluation] =
    useState<PanelEvaluationResult | null>(null);
  const [history, setHistory] = useState<PanelEvaluationResult[]>(() =>
    loadStoredHistory()
  );
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(history.slice(0, 25))
      );
    } catch {
      // Ignore storage quota issues gracefully.
    }
  }, [history]);

  const focusSubmissionBox = () => {
    const el = document.getElementById("judge");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 180);
  };

  const evaluateOpinion = async (rawInput: string) => {
    const trimmed = rawInput.trim();
    setApiError(null);

    if (!trimmed) {
      setValidationError(EMPTY_MESSAGE);
      textareaRef.current?.focus();
      return;
    }

    if (trimmed.length > MAX_OPINION_LENGTH) {
      setValidationError(
        `Please keep your soccer opinion under ${MAX_OPINION_LENGTH} characters.`
      );
      return;
    }

    setValidationError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opinion: trimmed }),
      });

      const data = (await response.json().catch(() => null)) as {
        opinion?: string;
        evaluatedAt?: string;
        judges?: JudgeVerdict[];
        finalVerdict?: FinalPanelVerdict;
        error?: string;
        code?: string;
      } | null;

      if (!response.ok) {
        if (data?.code === "EMPTY_OPINION") {
          setValidationError(data.error || EMPTY_MESSAGE);
          return;
        }
        setApiError(
          data?.error ||
            "The judging panel ran into an error while evaluating your opinion. Please try again."
        );
        return;
      }

      if (
        !data ||
        !Array.isArray(data.judges) ||
        data.judges.length !== 3 ||
        !data.finalVerdict ||
        typeof data.finalVerdict.score !== "number"
      ) {
        setApiError(
          "Received an unexpected panel response format from the server. Please try again."
        );
        return;
      }

      const evaluation: PanelEvaluationResult = {
        id:
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        opinion: data.opinion || trimmed,
        evaluatedAt: data.evaluatedAt || new Date().toISOString(),
        judges: data.judges,
        finalVerdict: data.finalVerdict,
      };

      setActiveEvaluation(evaluation);
      setHistory((prev) => [evaluation, ...prev.slice(0, 24)]);
    } catch {
      setApiError(
        "Could not reach the server. Check your connection and try submitting again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void evaluateOpinion(opinion);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      (event.metaKey || event.ctrlKey) &&
      event.key === "Enter" &&
      !isLoading
    ) {
      event.preventDefault();
      void evaluateOpinion(opinion);
    }
  };

  const handleUseSample = (text: string) => {
    setOpinion(text);
    setValidationError(null);
    setApiError(null);
    textareaRef.current?.focus();
  };

  const handleClearInput = () => {
    setOpinion("");
    setValidationError(null);
    setApiError(null);
    textareaRef.current?.focus();
  };

  const handleSelectHistory = (item: PanelEvaluationResult) => {
    setActiveEvaluation(item);
    setApiError(null);
    setValidationError(null);
    const resultsEl = document.getElementById("verdicts");
    resultsEl?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleClearHistory = () => {
    setHistory([]);
    setActiveEvaluation(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  return (
    <div id="top" className="min-h-screen bg-canvas text-ink">
      <Header onNewOpinion={focusSubmissionBox} />

      <main>
        {/* Editorial Press Box Hero + Three-Judge Roster */}
        <section className="mx-auto max-w-[1180px] px-6 pt-8 pb-8">
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            {/* Stadium backdrop */}
            <div className="relative flex min-h-[280px] flex-col justify-end overflow-hidden rounded-lg border border-line bg-ink lg:col-span-6 lg:min-h-[340px]">
              {!heroImgFailed ? (
                <img
                  src={STADIUM_BANNER_URL}
                  alt="Football stadium pitch viewed from the commentator press box"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover object-center"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-br from-[#0f3d2a] via-[#13261d] to-[#0a1410]"
                />
              )}

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15"
              />

              <div className="relative z-10 p-6 sm:p-8">
                <p className="text-xs font-semibold text-white/85">
                  Three-Judge Panel · Argument, Tactics &amp; Debate
                </p>
                <h1 className="mt-2 max-w-[17ch] font-display text-4xl font-bold leading-[1.02] tracking-tight text-white sm:text-5xl">
                  One soccer take. Three judges. One verdict.
                </h1>
                <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-white/85 sm:text-base">
                  Every opinion is judged independently by The Mario, The
                  Analyst, and The Supporter — each using their own rubric and
                  scoring strictly the argument, never the person.
                </p>
              </div>
            </div>

            {/* Three-judge panel roster */}
            <div className="flex flex-col justify-between rounded-lg border border-line bg-surface p-6 lg:col-span-6">
              <div>
                <p className="text-xs font-semibold text-ink-muted">
                  Meet the Panel
                </p>
                <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink">
                  Three distinct perspectives
                </h2>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {JUDGE_PROFILES.map((judge) => (
                  <div
                    key={judge.id}
                    className="flex flex-col overflow-hidden rounded-md border border-line bg-canvas"
                  >
                    <div className="h-32 w-full overflow-hidden bg-surface-muted">
                      <RosterPortrait
                        src={judge.avatarUrl}
                        alt={judge.name}
                        initials={judge.initials}
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-3.5">
                      <h3 className="font-display text-xl font-bold leading-tight text-ink">
                        {judge.name}
                      </h3>
                      <p className="mt-0.5 text-[11px] font-semibold text-pitch">
                        {judge.lensTitle}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                        {judge.bio}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Submission Desk */}
        <section
          id="judge"
          aria-labelledby="judge-heading"
          className="mx-auto max-w-[1180px] px-6 pb-8 scroll-mt-20"
        >
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-lg border border-line bg-surface p-6 sm:p-8"
          >
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
              <div>
                <label
                  htmlFor="soccer-opinion"
                  className="font-display text-3xl font-bold tracking-tight text-ink"
                >
                  <span id="judge-heading">Your soccer opinion</span>
                </label>
                <p className="mt-1 text-sm text-ink-secondary">
                  Submit once to get three independent 1–10 scores, three
                  two-sentence explanations, and a combined final verdict.
                </p>
              </div>
              <span
                className={`font-mono text-xs tabular-nums shrink-0 ${
                  opinion.length > MAX_OPINION_LENGTH
                    ? "text-red-ref"
                    : "text-ink-muted"
                }`}
              >
                {opinion.length} / {MAX_OPINION_LENGTH}
              </span>
            </div>

            <textarea
              ref={textareaRef}
              id="soccer-opinion"
              name="opinion"
              rows={4}
              value={opinion}
              onChange={(e) => {
                setOpinion(e.target.value);
                if (validationError) setValidationError(null);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Example: High-pressing teams win more trophies because they win the ball close to goal and disrupt rival buildup..."
              aria-invalid={Boolean(validationError)}
              aria-describedby={
                validationError ? "opinion-error" : "opinion-hint"
              }
              className={`mt-4 w-full resize-y rounded-md border bg-canvas p-4 text-base leading-relaxed text-ink placeholder:text-ink-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch ${
                validationError ? "border-red-ref" : "border-line"
              }`}
            />

            {validationError ? (
              <p
                id="opinion-error"
                role="alert"
                className="mt-2.5 inline-flex items-center gap-1.5 text-sm font-medium text-red-ref"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {validationError}
              </p>
            ) : (
              <p id="opinion-hint" className="mt-2.5 text-xs text-ink-muted">
                Press Ctrl+Enter (or Cmd+Enter) to submit to all three judges.
              </p>
            )}

            <div className="mt-5 flex flex-col gap-4 border-t border-line pt-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-semibold text-ink-muted">
                  Try an example
                </span>
                {SAMPLE_OPINIONS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleUseSample(sample.text)}
                    className="rounded-md border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-pitch/50 hover:bg-pitch-soft/50 hover:text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch"
                    title={sample.targetHint}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handleClearInput}
                  disabled={isLoading && !opinion}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-line bg-canvas px-4 py-2.5 text-sm font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch"
                >
                  Clear
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-pitch px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-pitch-hover disabled:cursor-not-allowed disabled:opacity-65 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                >
                  <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {isLoading ? "Judging panel…" : "Submit to panel"}
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* Verdict Results Section */}
        <section
          id="verdicts"
          aria-label="Panel verdict results"
          className="mx-auto max-w-[1180px] px-6 pb-14 scroll-mt-20"
        >
          <VerdictCard
            evaluation={activeEvaluation}
            isLoading={isLoading}
            error={apiError}
            onRetry={() => void evaluateOpinion(opinion)}
          />
        </section>

        <RubricSection />

        <HistorySection
          items={history}
          activeId={activeEvaluation?.id ?? null}
          onSelect={handleSelectHistory}
          onClear={handleClearHistory}
        />
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-[1180px] flex-col items-start justify-between gap-3 px-6 py-6 text-xs text-ink-muted sm:flex-row sm:items-center">
          <p>
            Mario&apos;s Verdict · Three-judge panel evaluating argument
            quality, tactics, and debate value.
          </p>
          <div className="flex items-center gap-5">
            <a
              href="#rubric"
              className="transition-colors hover:text-ink hover:underline underline-offset-4 whitespace-nowrap"
            >
              Rubrics
            </a>
            <a
              href="#top"
              className="transition-colors hover:text-ink hover:underline underline-offset-4 whitespace-nowrap"
            >
              Back to top
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
