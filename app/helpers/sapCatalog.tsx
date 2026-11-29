// Central reference data for SAP modules, technologies and labels.
// Shared by frontend and backend.

export type SapModule = { code: string; name: string; group: string };

const modules: SapModule[] = [
  { code: "S/4HANA", name: "S/4HANA Transformation", group: "Plattform" },
  { code: "FI", name: "Finanzwesen", group: "Finanzen" },
  { code: "CO", name: "Controlling", group: "Finanzen" },
  { code: "MM", name: "Materialwirtschaft", group: "Logistik" },
  { code: "SD", name: "Vertrieb", group: "Logistik" },
  { code: "PP", name: "Produktionsplanung", group: "Logistik" },
  { code: "EWM", name: "Extended Warehouse Mgmt.", group: "Logistik" },
  { code: "WM", name: "Lagerverwaltung", group: "Logistik" },
  { code: "QM", name: "Qualitätsmanagement", group: "Logistik" },
  { code: "PM", name: "Instandhaltung", group: "Logistik" },
  { code: "PS", name: "Projektsystem", group: "Logistik" },
  { code: "TM", name: "Transportmanagement", group: "Logistik" },
  { code: "HCM", name: "Personalwirtschaft", group: "HR" },
  { code: "SuccessFactors", name: "SuccessFactors", group: "HR" },
  { code: "Ariba", name: "Ariba Einkauf", group: "Cloud" },
  { code: "BTP", name: "Business Technology Platform", group: "Technologie" },
  { code: "Fiori", name: "Fiori / UI5", group: "Technologie" },
  { code: "ABAP", name: "ABAP-Entwicklung", group: "Technologie" },
  { code: "Basis", name: "Basis / Betrieb", group: "Technologie" },
  { code: "Security", name: "Security & GRC", group: "Technologie" },
  { code: "BW", name: "BW / BW/4HANA", group: "Analytics" },
  { code: "SAC", name: "Analytics Cloud", group: "Analytics" },
  { code: "Integration", name: "Integration Suite / CPI", group: "Technologie" },
];

const technologies = [
  "ABAP", "ABAP OO", "RAP", "CDS Views", "CAP", "Fiori Elements", "SAPUI5", "BTP",
  "Integration Suite", "CPI", "PI/PO", "IDoc", "OData", "AMDP", "HANA SQL",
  "SAC", "BW/4HANA", "Datasphere", "Solution Manager", "Cloud ALM", "Activate",
  "Signavio", "LeanIX", "Workflow", "Adobe Forms", "Migration Cockpit",
];

const industries = [
  "Automobil", "Maschinenbau", "Chemie & Pharma", "Handel", "Konsumgüter",
  "Energie & Versorgung", "Metall & Stahl", "Logistik", "Öffentlicher Sektor",
  "Banken & Versicherungen", "Telekommunikation", "Gesundheitswesen", "Luftfahrt",
  "Lebensmittel", "Bau & Immobilien",
];

const regions = [
  "Baden-Württemberg", "Bayern", "Berlin", "Brandenburg", "Bremen", "Hamburg",
  "Hessen", "Mecklenburg-Vorpommern", "Niedersachsen", "Nordrhein-Westfalen",
  "Rheinland-Pfalz", "Saarland", "Sachsen", "Sachsen-Anhalt", "Schleswig-Holstein",
  "Thüringen", "Österreich", "Schweiz",
];

const languages = ["Deutsch", "Englisch", "Französisch", "Spanisch", "Italienisch", "Polnisch", "Türkisch", "Niederländisch"];

const seniorityLabels: Record<string, string> = {
  junior: "Junior",
  professional: "Professional",
  senior: "Senior",
  expert: "Expert / Architekt",
};

const seniorityRank: Record<string, number> = { junior: 1, professional: 2, senior: 3, expert: 4 };

const contractLabels: Record<string, string> = {
  freelance: "Freelance",
  festanstellung: "Festanstellung",
  arbeitnehmerueberlassung: "Arbeitnehmerüberlassung",
};

const applicationStatusLabels: Record<string, string> = {
  eingereicht: "Eingereicht",
  gesichtet: "Gesichtet",
  interview: "Interview",
  zusage: "Zusage",
  absage: "Absage",
};

const postTypeLabels: Record<string, string> = {
  diskussion: "Diskussion",
  frage: "Frage",
  best_practice: "Best Practice",
  erfahrungsbericht: "Erfahrungsbericht",
  news: "SAP-News",
  blog: "Blog",
  kooperation: "Kooperation",
};

const eventTypeLabels: Record<string, string> = {
  webinar: "Webinar",
  stammtisch: "Stammtisch",
  konferenz: "Konferenz",
  workshop: "Workshop",
};

const currency = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

function formatRate(min?: number | null, max?: number | null): string {
  if (min && max) return `${currency.format(min)} – ${currency.format(max)}`;
  if (max) return `bis ${currency.format(max)}`;
  if (min) return `ab ${currency.format(min)}`;
  return "nach Vereinbarung";
}

function formatDate(d?: Date | string | null): string {
  if (!d) return "ab sofort";
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function formatMonthYear(d?: Date | string | null): string {
  if (!d) return "ab sofort";
  const date = typeof d === "string" ? new Date(d) : d;
  if (date.getTime() <= Date.now()) return "ab sofort";
  return date.toLocaleDateString("de-DE", { month: "long", year: "numeric" });
}

function timeAgo(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  const diff = Math.max(0, Date.now() - date.getTime());
  const min = Math.floor(diff / 60000);
  if (min < 1) return "gerade eben";
  if (min < 60) return `vor ${min} Min.`;
  const h = Math.floor(min / 60);
  if (h < 24) return `vor ${h} Std.`;
  const days = Math.floor(h / 24);
  if (days === 1) return "gestern";
  if (days < 30) return `vor ${days} Tagen`;
  return formatDate(date);
}

function remoteLabel(p: number): string {
  if (p >= 100) return "100 % Remote";
  if (p <= 0) return "Vor Ort";
  return `${p} % Remote`;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export const sapCatalog = {
  modules,
  moduleCodes: modules.map((m) => m.code),
  technologies,
  industries,
  regions,
  languages,
  seniorityLabels,
  seniorityRank,
  contractLabels,
  applicationStatusLabels,
  postTypeLabels,
  eventTypeLabels,
  formatRate,
  formatDate,
  formatMonthYear,
  timeAgo,
  remoteLabel,
  initials,
  currency,
};