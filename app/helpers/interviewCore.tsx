// Backend-only: shared logic for the vlori KI-Fachinterview (questions, follow-ups, evaluation).
import { db } from "./db";
import { aiJson } from "./aiJson";
import { ApiError } from "./apiResponse";
import { sapCatalog } from "./sapCatalog";
import type {
  InterviewTurn,
  InterviewView,
  InterviewModuleScore,
  OutputType as StateOutput,
} from "../endpoints/interview/state_GET.schema";

const MAX_ATTEMPTS = 3;
const MAIN_QUESTIONS = 6;
const MAX_FOLLOW_UPS = 2;

type InterviewRow = {
  id: number;
  userId: number;
  status: "laufend" | "abgeschlossen" | "abgebrochen";
  focusModules: string[];
  turns: unknown;
  overallScore: number | null;
  communicationScore: number | null;
  moduleScores: unknown;
  level: string;
  summary: string;
  strengths: string[];
  gaps: string[];
  startedAt: Date;
  completedAt: Date | null;
};

const clamp = (n: unknown) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));

function turnsOf(row: { turns: unknown }): InterviewTurn[] {
  return Array.isArray(row.turns) ? (row.turns as InterviewTurn[]) : [];
}

function toView(row: InterviewRow): InterviewView {
  const turns = turnsOf(row);
  const idx = turns.findIndex((t) => t.a === null);
  const answered = turns.filter((t) => t.a !== null).length;
  const done = row.status === "abgeschlossen";
  return {
    id: row.id,
    status: row.status,
    focusModules: row.focusModules,
    startedAt: row.startedAt,
    completedAt: row.completedAt,
    answered,
    total: turns.length,
    current:
      row.status === "laufend" && idx >= 0
        ? { index: idx, question: turns[idx].q, module: turns[idx].module, kind: turns[idx].kind }
        : null,
    readyToFinish: row.status === "laufend" && idx < 0 && turns.length > 0,
    result:
      done && row.overallScore !== null
        ? {
            overallScore: row.overallScore,
            communicationScore: row.communicationScore ?? 0,
            level: row.level,
            summary: row.summary,
            strengths: row.strengths,
            gaps: row.gaps,
            moduleScores: (Array.isArray(row.moduleScores) ? row.moduleScores : []) as InterviewModuleScore[],
          }
        : null,
  };
}

async function loadProfileForInterview(userId: number) {
  return db
    .selectFrom("consultantProfiles as cp")
    .innerJoin("users as u", "u.id", "cp.userId")
    .select([
      "u.displayName",
      "u.accountType",
      "cp.headline",
      "cp.modules",
      "cp.technologies",
      "cp.industries",
      "cp.yearsExperience",
      "cp.seniority",
      "cp.s4Experience",
      "cp.projectApproaches",
      "cp.projectReferences",
      "cp.career",
    ])
    .where("cp.userId", "=", userId)
    .executeTakeFirst();
}

async function state(userId: number): Promise<StateOutput> {
  const [profile, rows] = await Promise.all([
    loadProfileForInterview(userId),
    db.selectFrom("interviews").selectAll().where("userId", "=", userId).orderBy("startedAt", "desc").execute(),
  ]);
  const running = rows.find((r) => r.status === "laufend");
  const latestDone = rows.find((r) => r.status === "abgeschlossen");
  const modules = profile?.modules ?? [];
  let reason: string | null = null;
  if (!profile) reason = "Das KI-Interview steht SAP-Beraterinnen und -Beratern mit Expertenprofil zur Verfügung.";
  else if (!modules.length) reason = "Bitte hinterlegen Sie zuerst mindestens ein SAP-Modul in Ihrem Profil.";
  else if (!running && rows.length >= MAX_ATTEMPTS) reason = `Sie haben alle ${MAX_ATTEMPTS} Versuche genutzt.`;
  const shown = running ?? latestDone ?? null;
  return {
    eligible: reason === null,
    reason,
    attemptsUsed: rows.length,
    maxAttempts: MAX_ATTEMPTS,
    profileModules: modules,
    interview: shown ? toView(shown as InterviewRow) : null,
  };
}

async function loadOwnRunning(userId: number, interviewId: number) {
  const row = await db
    .selectFrom("interviews")
    .selectAll()
    .where("id", "=", interviewId)
    .where("userId", "=", userId)
    .executeTakeFirst();
  if (!row) throw new ApiError("Interview nicht gefunden", 404);
  if (row.status !== "laufend") throw new ApiError("Dieses Interview ist bereits abgeschlossen.", 409);
  return row as InterviewRow;
}

function profileBrief(p: NonNullable<Awaited<ReturnType<typeof loadProfileForInterview>>>) {
  const refs = Array.isArray(p.projectReferences) ? (p.projectReferences as any[]) : [];
  const career = Array.isArray(p.career) ? (p.career as any[]) : [];
  return [
    `Headline: ${p.headline || "–"}`,
    `Module: ${p.modules.join(", ")}`,
    `Technologien: ${p.technologies.join(", ") || "–"}`,
    `Branchen: ${p.industries.join(", ") || "–"}`,
    `Erfahrung: ${p.yearsExperience} Jahre, Level ${p.seniority}, S/4HANA: ${p.s4Experience ? "ja" : "nein"}`,
    `Projektansätze: ${p.projectApproaches.join(", ") || "–"}`,
    refs.length
      ? `Projektreferenzen: ${refs.slice(0, 5).map((r) => `${r.title} (${(r.modules ?? []).join("/")}, ${r.industry ?? ""})`).join("; ")}`
      : "",
    career.length ? `Letzte Rollen: ${career.slice(0, 3).map((c) => `${c.role} bei ${c.company}`).join("; ")}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

async function start(userId: number): Promise<InterviewView> {
  const s = await state(userId);
  if (s.interview?.status === "laufend") return s.interview;
  if (!s.eligible) throw new ApiError(s.reason ?? "Interview nicht möglich", 400);
  const profile = await loadProfileForInterview(userId);
  if (!profile) throw new ApiError("Profil nicht gefunden", 404);

  const focus = profile.modules.filter((m) => m !== "S/4HANA").slice(0, 3);
  const focusModules = focus.length ? focus : profile.modules.slice(0, 3);

  const raw = await aiJson<{ questions?: { q?: string; module?: string }[] }>(
    `Du führst als erfahrene/r SAP-Fachinterviewer/in ein strukturiertes Fachinterview mit einer SAP-Beraterin bzw. einem SAP-Berater.
Erstelle genau ${MAIN_QUESTIONS} Fragen auf Deutsch in der Sie-Form, passend zum Profil und Level. Schwerpunktmodule: ${focusModules.join(", ")}.
Aufbau: 1) Einstieg: Bitte ein konkretes Projekt aus dem Profil zu beschreiben (Rolle, Scope, Ergebnis).
2)–4) Fachliche Tiefe in den Schwerpunktmodulen: praxisnahe Szenarien zu Customizing, Prozessen, Integration und S/4HANA (keine Definitionsfragen, keine Multiple Choice).
5) Fehleranalyse: ein typisches Problem im Modul und wie die Person es systematisch löst.
6) Situativ: Umgang mit Stakeholdern, Scope-Änderungen oder Zeitdruck im SAP-Projekt.
Jede Frage höchstens 2 Sätze, präzise, ohne Lösungshinweise. Feld module: eines von ${[...focusModules, "Allgemein"].join(", ")}.
JSON: {"questions":[{"q":"…","module":"…"}]}`,
    profileBrief(profile)
  );

  const allowed = new Set([...focusModules, "Allgemein"]);
  const questions = (raw.questions ?? [])
    .filter((x) => x?.q && String(x.q).trim().length > 10)
    .slice(0, MAIN_QUESTIONS)
    .map<InterviewTurn>((x) => ({
      q: String(x.q).trim().slice(0, 500),
      module: allowed.has(String(x.module)) ? String(x.module) : "Allgemein",
      kind: "haupt",
      a: null,
    }));
  if (questions.length < 3) throw new ApiError("Die Fragen konnten nicht erstellt werden. Bitte erneut versuchen.", 502);

  const row = await db
    .insertInto("interviews")
    .values({ userId, focusModules, turns: questions as any })
    .returningAll()
    .executeTakeFirstOrThrow();
  return toView(row as InterviewRow);
}

async function answer(userId: number, interviewId: number, index: number, text: string): Promise<InterviewView> {
  const row = await loadOwnRunning(userId, interviewId);
  const turns = turnsOf(row);
  const idx = turns.findIndex((t) => t.a === null);
  if (idx < 0 || idx !== index) throw new ApiError("Diese Frage wurde bereits beantwortet. Bitte Seite neu laden.", 409);
  turns[idx] = { ...turns[idx], a: text.trim() };

  // Adaptive follow-up: at most MAX_FOLLOW_UPS, never on top of a follow-up, and only
  // while further questions remain so the interview keeps its rhythm.
  const followUps = turns.filter((t) => t.kind === "nachfrage").length;
  if (turns[idx].kind === "haupt" && followUps < MAX_FOLLOW_UPS && text.trim().length >= 25) {
    try {
      const r = await aiJson<{ followUp?: string | null }>(
        `Du bist SAP-Fachinterviewer/in. Entscheide, ob eine kurze Nachfrage nötig ist, um die tatsächliche Fachkompetenz zu prüfen –
z. B. wenn die Antwort vage bleibt, eine Behauptung ohne Beleg aufstellt oder ein interessantes Detail vertieft werden sollte.
Ist die Antwort klar und ausreichend konkret, gib null zurück. Nachfrage: 1 Satz, Sie-Form, Deutsch, keine Lösungshinweise.
JSON: {"followUp": "…" | null}`,
        `Modul: ${turns[idx].module}\nFrage: ${turns[idx].q}\nAntwort: ${text.slice(0, 3000)}`
      );
      const f = r.followUp ? String(r.followUp).trim() : "";
      if (f.length > 10) turns.splice(idx + 1, 0, { q: f.slice(0, 400), module: turns[idx].module, kind: "nachfrage", a: null });
    } catch (e) {
      console.error("Interview follow-up skipped", e);
    }
  }

  const updated = await db
    .updateTable("interviews")
    .set({ turns: turns as any })
    .where("id", "=", row.id)
    .returningAll()
    .executeTakeFirstOrThrow();
  return toView(updated as InterviewRow);
}

async function finish(userId: number, interviewId: number): Promise<InterviewView> {
  const row = await loadOwnRunning(userId, interviewId);
  const turns = turnsOf(row);
  if (turns.some((t) => t.a === null)) throw new ApiError("Bitte beantworten Sie zuerst alle Fragen.", 400);
  const profile = await loadProfileForInterview(userId);

  const transcript = turns
    .map((t, i) => `F${i + 1} [${t.module}${t.kind === "nachfrage" ? ", Nachfrage" : ""}]: ${t.q}\nA${i + 1}: ${t.a || "(keine Antwort)"}`)
    .join("\n\n");

  const raw = await aiJson<Record<string, any>>(
    `Du bewertest ein SAP-Fachinterview streng, fair und nachvollziehbar. Bewerte nur, was in den Antworten steht – nicht das Profil.
Maßstab je Modul (0–100): 0–39 kaum belastbares Wissen, 40–59 Grundlagen, 60–74 solide Praxis, 75–89 tiefe Expertise, 90–100 herausragend.
Allgemeine, auswendig wirkende oder ausweichende Antworten bewerte niedrig; konkrete Transaktionen, Customizing-Schritte, Prozessdetails und Projekterfahrung hoch.
Kommunikation (0–100): Struktur, Klarheit, Verständlichkeit für Fachbereich und IT.
Gesamt (0–100): gewichteter Eindruck, Fachlichkeit zählt 80 %, Kommunikation 20 %.
Felder: moduleScores [{module, score, comment (1 Satz)}] für die Module ${row.focusModules.join(", ")}; communicationScore; overallScore;
level (genau eines von: Junior, Professional, Senior, Expert); summary (2–3 sachliche Sätze in der dritten Person für Unternehmen, ohne Namen);
strengths (max. 4 kurze Punkte); gaps (max. 4 kurze, konstruktive Punkte). Deutsch.`,
    `Profil-Level laut Selbstangabe: ${profile?.seniority ?? "–"}, ${profile?.yearsExperience ?? "?"} Jahre.\n\n${transcript}`
  );

  const moduleScores: InterviewModuleScore[] = (Array.isArray(raw.moduleScores) ? raw.moduleScores : [])
    .filter((m: any) => row.focusModules.includes(String(m?.module)))
    .map((m: any) => ({ module: String(m.module), score: clamp(m.score), comment: String(m.comment ?? "").slice(0, 300) }));
  const communicationScore = clamp(raw.communicationScore);
  const fachlich = moduleScores.length ? moduleScores.reduce((s, m) => s + m.score, 0) / moduleScores.length : clamp(raw.overallScore);
  // Recompute the overall score from the parts so the 80/20 weighting is guaranteed.
  const overallScore = clamp(fachlich * 0.8 + communicationScore * 0.2);
  const level = ["Junior", "Professional", "Senior", "Expert"].includes(raw.level) ? String(raw.level) : "Professional";
  const strArr = (a: unknown) => (Array.isArray(a) ? a.map(String).filter(Boolean).slice(0, 4).map((s) => s.slice(0, 200)) : []);
  const now = new Date();

  const updated = await db.transaction().execute(async (trx) => {
    const r = await trx
      .updateTable("interviews")
      .set({
        status: "abgeschlossen",
        completedAt: now,
        overallScore,
        communicationScore,
        moduleScores: moduleScores as any,
        level,
        summary: String(raw.summary ?? "").slice(0, 800),
        strengths: strArr(raw.strengths),
        gaps: strArr(raw.gaps),
      })
      .where("id", "=", row.id)
      .returningAll()
      .executeTakeFirstOrThrow();
    await trx
      .updateTable("consultantProfiles")
      .set({ interviewScore: overallScore, interviewAt: now })
      .where("userId", "=", userId)
      .execute();
    await trx
      .insertInto("notifications")
      .values({
        userId,
        title: `KI-Interview ausgewertet: ${overallScore} von 100`,
        body:
          overallScore >= 70
            ? "Ihr Profil trägt jetzt das Abzeichen „Interview-geprüft“ und fließt in Ihren Match Score ein."
            : "Das Ergebnis fließt in Ihren Match Score ein. Sie können das Interview später wiederholen.",
        link: "/interview",
      })
      .execute();
    return r;
  });
  return toView(updated as InterviewRow);
}

const sapVocabulary = [
  ...sapCatalog.moduleCodes,
  ...sapCatalog.technologies,
  "SAP", "S/4HANA", "Customizing", "Fiori", "Brownfield", "Greenfield", "Bluefield", "Hypercare",
  "Go-Live", "Cutover", "Transaktion", "Belegfluss", "Lieferplan", "Kontierung", "Materialstamm",
];

export const interviewCore = { MAX_ATTEMPTS, state, start, answer, finish, sapVocabulary };
