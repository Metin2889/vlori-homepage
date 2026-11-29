// Shared: computes how complete a consultant profile is and what is missing.
type P = {
  headline: string;
  bio: string;
  modules: string[];
  technologies: string[];
  industries: string[];
  certifications: string[];
  languages: string[];
  city: string;
  dayRate: number | null;
  availableFrom: Date | string | null;
  yearsExperience: number;
  career: unknown;
  projectReferences: unknown;
};

export function profileCompleteness(p: P): { percent: number; missing: string[] } {
  const checks: [boolean, string][] = [
    [!!p.headline && p.headline !== "SAP-Berater/in", "Aussagekräftige Headline"],
    [p.bio.length > 60, "Kurzprofil / Über mich"],
    [p.modules.length > 0, "SAP-Module"],
    [p.technologies.length > 0, "Technologien"],
    [p.industries.length > 0, "Branchenerfahrung"],
    [p.certifications.length > 0, "Zertifizierungen"],
    [p.languages.length > 0, "Sprachen"],
    [!!p.city, "Standort"],
    [!!p.dayRate, "Tagessatz"],
    [!!p.availableFrom, "Verfügbarkeit"],
    [p.yearsExperience > 0, "Berufserfahrung"],
    [Array.isArray(p.career) && p.career.length > 0, "Karriereverlauf"],
    [Array.isArray(p.projectReferences) && p.projectReferences.length > 0, "Projektreferenzen"],
  ];
  const done = checks.filter((c) => c[0]).length;
  return {
    percent: Math.round((done / checks.length) * 100),
    missing: checks.filter((c) => !c[0]).map((c) => c[1]),
  };
}