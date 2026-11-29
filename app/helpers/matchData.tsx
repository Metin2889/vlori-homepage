// Backend-only: loads profiles/projects and maps DB rows to Match Engine inputs.
import { db } from "./db";
import { MatchProfile, MatchProject } from "./matchEngine";

type ProfileRow = {
  modules: string[];
  technologies: string[];
  industries: string[];
  city: string;
  region: string;
  remotePercent: number;
  travelWillingness: number;
  availableFrom: Date | null;
  contractTypes: string[];
  seniority: string;
  yearsExperience: number;
  dayRate: number | null;
  languages: string[];
  certifications: string[];
  projectApproaches: string[];
  s4Experience: boolean;
  leadership: boolean;
  international: boolean;
  softSkills: string[];
  rating: number | null;
  placements: number;
  interviewScore?: number | null;
};

type ProjectRow = {
  modules: string[];
  technologies: string[];
  industry: string;
  city: string;
  region: string;
  remotePercent: number;
  durationMonths: number;
  startDate: Date | null;
  contractType: string;
  seniority: string;
  minYears: number;
  dayRateMax: number | null;
  languages: string[];
  certifications: string[];
  projectApproach: string | null;
  requiresS4: boolean;
  requiresLeadership: boolean;
  requiresInternational: boolean;
};

function profileFromRow(r: ProfileRow): MatchProfile {
  return { ...r };
}

function projectFromRow(r: ProjectRow): MatchProject {
  return {
    modules: r.modules,
    technologies: r.technologies,
    industry: r.industry,
    city: r.city,
    region: r.region,
    remotePercent: r.remotePercent,
    durationMonths: r.durationMonths,
    startDate: r.startDate,
    contractType: r.contractType,
    seniority: r.seniority,
    minYears: r.minYears,
    dayRateMax: r.dayRateMax,
    languages: r.languages,
    certifications: r.certifications,
    projectApproach: r.projectApproach,
    requiresS4: r.requiresS4,
    requiresLeadership: r.requiresLeadership,
    requiresInternational: r.requiresInternational,
  };
}

async function loadProfile(userId: number): Promise<MatchProfile | null> {
  const row = await db
    .selectFrom("consultantProfiles")
    .selectAll()
    .where("userId", "=", userId)
    .executeTakeFirst();
  return row ? profileFromRow(row) : null;
}

async function loadCompanyIdForUser(userId: number): Promise<number | null> {
  const row = await db.selectFrom("companies").select("id").where("ownerUserId", "=", userId).executeTakeFirst();
  return row?.id ?? null;
}

export const matchData = { profileFromRow, projectFromRow, loadProfile, loadCompanyIdForUser };