// vlori Match Engine — deterministic, explainable scoring of a SAP project
// against a consultant profile. Shared by frontend and backend so that both
// sides always see the same score and explanation.

export type MatchProject = {
  modules: string[];
  technologies: string[];
  industry: string;
  city: string;
  region: string;
  remotePercent: number;
  durationMonths: number;
  startDate: Date | string | null;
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

export type MatchProfile = {
  modules: string[];
  technologies: string[];
  industries: string[];
  city: string;
  region: string;
  remotePercent: number;
  travelWillingness: number;
  availableFrom: Date | string | null;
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
  /** Result of the KI-Fachinterview (0–100); null/undefined when none was taken. */
  interviewScore?: number | null;
};

export type CriterionState = "erfüllt" | "teilweise" | "fehlt" | "neutral";

export type MatchCriterion = {
  key: string;
  label: string;
  state: CriterionState;
  detail: string;
  weight: number;
  points: number;
};

export type MatchResult = {
  score: number;
  label: string;
  probability: number;
  criteria: MatchCriterion[];
  matchedSkills: string[];
  missingSkills: string[];
  improvements: string[];
};

const RANK: Record<string, number> = { junior: 1, professional: 2, senior: 3, expert: 4 };

const norm = (s: string) => s.trim().toLowerCase();

function overlap(required: string[], have: string[]) {
  const haveSet = new Set(have.map(norm));
  const matched = required.filter((r) => haveSet.has(norm(r)));
  const missing = required.filter((r) => !haveSet.has(norm(r)));
  return { matched, missing, ratio: required.length ? matched.length / required.length : 1 };
}

function toDate(d: Date | string | null): Date | null {
  if (!d) return null;
  return typeof d === "string" ? new Date(d) : d;
}

function stateFor(ratio: number): CriterionState {
  if (ratio >= 0.999) return "erfüllt";
  if (ratio > 0) return "teilweise";
  return "fehlt";
}

export function matchEngine(project: MatchProject, profile: MatchProfile): MatchResult {
  const criteria: MatchCriterion[] = [];
  const improvements: string[] = [];

  const add = (key: string, label: string, weight: number, ratio: number, detail: string, neutral = false) => {
    const r = Math.max(0, Math.min(1, ratio));
    criteria.push({
      key,
      label,
      weight,
      points: weight * r,
      state: neutral ? "neutral" : stateFor(r),
      detail,
    });
  };

  // 1. SAP modules (core). "S/4HANA" is a platform, not a functional module: it is scored
  // separately (criterion 3) and only counts here when a project names no other module.
  const functional = project.modules.filter((m) => norm(m) !== "s/4hana");
  const mod = overlap(functional.length ? functional : project.modules, profile.modules);
  add(
    "modules",
    "SAP-Module",
    30,
    mod.ratio,
    mod.missing.length
      ? `${mod.matched.length} von ${mod.matched.length + mod.missing.length} Fachmodulen abgedeckt – fehlt: ${mod.missing.join(", ")}`
      : `Alle geforderten Module abgedeckt (${project.modules.join(", ") || "–"})`
  );
  mod.missing.forEach((m) => improvements.push(`Erfahrung in ${m} im Profil ergänzen`));

  // 2. Technologies
  const tech = overlap(project.technologies, profile.technologies);
  if (project.technologies.length) {
    add(
      "technologies",
      "Technologien",
      12,
      tech.ratio,
      tech.missing.length
        ? `${tech.matched.length} von ${project.technologies.length} Technologien – fehlt: ${tech.missing.join(", ")}`
        : "Alle Technologien vorhanden"
    );
    tech.missing.slice(0, 3).forEach((t) => improvements.push(`Kenntnisse in ${t} nachweisen`));
  }

  // 3. S/4HANA
  if (project.requiresS4) {
    add("s4", "S/4HANA-Erfahrung", 8, profile.s4Experience ? 1 : 0, profile.s4Experience ? "S/4HANA-Projekterfahrung vorhanden" : "S/4HANA-Erfahrung wird gefordert");
    if (!profile.s4Experience) improvements.push("S/4HANA-Projekterfahrung im Profil dokumentieren");
  }

  // 4. Years of experience
  if (project.minYears > 0) {
    const ratio = profile.yearsExperience >= project.minYears ? 1 : profile.yearsExperience / project.minYears;
    add("years", "Projekterfahrung", 8, ratio, `${profile.yearsExperience} Jahre (gefordert: ${project.minYears}+)`);
  }

  // 5. Seniority
  const sr = (RANK[profile.seniority] ?? 2) - (RANK[project.seniority] ?? 3);
  // Two or more levels above the requirement (e.g. expert on a junior role) is a poor fit too.
  add(
    "seniority",
    "Senioritätslevel",
    7,
    sr >= 2 ? 0.3 : sr >= 0 ? 1 : sr === -1 ? 0.5 : 0,
    sr >= 2 ? "Deutlich überqualifiziert für dieses Level" : sr >= 0 ? "Level passt" : "Level unter Anforderung"
  );
  // Contract type is a hard preference: a freelancer is rarely a match for a permanent role.
  const contractMismatch = !profile.contractTypes.includes(project.contractType);

  // 6. Industry
  if (project.industry) {
    const has = profile.industries.map(norm).includes(norm(project.industry));
    add("industry", "Branchenerfahrung", 6, has ? 1 : 0.25, has ? `Erfahrung in ${project.industry}` : `Keine dokumentierte Erfahrung in ${project.industry}`);
    if (!has) improvements.push(`Branchenreferenz ${project.industry} ergänzen`);
  }

  // 7. Certifications
  if (project.certifications.length) {
    const c = overlap(project.certifications, profile.certifications);
    add("certs", "Zertifizierungen", 5, c.ratio, c.missing.length ? `Fehlt: ${c.missing.join(", ")}` : "Zertifizierungen vorhanden");
    c.missing.forEach((m) => improvements.push(`Zertifizierung „${m}“ hinterlegen`));
  }

  // 8. Languages
  const lang = overlap(project.languages, profile.languages);
  add("languages", "Sprachkenntnisse", 5, lang.ratio, lang.missing.length ? `Fehlt: ${lang.missing.join(", ")}` : `${project.languages.join(", ")} vorhanden`);

  // 9. Location / remote / travel
  let loc = 0;
  let locDetail = "";
  const sameCity = project.city && norm(project.city) === norm(profile.city);
  const sameRegion = project.region && norm(project.region) === norm(profile.region);
  if (project.remotePercent >= 80) {
    loc = 1;
    locDetail = `${project.remotePercent} % Remote – Standort kaum relevant`;
  } else if (sameCity || sameRegion) {
    loc = 1;
    locDetail = sameCity ? `Wohnort ${profile.city}` : `Gleiche Region (${profile.region})`;
  } else {
    const onsite = 100 - project.remotePercent;
    loc = Math.min(1, profile.travelWillingness / Math.max(onsite, 1));
    locDetail = `Vor-Ort-Anteil ${onsite} %, Reisebereitschaft ${profile.travelWillingness} %`;
  }
  const remoteGap = profile.remotePercent - project.remotePercent;
  if (remoteGap > 30) loc = loc * 0.7;
  add("location", "Standort & Remote", 6, loc, locDetail);

  // 10. Availability
  const start = toDate(project.startDate);
  const avail = toDate(profile.availableFrom);
  let av = 1;
  let avDetail = "Verfügbar zum Projektstart";
  if (start && avail && avail.getTime() > start.getTime()) {
    const weeks = (avail.getTime() - start.getTime()) / (7 * 86400000);
    av = weeks <= 2 ? 0.8 : weeks <= 6 ? 0.4 : 0;
    avDetail = `Verfügbar ab ${avail.toLocaleDateString("de-DE")} (Start ${start.toLocaleDateString("de-DE")})`;
  }
  add("availability", "Verfügbarkeit", 5, av, avDetail);

  // 11. Day rate
  if (project.dayRateMax && profile.dayRate) {
    const over = profile.dayRate / project.dayRateMax;
    const ratio = over <= 1 ? 1 : over <= 1.1 ? 0.5 : 0;
    add("rate", "Tagessatz", 5, ratio, `${profile.dayRate} € vs. Budget bis ${project.dayRateMax} €`);
  } else {
    add("rate", "Tagessatz", 5, 1, "Kein Konflikt beim Tagessatz", true);
  }

  // 12. Contract type
  const ct = profile.contractTypes.includes(project.contractType);
  add("contract", "Vertragsart", 4, ct ? 1 : 0, ct ? "Vertragsart passt" : "Vertragsart nicht bevorzugt");

  // 13. Leadership & international
  if (project.requiresLeadership) {
    add("leadership", "Führungserfahrung", 3, profile.leadership ? 1 : 0, profile.leadership ? "Führungs-/Teamleitungserfahrung" : "Führungserfahrung gefordert");
    if (!profile.leadership) improvements.push("Teamleitungs- oder Projektleitungsrollen beschreiben");
  }
  if (project.requiresInternational) {
    add("international", "Internationale Projekte", 3, profile.international ? 1 : 0, profile.international ? "Internationale Rollouts vorhanden" : "Internationale Erfahrung gefordert");
  }

  // 14. Approach
  if (project.projectApproach) {
    const has = profile.projectApproaches.map(norm).includes(norm(project.projectApproach));
    add("approach", "Greenfield/Brownfield", 2, has ? 1 : 0.3, has ? `${project.projectApproach}-Erfahrung` : `${project.projectApproach}-Erfahrung nicht dokumentiert`);
  }

  // 15. Track record (ratings, placements)
  const trust = Math.min(1, ((profile.rating ?? 0) / 5) * 0.6 + Math.min(profile.placements, 10) / 10 * 0.4);
  add("track", "Bewertungen & Vermittlungen", 3, profile.rating || profile.placements ? trust : 0.5, profile.rating ? `Ø ${profile.rating.toFixed(1)} ★ · ${profile.placements} erfolgreiche Projekte` : "Noch keine Bewertungen", !profile.rating && !profile.placements);

  // 16. KI-Fachinterview — verified expertise instead of self-assessment. Without an
  // interview the criterion stays neutral (half weight), so nobody is punished hard.
  const iv = profile.interviewScore;
  if (iv !== null && iv !== undefined) {
    add("interview", "KI-Fachinterview", 4, iv / 100, `Fachinterview mit ${iv} von 100 Punkten bestanden`);
  } else {
    add("interview", "KI-Fachinterview", 4, 0.5, "Noch kein KI-Fachinterview absolviert", true);
    if (improvements.length < 5) improvements.push("KI-Fachinterview absolvieren und Expertise belegen");
  }

  const total = criteria.reduce((s, c) => s + c.weight, 0);
  const points = criteria.reduce((s, c) => s + c.points, 0);
  // Hard dampener: without any core module overlap, the match cannot be high.
  let score = Math.round((points / total) * 100);
  if (project.modules.length && mod.matched.length === 0) score = Math.min(score, 45);
  // Wrong contract type (e.g. freelancer vs. permanent position) caps the score.
  if (contractMismatch) score = Math.min(score, 69);

  const probability = Math.max(
    5,
    Math.min(97, Math.round(score * 0.82 + Math.min(profile.placements, 10) * 1.2 + (profile.rating ? (profile.rating - 3) * 3 : 0)))
  );

  return {
    score,
    label: score >= 90 ? "Exzellenter Match" : score >= 80 ? "Sehr guter Match" : score >= 65 ? "Guter Match" : score >= 50 ? "Teilweiser Match" : "Geringer Match",
    probability,
    criteria,
    matchedSkills: [...mod.matched, ...tech.matched],
    missingSkills: [...mod.missing, ...tech.missing],
    improvements: Array.from(new Set(improvements)).slice(0, 5),
  };
}