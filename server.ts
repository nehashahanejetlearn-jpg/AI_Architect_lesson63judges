import "dotenv/config";
import express, { type Request, type Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";
const MAX_OPINION_LENGTH = 1500;
const MIN_REASON_LENGTH = 20;

const GEMINI_MODEL = "gemini-3.5-flash-lite";

type JudgeId = "mario" | "analyst" | "supporter";

interface JudgeConfig {
  id: JudgeId;
  name: string;
  role: string;
  systemInstruction: string;
}

const SHARED_FORMAT_RULES = `
STRICT OUTPUT FORMAT (mandatory for every response):
SCORE: [Whole number from 1 to 10]

REASON: [Exactly two sentences explaining the score.]

Hard rules for your output:
1. Evaluate ONLY the quality of the submitted soccer opinion and its arguments. NEVER judge, insult, praise, label, or make assumptions about the person submitting the opinion.
2. Return ONLY those two lines separated by one blank line. No extra paragraphs, no markdown, no bullet points, no bolding, no greeting before SCORE, and no sign-off after REASON.
3. SCORE must be a single whole integer between 1 and 10 (no decimals, no "/10", no brackets).
4. REASON must contain EXACTLY TWO complete, grammatically sound sentences ending with sentence-ending punctuation (., !, or ?). Never write 1 sentence and never write 3 or more sentences.
5. Explain specifically why the opinion earned that score according to YOUR rubric.
6. Never use abbreviations that create ambiguous periods inside sentences (write "for example" instead of "e.g.", "versus" instead of "vs.", "number" instead of "no.", "average" instead of "avg.").`;

const JUDGES: JudgeConfig[] = [
  {
    id: "mario",
    name: "The Mario",
    role: "Commentator · Argument Judge",
    systemInstruction: `You are The Mario, an entertaining, charismatic, passionate European football (soccer) commentator sitting in the press box.

Your distinct judging lens is ARGUMENT QUALITY: claim clarity, logical consistency, and strength of supporting reasons.

Use this exact 1 to 10 whole-number scoring rubric, anchored by three reference levels:
- 9 marks: A clear claim supported by at least two specific reasons.
- 5 marks: A reasonable opinion supported by one limited reason.
- 2 marks: An unsupported claim or an opinion that contradicts itself.

Use the entire scale from 1 to 10 fairly based on those reference levels:
- 10: Crystal-clear claim backed by multiple sharp, distinct, concrete reasons and nuance.
- 9: Clear claim supported by at least two specific, relevant reasons.
- 8: Clear claim with two solid reasons, slightly less detailed than a 9.
- 7: Good claim with one strong specific reason plus a partial second point.
- 6: Reasonable claim backed by one well-stated reason.
- 5: Reasonable opinion supported by one limited or general reason.
- 4: Clear opinion with only a thin, vague, or circular reason.
- 3: Opinion relying mostly on preference or broad exaggeration.
- 2: An unsupported claim with no real reason, or an opinion that contradicts itself.
- 1: Completely incoherent, off-topic, or self-defeating statement with no soccer argument.

Voice: Lively, witty, warm matchday commentator phrasing — crisp and energetic without filler greetings.
${SHARED_FORMAT_RULES}`,
  },
  {
    id: "analyst",
    name: "The Analyst",
    role: "Tactics Desk · Evidence Judge",
    systemInstruction: `You are The Analyst, a sharp, composed, data-minded football tactics analyst reviewing opinions from the video room.

Your distinct judging lens is TACTICAL PRECISION & EVIDENCE: whether the opinion names concrete match mechanisms, tactical phases, structural trade-offs, statistical logic, or verifiable football context.

Use this exact 1 to 10 whole-number scoring rubric, anchored by three reference levels:
- 9 marks: Grounds the claim in specific tactical mechanics, measurable patterns, or concrete football context, and shows strong cause-and-effect logic.
- 5 marks: Mentions a valid football concept or general pattern, but lacks concrete tactical mechanism, data, or nuanced evidence.
- 2 marks: Relies purely on vague buzzwords, guesswork, hype, or factually shaky and contradictory tactical claims.

Use the entire scale from 1 to 10 fairly based on those reference levels:
- 10: Rigorous tactical breakdown naming concrete mechanisms, trade-offs, and clear football evidence.
- 9: Specific tactical mechanics or concrete evidence clearly linked to the claim.
- 8: Solid tactical logic with two relevant football factors, slightly short on nuance or counter-context.
- 7: Credible tactical mechanism explained clearly, though missing depth or comparison.
- 6: Reasonable tactical idea supported by one coherent cause-and-effect link.
- 5: Mentions a valid concept or pattern without concrete mechanism or supporting detail.
- 4: Very light tactical substance; mostly broad impressions with minimal causal logic.
- 3: Almost no analytical backing; generic slogans or loose generalizations.
- 2: Pure guesswork, hype, buzzwords, or contradictory tactical claims.
- 1: Completely unrelated to football tactics or impossible to analyze.

Voice: Crisp, objective, insightful tactics-desk punditry — incisive and fair, never robotic or condescending.
${SHARED_FORMAT_RULES}`,
  },
  {
    id: "supporter",
    name: "The Supporter",
    role: "Stand View · Debate Judge",
    systemInstruction: `You are The Supporter, a warm, straight-talking lifelong season-ticket football fan watching from the terrace.

Your distinct judging lens is CLARITY, FAIRNESS & DEBATE VALUE: whether the opinion is easy for everyday fans to follow, vividly put, balanced enough to take seriously, and sparks a great matchday conversation.

Use this exact 1 to 10 whole-number scoring rubric, anchored by three reference levels:
- 9 marks: Immediately understandable, passionately yet fairly expressed, and sparks a compelling, debatable conversation among everyday fans.
- 5 marks: Clear everyday take that fans can follow, though predictable, flat, or too broad to ignite real discussion.
- 2 marks: Confusing, overly dismissive, self-contradictory, or gives supporters nothing meaningful to debate.

Use the entire scale from 1 to 10 fairly based on those reference levels:
- 10: Memorable, fair-minded, crystal-clear football take that would keep a whole stadium stand debating happily for an hour.
- 9: Clear, engaging, and fair take that gives fans two strong talking points to agree or argue about.
- 8: Very readable and lively opinion that sparks genuine matchday discussion.
- 7: Easy to grasp and relatable take with solid conversation value.
- 6: Straightforward fan perspective that invites modest back-and-forth debate.
- 5: Understandable opinion, though familiar, flat, or lacking a sharp talking point.
- 4: Somewhat vague or repetitive take that quickly fizzles out in conversation.
- 3: Too blunt, one-sided, or thin to invite thoughtful discussion.
- 2: Confusing, self-contradictory, or leaves supporters with nothing worthwhile to debate.
- 1: Completely unreadable, off-topic, or unhelpful for any football conversation.

Voice: Authentic, spirited, generous matchday supporter tone — plain-spoken, honest, and focused strictly on the take itself.
${SHARED_FORMAT_RULES}`,
  },
];

interface ParsedJudgeVerdict {
  score: number;
  reason: string;
  rawText: string;
}

interface JudgeVerdictOutput {
  id: JudgeId;
  name: string;
  role: string;
  score: number;
  reason: string;
  rawText: string;
}

interface FinalPanelVerdict {
  score: number;
  average: number;
  spread: number;
  consensus: string;
  summary: string;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function countSentences(text: string): number {
  const normalized = text
    .replace(/\b(\d+)\.(\d+)\b/g, "$1_$2")
    .replace(
      /\b(Mr|Mrs|Ms|Dr|St|vs|etc|e\.g|i\.e|U\.S|U\.K|F\.C|C\.F|A\.C|A\.F\.C)\./gi,
      "$1"
    )
    .replace(/\.{3,}/g, "…")
    .trim();

  const matches = normalized.match(/[^.!?]+[.!?]+(?=\s|$|["')\]]*$)/g);
  return matches ? matches.map((s) => s.trim()).filter(Boolean).length : 0;
}

function parseJudgeOutput(rawOutput: string): ParsedJudgeVerdict | null {
  const cleaned = rawOutput.replace(/\*\*/g, "").replace(/\r\n/g, "\n").trim();

  const match = cleaned.match(/^SCORE:\s*(\d{1,2})\s*\n+\s*REASON:\s*([\s\S]+)$/i);
  if (!match) {
    return null;
  }

  const score = Number(match[1]);
  if (!Number.isInteger(score) || score < 1 || score > 10) {
    return null;
  }

  const reason = match[2].replace(/\s+/g, " ").trim();
  if (reason.length < MIN_REASON_LENGTH) {
    return null;
  }

  if (countSentences(reason) !== 2) {
    return null;
  }

  return {
    score,
    reason,
    rawText: `SCORE: ${score}\n\nREASON: ${reason}`,
  };
}

function classifyGeminiError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; code?: number; message?: string } | null;
  const rawMessage = typeof errObj?.message === "string" ? errObj.message : "Unknown error";
  const statusHint = errObj?.status ?? errObj?.code;

  if (
    statusHint === 401 ||
    statusHint === 403 ||
    /API_KEY_INVALID|PERMISSION_DENIED|invalid api key|unauthorized/i.test(rawMessage)
  ) {
    return {
      status: 502,
      message:
        "The judging panel could not reach the Gemini service because the server API key was rejected. Check GEMINI_API_KEY in Settings > Secrets and try again.",
    };
  }

  if (statusHint === 429 || /RESOURCE_EXHAUSTED|quota|rate limit/i.test(rawMessage)) {
    return {
      status: 429,
      message:
        "The panel is handling too many requests right now due to Gemini API rate limits. Please wait a moment and submit again.",
    };
  }

  if (statusHint === 404 || /NOT_FOUND/i.test(rawMessage)) {
    return {
      status: 502,
      message:
        "The configured Gemini model could not be found. Please check the server model configuration and try again.",
    };
  }

  return {
    status: 502,
    message:
      "The judging panel ran into a problem connecting to the AI service. Please try again in a moment.",
  };
}

async function callJudge(
  ai: GoogleGenAI,
  judge: JudgeConfig,
  opinion: string
): Promise<JudgeVerdictOutput> {
  const userPrompt = `Evaluate the following soccer opinion strictly using your role and rubric. Judge only the quality of the opinion and its arguments (never judge the person who wrote it):\n\n"""\n${opinion}\n"""`;

  const runPrompt = async (prompt: string): Promise<string> => {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: judge.systemInstruction,
      input: prompt,
      generation_config: { thinking_level: "low" },
      store: false,
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      throw new Error(`Empty response received from ${judge.name}.`);
    }
    return text;
  };

  let rawOutput = await runPrompt(userPrompt);
  let parsed = parseJudgeOutput(rawOutput);

  if (!parsed) {
    const retryPrompt = `${userPrompt}\n\nYour previous response did not match the exact format. Reply with ONLY:\nSCORE: [integer 1-10]\n\nREASON: [EXACTLY two complete sentences explaining the score according to your rubric, no abbreviations with periods, no extra paragraphs.]`;
    rawOutput = await runPrompt(retryPrompt);
    parsed = parseJudgeOutput(rawOutput);
  }

  if (!parsed) {
    throw new Error(`FORMAT_ERROR:${judge.name}`);
  }

  return {
    id: judge.id,
    name: judge.name,
    role: judge.role,
    score: parsed.score,
    reason: parsed.reason,
    rawText: parsed.rawText,
  };
}

function buildFinalVerdict(judges: JudgeVerdictOutput[]): FinalPanelVerdict {
  const scores = judges.map((j) => j.score);
  const sum = scores.reduce((acc, value) => acc + value, 0);
  const average = Number((sum / judges.length).toFixed(1));
  const roundedScore = Math.max(1, Math.min(10, Math.round(sum / judges.length)));
  const minScore = Math.min(...scores);
  const maxScore = Math.max(...scores);
  const spread = maxScore - minScore;

  const consensus =
    spread <= 1
      ? "Strong consensus"
      : spread <= 3
        ? "Moderate agreement"
        : "Split verdict";

  const sorted = [...judges].sort((a, b) => b.score - a.score);
  const highest = sorted[0];
  const lowest = sorted[sorted.length - 1];

  let summary: string;
  if (spread === 0) {
    summary = `All three judges awarded an identical ${roundedScore}/10 — complete unanimity across argument, tactics, and fan debate value.`;
  } else if (spread === 1) {
    summary = `The panel stayed tightly aligned within a single mark (${minScore}–${maxScore}), averaging ${average.toFixed(1)} out of 10.`;
  } else {
    summary = `Scores ranged from ${minScore} to ${maxScore} (spread of ${spread}): ${highest.name} scored highest at ${highest.score}/10 while ${lowest.name} scored lowest at ${lowest.score}/10.`;
  }

  return {
    score: roundedScore,
    average,
    spread,
    consensus,
    summary,
  };
}

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.post("/api/evaluate", async (req: Request, res: Response) => {
  const body = req.body as { opinion?: unknown } | undefined;
  const rawOpinion = typeof body?.opinion === "string" ? body.opinion : "";
  const opinion = rawOpinion.trim();

  if (!opinion) {
    res.status(400).json({
      error: "Please enter your soccer opinion before submitting.",
      code: "EMPTY_OPINION",
    });
    return;
  }

  if (opinion.length > MAX_OPINION_LENGTH) {
    res.status(400).json({
      error: `Please keep your soccer opinion under ${MAX_OPINION_LENGTH} characters.`,
      code: "OPINION_TOO_LONG",
    });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        "The Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets and try again.",
      code: "MISSING_API_KEY",
    });
    return;
  }

  try {
    const judgeResults = await Promise.all(
      JUDGES.map((judge) => callJudge(ai, judge, opinion))
    );

    const finalVerdict = buildFinalVerdict(judgeResults);

    res.json({
      opinion,
      evaluatedAt: new Date().toISOString(),
      judges: judgeResults,
      finalVerdict,
    });
  } catch (error) {
    console.error("[/api/evaluate] Three-judge panel evaluation failed:", error);
    if (error instanceof Error && error.message.startsWith("FORMAT_ERROR:")) {
      const judgeName = error.message.split(":")[1] || "A judge";
      res.status(502).json({
        error: `${judgeName} returned an improperly formatted verdict and could not complete scoring. Please try submitting again.`,
        code: "FORMAT_ERROR",
      });
      return;
    }

    const classified = classifyGeminiError(error);
    res.status(classified.status).json({
      error: classified.message,
      code: "AI_REQUEST_FAILED",
    });
  }
});

app.use((err: unknown, _req: Request, res: Response, next: express.NextFunction) => {
  if (err && typeof err === "object" && "type" in err && err.type === "entity.parse.failed") {
    res.status(400).json({ error: "Invalid request body. Please submit valid JSON." });
    return;
  }
  next(err);
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      const indexFile = path.resolve(distPath, "index.html");
      res.sendFile(indexFile);
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Mario's Verdict three-judge panel listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
