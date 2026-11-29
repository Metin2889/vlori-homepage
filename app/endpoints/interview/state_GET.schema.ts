import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({});
export type InputType = z.infer<typeof schema>;

export type InterviewTurnKind = "haupt" | "nachfrage";

/** One question/answer pair as stored in interviews.turns (jsonb). */
export type InterviewTurn = { q: string; module: string; kind: InterviewTurnKind; a: string | null };

export type InterviewModuleScore = { module: string; score: number; comment: string };

export type InterviewView = {
  id: number;
  status: "laufend" | "abgeschlossen" | "abgebrochen";
  focusModules: string[];
  startedAt: Date;
  completedAt: Date | null;
  answered: number;
  /** Planned number of questions so far (main questions + follow-ups already asked). */
  total: number;
  current: { index: number; question: string; module: string; kind: InterviewTurnKind } | null;
  /** True when every question is answered but the evaluation has not run yet. */
  readyToFinish: boolean;
  result: {
    overallScore: number;
    communicationScore: number;
    level: string;
    summary: string;
    strengths: string[];
    gaps: string[];
    moduleScores: InterviewModuleScore[];
  } | null;
};

export type OutputType = {
  eligible: boolean;
  /** Why the interview cannot start yet (e.g. no modules in the profile). */
  reason: string | null;
  attemptsUsed: number;
  maxAttempts: number;
  profileModules: string[];
  interview: InterviewView | null;
};

export const getInterviewState = (init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/interview/state`, "GET", undefined, init);
