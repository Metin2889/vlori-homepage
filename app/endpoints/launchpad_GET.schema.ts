import { z } from "zod";
import { apiFetch } from "../helpers/apiFetch";

export const schema = z.object({});

// KPI values shown on the launchpad tiles.
export type ConsultantTiles = {
  kind: "consultant";
  name: string;
  topMatches: { id: number; title: string; companyName: string; score: number; label: string; city: string; remotePercent: number }[];
  scoreBuckets: number[];
  funnel: { eingereicht: number; gesichtet: number; interview: number; zusage: number };
  bestScore: number | null;
  strongMatches: number;
  completeness: number;
  missingTop: string | null;
  openApplications: number;
  interviews: number;
  saved: number;
  searchAgents: number;
  openProjects: number;
  newProjects: number;
  unreadMessages: number;
  unreadNotifications: number;
  connections: number;
  pendingConnections: number;
  upcomingEvents: number;
  verified: boolean;
  /** KI-Fachinterview score (0–100), null when none taken. */
  interviewScore: number | null;
};

export type CompanyTiles = {
  kind: "company";
  name: string;
  topCandidates: { userId: number; name: string; headline: string; score: number; projectId: number; projectTitle: string }[];
  projectFill: { id: number; title: string; best: number; applicants: number }[];
  companyId: number | null;
  companyName: string | null;
  verified: boolean;
  openProjects: number;
  totalProjects: number;
  strongCandidates: number;
  favorites: number;
  newApplicants: number;
  applicants: number;
  interviews: number;
  talentPool: number;
  unreadMessages: number;
  unreadNotifications: number;
  upcomingEvents: number;
};

export type OutputType = ConsultantTiles | CompanyTiles;

export const getLaunchpad = (init?: RequestInit) => apiFetch<OutputType>(`/_api/launchpad`, "GET", undefined, init);