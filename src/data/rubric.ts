import type {
  JudgeId,
  JudgeProfile,
  JudgeVerdict,
  SampleOpinion,
  ScoreBand,
  WeightingMode,
} from "../types/verdict";

export const STADIUM_BANNER_URL =
  "/src/assets/images/stadium_press_box_1798006676341.jpg";

export const JUDGE_PROFILES: JudgeProfile[] = [
  {
    id: "mario",
    name: "The Mario",
    role: "Commentator · Argument Judge",
    lensTitle: "Argument quality",
    bio: "Judges claim clarity, logical consistency, and how specifically each supporting reason backs up the main take.",
    avatarUrl: "/src/assets/images/mario_commentator_portrait_1798006675198.jpg",
    initials: "M",
    rubricLevels: [
      {
        score: 1,
        label: "No valid argument",
        summary:
          "Completely incoherent, off-topic, or self-defeating text with no usable soccer claim or reasoning.",
        isAnchor: false,
      },
      {
        score: 2,
        label: "Unsupported or contradictory",
        summary:
          "An unsupported claim with no real reason behind it, or an opinion that contradicts itself.",
        isAnchor: true,
      },
      {
        score: 3,
        label: "Bare assertion",
        summary:
          "A recognizable soccer opinion relying mainly on broad exaggeration or personal preference.",
        isAnchor: false,
      },
      {
        score: 4,
        label: "Very thin backing",
        summary:
          "A clear claim paired with a vague, circular, or barely connected reason that does little work.",
        isAnchor: false,
      },
      {
        score: 5,
        label: "One limited reason",
        summary: "A reasonable opinion supported by one limited or general reason.",
        isAnchor: true,
      },
      {
        score: 6,
        label: "One solid reason",
        summary:
          "A reasonable claim backed by one clear, relevant reason, though missing a second supporting point.",
        isAnchor: false,
      },
      {
        score: 7,
        label: "Developing case",
        summary:
          "A clear claim backed by one strong specific reason plus a partial second point.",
        isAnchor: false,
      },
      {
        score: 8,
        label: "Two solid reasons",
        summary:
          "A clear claim supported by two relevant reasons, slightly less detailed than a 9.",
        isAnchor: false,
      },
      {
        score: 9,
        label: "Two specific reasons",
        summary: "A clear claim supported by at least two specific reasons.",
        isAnchor: true,
      },
      {
        score: 10,
        label: "Compelling complete case",
        summary:
          "A sharp, unambiguous claim backed by multiple distinct, concrete football reasons and nuance.",
        isAnchor: false,
      },
    ],
  },
  {
    id: "analyst",
    name: "The Analyst",
    role: "Tactics Desk · Evidence Judge",
    lensTitle: "Tactics & evidence",
    bio: "Judges concrete match mechanisms, cause-and-effect reasoning, structural trade-offs, and football evidence.",
    avatarUrl: "/src/assets/images/analyst_pundit_portrait_1798008565448.jpg",
    initials: "A",
    rubricLevels: [
      {
        score: 1,
        label: "No analytical content",
        summary:
          "Completely unrelated to football tactics or impossible to evaluate with match evidence.",
        isAnchor: false,
      },
      {
        score: 2,
        label: "Buzzwords or shaky claims",
        summary:
          "Relies purely on vague buzzwords, guesswork, hype, or factually shaky and contradictory tactical claims.",
        isAnchor: true,
      },
      {
        score: 3,
        label: "Generic slogans",
        summary:
          "Almost no analytical backing; relies on loose football clichés without concrete mechanics.",
        isAnchor: false,
      },
      {
        score: 4,
        label: "Light tactical substance",
        summary:
          "Offers broad impressions of the game with minimal cause-and-effect reasoning.",
        isAnchor: false,
      },
      {
        score: 5,
        label: "General concept only",
        summary:
          "Mentions a valid football concept or general pattern, but lacks concrete tactical mechanism or evidence.",
        isAnchor: true,
      },
      {
        score: 6,
        label: "Single causal link",
        summary:
          "Reasonable tactical idea backed by one coherent cause-and-effect explanation.",
        isAnchor: false,
      },
      {
        score: 7,
        label: "Credible mechanism",
        summary:
          "Explains a realistic match phase or tactical mechanism clearly, though missing depth or counter-context.",
        isAnchor: false,
      },
      {
        score: 8,
        label: "Strong tactical logic",
        summary:
          "Solid analytical case linking two concrete football factors, slightly short on nuance.",
        isAnchor: false,
      },
      {
        score: 9,
        label: "Concrete tactical proof",
        summary:
          "Grounds the claim in specific tactical mechanics, measurable patterns, or concrete football context.",
        isAnchor: true,
      },
      {
        score: 10,
        label: "Masterclass breakdown",
        summary:
          "Rigorous tactical analysis naming concrete mechanisms, trade-offs, and clear match evidence.",
        isAnchor: false,
      },
    ],
  },
  {
    id: "supporter",
    name: "The Supporter",
    role: "Stand View · Debate Judge",
    lensTitle: "Clarity & debate value",
    bio: "Judges how readable, fair-minded, and lively the opinion feels to everyday fans — and whether it sparks great debate.",
    avatarUrl: "/src/assets/images/supporter_fan_portrait_1798008565310.jpg",
    initials: "S",
    rubricLevels: [
      {
        score: 1,
        label: "Unreadable or off-topic",
        summary:
          "Confusing or unrelated statement that adds nothing to any football conversation.",
        isAnchor: false,
      },
      {
        score: 2,
        label: "No debate value",
        summary:
          "Confusing, overly dismissive, self-contradictory, or gives supporters nothing meaningful to debate.",
        isAnchor: true,
      },
      {
        score: 3,
        label: "Too blunt or thin",
        summary:
          "Overly one-sided or bare opinion that leaves little room for thoughtful fan discussion.",
        isAnchor: false,
      },
      {
        score: 4,
        label: "Fizzles out quickly",
        summary:
          "Somewhat vague or repetitive take that does not invite a real back-and-forth.",
        isAnchor: false,
      },
      {
        score: 5,
        label: "Predictable everyday take",
        summary:
          "Clear opinion that fans can follow, though predictable, flat, or too broad to ignite real discussion.",
        isAnchor: true,
      },
      {
        score: 6,
        label: "Modest talking point",
        summary:
          "Straightforward fan perspective that invites modest agreement or disagreement.",
        isAnchor: false,
      },
      {
        score: 7,
        label: "Relatable conversation starter",
        summary:
          "Easy to grasp and authentic take with solid matchday conversation value.",
        isAnchor: false,
      },
      {
        score: 8,
        label: "Lively stand debate",
        summary:
          "Very readable and spirited opinion that sparks genuine debate across different fan views.",
        isAnchor: false,
      },
      {
        score: 9,
        label: "Great fan debate",
        summary:
          "Immediately understandable, fairly expressed, and sparks a compelling, debatable conversation among everyday fans.",
        isAnchor: true,
      },
      {
        score: 10,
        label: "Unforgettable talking point",
        summary:
          "Memorable, fair-minded, crystal-clear take that keeps an entire stadium stand debating happily.",
        isAnchor: false,
      },
    ],
  },
];

export const JUDGE_PROFILE_MAP: Record<JudgeId, JudgeProfile> = {
  mario: JUDGE_PROFILES[0],
  analyst: JUDGE_PROFILES[1],
  supporter: JUDGE_PROFILES[2],
};

export const WEIGHTING_MODES: WeightingMode[] = [
  {
    id: "equal",
    label: "Equal panel",
    shortLabel: "Equal (1/3 each)",
    description: "Every judge contributes an equal third to the final score.",
    weights: { mario: 1 / 3, analyst: 1 / 3, supporter: 1 / 3 },
  },
  {
    id: "mario",
    label: "Argument focus",
    shortLabel: "Mario 50%",
    description: "The Mario holds 50%; The Analyst and The Supporter hold 25% each.",
    weights: { mario: 0.5, analyst: 0.25, supporter: 0.25 },
  },
  {
    id: "analyst",
    label: "Tactics focus",
    shortLabel: "Analyst 50%",
    description: "The Analyst holds 50%; The Mario and The Supporter hold 25% each.",
    weights: { mario: 0.25, analyst: 0.5, supporter: 0.25 },
  },
  {
    id: "supporter",
    label: "Debate focus",
    shortLabel: "Supporter 50%",
    description: "The Supporter holds 50%; The Mario and The Analyst hold 25% each.",
    weights: { mario: 0.25, analyst: 0.25, supporter: 0.5 },
  },
];

export const SAMPLE_OPINIONS: SampleOpinion[] = [
  {
    id: "strong",
    label: "Strong case",
    targetHint: "Two specific tactical reasons",
    text: "High-pressing systems win more league titles than sit-back counterattacking teams because they force turnovers closer to the opponent's goal, which creates higher-quality shots, and they also limit how much time rival defenders get to organize their shape.",
  },
  {
    id: "fan-debate",
    label: "Fan debate",
    targetHint: "Great terrace talking point, lighter data",
    text: "A player who stays loyal to one club for their whole career deserves more respect than a superstar who chases trophies every two summers, because loyalty creates a bond with supporters that silverware alone cannot buy.",
  },
  {
    id: "limited",
    label: "Limited take",
    targetHint: "One general reason",
    text: "The Champions League is the best club competition in the world because the matches are always really exciting to watch.",
  },
  {
    id: "contradictory",
    label: "Contradictory claim",
    targetHint: "Self-contradiction",
    text: "VAR has completely ruined football and should never be used again, yet referees must rely on video replays for every single throw-in and foul so matches are fairer.",
  },
];

export function getScoreBand(score: number): ScoreBand {
  if (score >= 8) return "strong";
  if (score >= 5) return "partial";
  return "low";
}

export function getScoreBandLabel(score: number): string {
  if (score >= 9) return "Strong argument";
  if (score >= 8) return "Well-supported";
  if (score >= 6) return "Developing case";
  if (score === 5) return "Limited support";
  if (score >= 3) return "Thin backing";
  return "Unsupported";
}

export function computeWeightedVerdict(
  judges: JudgeVerdict[],
  mode: WeightingMode
): {
  exactAverage: number;
  roundedScore: number;
  spread: number;
  minScore: number;
  maxScore: number;
  consensus: string;
  formulaText: string;
} {
  const weightedSum = judges.reduce(
    (sum, judge) => sum + judge.score * (mode.weights[judge.id] ?? 1 / 3),
    0
  );
  const exactAverage = Number(weightedSum.toFixed(1));
  const roundedScore = Math.max(1, Math.min(10, Math.round(weightedSum)));

  const scores = judges.map((j) => j.score);
  const minScore = Math.min(...scores);
  const maxScore = Math.max(...scores);
  const spread = maxScore - minScore;

  const consensus =
    spread <= 1
      ? "Strong consensus"
      : spread <= 3
        ? "Moderate agreement"
        : "Split verdict";

  const mario = judges.find((j) => j.id === "mario")?.score ?? 0;
  const analyst = judges.find((j) => j.id === "analyst")?.score ?? 0;
  const supporter = judges.find((j) => j.id === "supporter")?.score ?? 0;

  const formulaText =
    mode.id === "equal"
      ? `(${mario} + ${analyst} + ${supporter}) ÷ 3 = ${exactAverage.toFixed(1)} → ${roundedScore}/10`
      : `(${mario}×${Math.round(mode.weights.mario * 100)}%) + (${analyst}×${Math.round(mode.weights.analyst * 100)}%) + (${supporter}×${Math.round(mode.weights.supporter * 100)}%) = ${exactAverage.toFixed(1)} → ${roundedScore}/10`;

  return {
    exactAverage,
    roundedScore,
    spread,
    minScore,
    maxScore,
    consensus,
    formulaText,
  };
}
