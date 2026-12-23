export type JudgeId = "mario" | "analyst" | "supporter";

export type ScoreBand = "strong" | "partial" | "low";

export type WeightingModeId = "equal" | "mario" | "analyst" | "supporter";

export interface JudgeVerdict {
  id: JudgeId;
  name: string;
  role: string;
  score: number;
  reason: string;
  rawText: string;
}

export interface FinalPanelVerdict {
  score: number;
  average: number;
  spread: number;
  consensus: string;
  summary: string;
}

export interface PanelEvaluationResult {
  id: string;
  opinion: string;
  evaluatedAt: string;
  judges: JudgeVerdict[];
  finalVerdict: FinalPanelVerdict;
}

export interface ScoreLevelInfo {
  score: number;
  label: string;
  summary: string;
  isAnchor: boolean;
}

export interface JudgeProfile {
  id: JudgeId;
  name: string;
  role: string;
  lensTitle: string;
  bio: string;
  avatarUrl: string;
  initials: string;
  rubricLevels: ScoreLevelInfo[];
}

export interface SampleOpinion {
  id: string;
  label: string;
  targetHint: string;
  text: string;
}

export interface WeightingMode {
  id: WeightingModeId;
  label: string;
  shortLabel: string;
  description: string;
  weights: Record<JudgeId, number>;
}
