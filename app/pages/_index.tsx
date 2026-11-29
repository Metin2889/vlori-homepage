import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Check,
  CheckCircle2,
  CircleDashed,
  Lock,
  Minus,
  Scale,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { getHome } from "../endpoints/home_GET.schema";
import { postProjectsSearch } from "../endpoints/projects/search_POST.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { useAuth } from "../helpers/useAuth";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/Accordion";
import { Skeleton } from "../components/Skeleton";
import { ProjectCard } from "../components/ProjectCard";
import { MatchScore } from "../components/MatchScore";
import { Reveal } from "../components/Reveal";
import { BloomFlower } from "../components/BloomFlower";
import styles from "./_index.module.css";

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

type Audience = "experte" | "unternehmen";

const AUDIENCE: Record<
  Audience,
  { tab: string; cta: string; ctaTo: string; alt: string; altTo: string; note: string }
> = {
  experte: {
    tab: "Ich bin SAP-Experte",
    cta: "Kostenloses Expertenprofil anlegen",
    ctaTo: "/registrieren?typ=berater",
    alt: "Projekte ansehen",
    altTo: "/projekte",
    note: "Profil in zwei Minuten per Lebenslauf-Import. Keine Provision.",
  },
  unternehmen: {
    tab: "Ich suche SAP-Experten",
    cta: "Projekt kostenlos veröffentlichen",
    ctaTo: "/registrieren?typ=unternehmen",
    alt: "Experten ansehen",
    altTo: "/berater",
    note: "Ein Satz genügt, der Projektassistent erstellt die Ausschreibung.",
  },
};

// Beispielwerte für die Produktvorschau im Hero – als Beispiel gekennzeichnet.
const DEMO_CRITERIA: { text: string; ok: boolean }[] = [
  { text: "SAP-Module FI, CO, S/4HANA", ok: true },
  { text: "12 Jahre Projekterfahrung (gefordert 8+)", ok: true },
  { text: "Brownfield-Conversion-Erfahrung", ok: true },
  { text: "Branche Chemie & Pharma", ok: true },
  { text: "Verfügbar 1 Woche nach Projektstart", ok: false },
];

const DEMO_CANDIDATES = [
  { initials: "A", role: "SAP FI/CO Senior, 12 Jahre", score: 96, note: "Brownfield, Chemie & Pharma" },
  { initials: "B", role: "S/4HANA Finance Architekt, 15 Jahre", score: 91, note: "Verfügbar in 3 Wochen" },
  { initials: "C", role: "SAP CO Professional, 7 Jahre", score: 78, note: "Fehlt: Brownfield-Erfahrung" },
];

// Gewichte aus helpers/matchEngine.tsx (Punkte je Kriterium).
const WEIGHTS = [
  { label: "SAP-Module", points: 30 },
  { label: "Technologien", points: 12 },
  { label: "S/4HANA-Erfahrung", points: 8 },
  { label: "Projekterfahrung", points: 8 },
  { label: "Senioritätslevel", points: 7 },
  { label: "Branche", points: 6 },
  { label: "Standort & Remote", points: 6 },
];

const PATHS: Record<Audience, { kicker: string; title: string; steps: { title: string; text: string }[] }> = {
  experte: {
    kicker: "Für SAP-Expertinnen und -Experten",
    title: "Vom Lebenslauf zur passenden Anfrage",
    steps: [
      {
        title: "Profil anlegen",
        text: "Lebenslauf hochladen. Die KI erkennt Module, Technologien, Branchen und Referenzen und füllt Ihr Profil aus.",
      },
      {
        title: "Expertise belegen",
        text: "Optional: ein rund 15-minütiges KI-Fachinterview zu Ihren Modulen. Ab 70 Punkten trägt Ihr Profil das Abzeichen „Interview-geprüft“.",
      },
      {
        title: "Passende Projekte erhalten",
        text: "Zu jedem Projekt sehen Sie Ihren Match Score und was noch fehlt. Unternehmen schreiben Sie direkt an.",
      },
    ],
  },
  unternehmen: {
    kicker: "Für Unternehmen und Beratungshäuser",
    title: "Vom Bedarf zur Rangliste",
    steps: [
      {
        title: "Projekt beschreiben",
        text: "„SAP CO Berater, NRW, 80 % remote, ab Januar“ genügt. Der Projektassistent ergänzt Anforderungen und Tagessatz-Rahmen.",
      },
      {
        title: "Rangliste erhalten",
        text: "Alle passenden Profile, sortiert nach Match Score, mit erfüllten und fehlenden Anforderungen je Kandidat.",
      },
      {
        title: "Direkt ansprechen",
        text: "Sie schreiben die Experten selbst an. Kein Vermittler dazwischen, keine Provision.",
      },
    ],
  },
};

const COMPARE = [
  { topic: "Kosten", old: "Aufschlag auf den Tagessatz", neu: "Keine Provision, Kernfunktionen kostenlos" },
  { topic: "Auswahl", old: "Lebensläufe per E-Mail", neu: "Match Score mit Begründung je Kriterium" },
  { topic: "Kontakt", old: "Läuft über den Vermittler", neu: "Direkt zwischen Experte und Unternehmen" },
  { topic: "Fachtiefe", old: "Selbstauskunft im Lebenslauf", neu: "Verifizierte Profile, optional KI-Fachinterview" },
];

const TRUST = [
  { icon: BadgeCheck, title: "Verifizierte Profile", text: "Identität und Zertifikate werden geprüft und sichtbar gekennzeichnet." },
  { icon: ShieldCheck, title: "Geprüfte Unternehmen", text: "Unternehmensverifizierung über Handelsregisterdaten." },
  { icon: Lock, title: "DSGVO-orientiert", text: "Datensparsamkeit, Hosting-Konzept in der EU und klare Einwilligungen." },
  { icon: Scale, title: "Klare Regeln", text: "Community-Regeln, Meldefunktion und Moderation gegen Spam." },
];

const FAQ: { q: string; a: string; link?: { to: string; label: string } }[] = [
  {
    q: "Was kostet vlori?",
    a: "Alle Kernfunktionen – Profil, Projekte veröffentlichen, Match Score, Nachrichten, Community – sind kostenlos. Es gibt keine Vermittlungsprovision. Optionale Zusatzpakete folgen später; die kostenlose Nutzung bleibt uneingeschränkt.",
    link: { to: "/preise", label: "Pakete ansehen" },
  },
  {
    q: "Wie wird der Match Score berechnet?",
    a: "Die Matching Engine gewichtet mehr als 15 Kriterien, darunter SAP-Module, S/4HANA-Erfahrung, Projekterfahrung, Branche, Zertifizierungen, Sprachen, Standort und Remote-Anteil, Verfügbarkeit und Tagessatz. Der Score wird nach festen Regeln berechnet. Zu jedem Ergebnis sehen Sie, welche Anforderungen erfüllt sind und welche fehlen.",
  },
  {
    q: "Für wen ist vlori gedacht?",
    a: "Für selbstständige SAP-Beraterinnen und -Berater, Entwickler, Architekten und Projektleiter – vom Einstieg bis zur Programmleitung – sowie für Unternehmen, Beratungshäuser und Personalberatungen, die SAP-Expertise suchen.",
  },
  {
    q: "Was ist das KI-Fachinterview?",
    a: "Ein rund 15-minütiges Interview zu Ihren Schwerpunktmodulen. Die KI stellt Fragen passend zu Ihrem Profil, hakt bei vagen Antworten nach und bewertet Fachtiefe und Kommunikation. Ab 70 Punkten erhält Ihr Profil das Abzeichen „Interview-geprüft“, und das Ergebnis fließt in den Match Score ein. Sie haben drei Versuche.",
  },
  {
    q: "Was passiert mit meinen Interview-Antworten?",
    a: "Sprachaufnahmen werden nur in Text umgewandelt und nicht gespeichert. Gespeichert werden Ihre Antworten als Text und die Auswertung. Unternehmen sehen nur Gesamtpunktzahl, Einstufung und Zusammenfassung. vlori nutzt Ihre Antworten nicht zum Training von KI-Modellen.",
    link: { to: "/info/datenschutz", label: "Datenschutz" },
  },
  {
    q: "Wie werden Profile und Unternehmen verifiziert?",
    a: "Bei Expertenprofilen prüft die Redaktion Identität und Zertifikate, bei Unternehmen die Handelsregisterdaten. Verifizierte Profile erhalten ein sichtbares Abzeichen.",
    link: { to: "/info/regeln", label: "Community-Regeln" },
  },
  {
    q: "Gehört vlori zur SAP SE?",
    a: "Nein. vlori ist eine unabhängige Plattform und wird nicht von der SAP SE betrieben, gesponsert oder offiziell unterstützt. SAP-Produktnamen dienen nur der Beschreibung fachlicher Spezialisierungen.",
  },
];

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function HomePage() {
  const navigate = useNavigate();
  const { authState } = useAuth();
  const loggedIn = authState.type === "authenticated";
  const isCompany = loggedIn && authState.user.accountType === "company";

  const [audience, setAudience] = useState<Audience>(isCompany ? "unternehmen" : "experte");
  const [q, setQ] = useState("");

  const home = useQuery({ queryKey: ["home"], queryFn: () => getHome() });
  const latest = useQuery({
    queryKey: ["projects", "home-latest"],
    queryFn: () => postProjectsSearch({ sort: "neueste", limit: 4 }),
  });

  const stats = home.data?.stats;
  const counts = home.data?.moduleCounts;
  const a = AUDIENCE[audience];
  const searchTarget = audience === "experte" ? "projekte" : "berater";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    navigate(`/${searchTarget}${term ? `?q=${encodeURIComponent(term)}` : ""}`);
  };

  const withCounts = sapCatalog.modules.filter((m) => (counts?.[m.code] ?? 0) > 0);
  const moduleChips = (withCounts.length >= 6 ? withCounts : sapCatalog.modules).slice(0, 12);

  const ledger = [
    { n: stats?.openProjects, l: "offene SAP-Projekte" },
    { n: stats?.consultants, l: "Expertenprofile" },
    { n: stats?.companies, l: "Unternehmen" },
    { n: stats?.avgDayRate, l: "Ø Tagessatz offener Projekte", unit: "€" },
  ];

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "vlori",
      url: origin,
      inLanguage: "de-DE",
      potentialAction: {
        "@type": "SearchAction",
        target: `${origin}/projekte?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <>
      <Helmet>
        <title>vlori – SAP-Projekte und SAP-Experten direkt, ohne Provision</title>
        <meta
          name="description"
          content="vlori bringt SAP-Projekte und SAP-Experten direkt zusammen: Match Score mit Begründung, kostenlose Projektbörse, keine Vermittlungsprovision. Für den DACH-Raum."
        />
        <meta property="og:title" content="vlori – SAP-Projekte und SAP-Experten direkt, ohne Provision" />
        <meta
          property="og:description"
          content="Match Score mit Begründung, direkter Kontakt, keine Vermittlungsprovision."
        />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      {/* 1 — Hero: was, für wen, nächster Schritt */}
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroInner}>
          <div className={styles.heroText}>
            <p className={styles.eyebrow}>
              <span className={styles.liveDot} aria-hidden="true" />
              {stats ? `${stats.openProjects} offene SAP-Projekte` : "SAP-Projektnetzwerk für den DACH-Raum"}
              <span className={styles.eyebrowSep} aria-hidden="true" />
              ohne Provision
            </p>
            <h1 id="hero-title" className={styles.h1}>
              SAP-Projekte und SAP-Experten, die <em>wirklich zusammenpassen.</em>
            </h1>
            <p className={styles.lead}>
              vlori zeigt zu jedem Projekt und jedem Profil einen Match Score – mit Begründung, was passt und was
              fehlt. Direkter Kontakt, keine Vermittlungsprovision.
            </p>

            <div className={styles.switch} role="group" aria-label="Was trifft auf Sie zu?">
              {(Object.keys(AUDIENCE) as Audience[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`${styles.switchItem} ${audience === key ? styles.switchOn : ""}`}
                  aria-pressed={audience === key}
                  onClick={() => setAudience(key)}
                >
                  {key === "experte" ? <Briefcase size={16} aria-hidden="true" /> : <Users size={16} aria-hidden="true" />}
                  {AUDIENCE[key].tab}
                </button>
              ))}
            </div>

            <div className={styles.ctaRow}>
              <Button asChild size="lg" className={styles.ctaMain}>
                <Link to={loggedIn ? "/dashboard" : a.ctaTo}>
                  {loggedIn ? "Zu meinem Launchpad" : a.cta} <ArrowRight size={18} />
                </Link>
              </Button>
              <Link to={a.altTo} className={styles.ctaAlt}>
                {a.alt}
              </Link>
            </div>
            {!loggedIn && <p className={styles.ctaNote}>{a.note}</p>}
          </div>

          {/* Produkt statt Stockfoto: die Match-Analyse selbst */}
          <div className={styles.product} key={audience} aria-label="Beispiel einer Match-Analyse">
            <div className={styles.productBar}>
              <span>{audience === "experte" ? "Match-Analyse" : "Kandidaten-Rangliste"}</span>
              <span className={styles.demoTag}>Beispiel</span>
            </div>
            {audience === "experte" ? (
              <div className={styles.productBody}>
                <div className={styles.productHead}>
                  <MatchScore score={96} size="lg" label className={styles.ring} />
                  <div>
                    <p className={styles.productTitle}>Senior SAP FI/CO Berater, S/4HANA Brownfield</p>
                    <p className={styles.productSub}>Chemie & Pharma · Mannheim · 70 % remote</p>
                  </div>
                </div>
                <ul className={styles.criteria}>
                  {DEMO_CRITERIA.map((c, i) => (
                    <li key={c.text} style={{ ["--i" as string]: i }}>
                      {c.ok ? (
                        <CheckCircle2 size={17} className={styles.ok} aria-label="erfüllt" />
                      ) : (
                        <CircleDashed size={17} className={styles.part} aria-label="teilweise erfüllt" />
                      )}
                      <span>{c.text}</span>
                    </li>
                  ))}
                </ul>
                <p className={styles.productFoot}>Vier Anforderungen erfüllt, eine offen: die Verfügbarkeit.</p>
              </div>
            ) : (
              <div className={styles.productBody}>
                <p className={styles.productTitle}>SAP FI/CO, S/4HANA Brownfield</p>
                <p className={styles.productSub}>Sortiert nach Match Score</p>
                <ol className={styles.ranking}>
                  {DEMO_CANDIDATES.map((c, i) => (
                    <li key={c.initials} style={{ ["--i" as string]: i }}>
                      <span className={styles.rank}>{i + 1}</span>
                      <span className={styles.avatar} aria-hidden="true">
                        {c.initials}
                      </span>
                      <span className={styles.candText}>
                        <strong>{c.role}</strong>
                        <span>{c.note}</span>
                      </span>
                      <MatchScore score={c.score} size="sm" />
                    </li>
                  ))}
                </ol>
                <p className={styles.productFoot}>Ändert sich eine Anforderung, sortiert sich die Liste sofort neu.</p>
              </div>
            )}
          </div>
        </div>

        {/* Kontobuch-Zeile: echte Zahlen aus der Plattform */}
        <dl className={styles.ledger} aria-label="Aktuelle Zahlen der Plattform">
          {ledger.map((s) => (
            <div key={s.l} className={styles.ledgerCell}>
              <dd className={styles.ledgerNum}>
                {s.n === undefined || s.n === null ? "–" : s.n.toLocaleString("de-DE")}
                {s.unit && s.n ? <span className={styles.ledgerUnit}> {s.unit}</span> : null}
              </dd>
              <dt className={styles.ledgerLabel}>{s.l}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* 2 — Aktuelle Projekte + Suche */}
      <section className={styles.section} aria-labelledby="latest-title">
        <div className={styles.container}>
          <div className={styles.sectionHead}>
            <div>
              <p className={styles.kicker}>Projektbörse</p>
              <h2 id="latest-title" className={styles.h2}>
                Aktuelle SAP-Projekte
              </h2>
              <p className={styles.sectionLead}>
                Mit Tagessatz, Remote-Anteil und Startdatum. Angemeldet sehen Sie zu jedem Projekt Ihren Match Score.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link to="/projekte">
                Alle Projekte <ArrowRight size={16} />
              </Link>
            </Button>
          </div>

          <form className={styles.search} onSubmit={submit} role="search" aria-label="SAP-Suche">
            <Search size={18} className={styles.searchIcon} aria-hidden="true" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={
                audience === "experte" ? "Projekt suchen, z. B. S/4HANA Conversion" : "Experten suchen, z. B. EWM Senior"
              }
              aria-label="Suchbegriff"
              className={styles.searchInput}
            />
            <Button type="submit" className={styles.searchBtn}>
              {audience === "experte" ? "Projekte finden" : "Experten finden"}
            </Button>
          </form>

          <ul className={styles.chips} aria-label="Projekte nach SAP-Modul">
            {moduleChips.map((m) => (
              <li key={m.code}>
                <Link to={`/projekte?module=${encodeURIComponent(m.code)}`} className={styles.chip} title={m.name}>
                  {m.code}
                  {counts?.[m.code] ? <span className={styles.chipCount}>{counts[m.code]}</span> : null}
                </Link>
              </li>
            ))}
          </ul>

          <div className={styles.projectList}>
            {latest.isFetching && !latest.data ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className={styles.cardSkeleton} />)
            ) : latest.error ? (
              <div className={styles.empty}>
                <p>Die Projekte konnten gerade nicht geladen werden.</p>
                <Button variant="outline" size="sm" onClick={() => latest.refetch()}>
                  Erneut laden
                </Button>
              </div>
            ) : latest.data && latest.data.projects.length > 0 ? (
              latest.data.projects.slice(0, 4).map((p) => <ProjectCard key={p.id} project={p} />)
            ) : (
              <div className={styles.empty}>
                <p>Aktuell sind keine Projekte ausgeschrieben.</p>
                <Button asChild size="sm">
                  <Link to={isCompany ? "/projekte/neu" : "/registrieren?typ=unternehmen"}>
                    Erstes Projekt veröffentlichen
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3 — Der Score legt seine Rechnung offen */}
      <section className={`${styles.section} ${styles.ink}`} aria-labelledby="score-title">
        <div className={`${styles.container} ${styles.scoreGrid}`}>
          <div>
            <p className={styles.kicker}>Match Score</p>
            <h2 id="score-title" className={styles.h2}>
              Ein Score, der seine Rechnung offenlegt.
            </h2>
            <p className={styles.sectionLead}>
              Kein Bauchgefühl und keine Blackbox: Der Score wird nach festen Regeln aus mehr als 15 Kriterien
              berechnet. Beide Seiten sehen dieselbe Zahl und dieselbe Begründung.
            </p>
            <ul className={styles.limits}>
              <li>
                <span className={styles.limitNum}>45 %</span>
                <span>Obergrenze, wenn kein einziges gefordertes Modul abgedeckt ist.</span>
              </li>
              <li>
                <span className={styles.limitNum}>69 %</span>
                <span>Obergrenze, wenn die Vertragsart nicht passt.</span>
              </li>
            </ul>
          </div>
          <Reveal className={styles.weights}>
            <p className={styles.weightsTitle}>Die sieben stärksten Kriterien</p>
            <ul>
              {WEIGHTS.map((w) => (
                <li key={w.label}>
                  <span className={styles.weightLabel}>{w.label}</span>
                  <span className={styles.weightBar} aria-hidden="true">
                    <span style={{ width: `${(w.points / 30) * 100}%` }} />
                  </span>
                  <span className={styles.weightPts}>{w.points}</span>
                </li>
              ))}
            </ul>
            <p className={styles.weightsNote}>
              Gewichtspunkte je Kriterium. Dazu kommen unter anderem Zertifikate, Sprachen, Verfügbarkeit und
              Tagessatz.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 4 — Zwei Wege */}
      <section className={styles.section} aria-labelledby="paths-title">
        <div className={styles.container}>
          <p className={styles.kicker}>So funktioniert es</p>
          <h2 id="paths-title" className={styles.h2}>
            Zwei Seiten, je drei Schritte.
          </h2>
          <div className={styles.paths}>
            {(Object.keys(PATHS) as Audience[]).map((key) => {
              const p = PATHS[key];
              return (
                <Reveal key={key} className={`${styles.path} ${audience === key ? styles.pathOn : ""}`}>
                  <p className={styles.pathKicker}>{p.kicker}</p>
                  <h3 className={styles.pathTitle}>{p.title}</h3>
                  <ol className={styles.steps}>
                    {p.steps.map((s, i) => (
                      <li key={s.title}>
                        <span className={styles.stepNum}>{String(i + 1).padStart(2, "0")}</span>
                        <div>
                          <h4>{s.title}</h4>
                          <p>{s.text}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                  <Button asChild variant={audience === key ? "primary" : "outline"}>
                    <Link to={loggedIn ? "/dashboard" : AUDIENCE[key].ctaTo}>
                      {loggedIn ? "Zu meinem Launchpad" : AUDIENCE[key].cta} <ArrowRight size={16} />
                    </Link>
                  </Button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5 — Vergleich */}
      <section className={`${styles.section} ${styles.band}`} aria-labelledby="compare-title">
        <div className={styles.container}>
          <p className={styles.kicker}>Ohne Vermittler</p>
          <h2 id="compare-title" className={styles.h2}>
            Der übliche Weg. Und der direkte.
          </h2>
          <div className={styles.compare} role="table" aria-label="Vergleich klassische Vermittlung und vlori">
            <div className={`${styles.compareRow} ${styles.compareHead}`} role="row">
              <span role="columnheader" />
              <span role="columnheader">Klassische Vermittlung</span>
              <span role="columnheader" className={styles.compareBrand}>
                vlori
              </span>
            </div>
            {COMPARE.map((c) => (
              <div key={c.topic} className={styles.compareRow} role="row">
                <span role="rowheader" className={styles.compareTopic}>
                  {c.topic}
                </span>
                <span role="cell" className={styles.compareOld}>
                  <Minus size={15} aria-hidden="true" /> {c.old}
                </span>
                <span role="cell" className={styles.compareNew}>
                  <Check size={16} aria-hidden="true" /> {c.neu}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6 — Vertrauen */}
      <section className={styles.section} aria-labelledby="trust-title">
        <div className={styles.container}>
          <p className={styles.kicker}>Vertrauen</p>
          <h2 id="trust-title" className={styles.h2}>
            Geprüft, bevor es sichtbar wird.
          </h2>
          <ul className={styles.trust}>
            {TRUST.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <Icon size={20} aria-hidden="true" />
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className={styles.independent}>
            vlori ist eine unabhängige Plattform und wird nicht von der SAP SE betrieben, gesponsert oder offiziell
            unterstützt.
          </p>
        </div>
      </section>

      {/* 7 — FAQ */}
      <section className={`${styles.section} ${styles.band}`} aria-labelledby="faq-title">
        <div className={`${styles.container} ${styles.faqGrid}`}>
          <div>
            <p className={styles.kicker}>Fragen</p>
            <h2 id="faq-title" className={styles.h2}>
              Was Sie vorher wissen wollen.
            </h2>
          </div>
          <Accordion type="single" collapsible className={styles.faq}>
            {FAQ.map((f, i) => (
              <AccordionItem key={f.q} value={`faq-${i}`}>
                <AccordionTrigger>{f.q}</AccordionTrigger>
                <AccordionContent>
                  <p>{f.a}</p>
                  {f.link && (
                    <Link to={f.link.to} className={styles.faqLink}>
                      {f.link.label} <ArrowRight size={14} />
                    </Link>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* 8 — Abschluss */}
      <section className={styles.final} aria-labelledby="final-title">
        <div className={styles.finalInner}>
          <BloomFlower size={72} animate delay={200} />
          <h2 id="final-title" className={styles.finalTitle}>
            Finden Sie heraus, was zu Ihnen passt.
          </h2>
          <div className={styles.finalCtas}>
            <Button asChild size="lg">
              <Link to={loggedIn ? "/dashboard" : AUDIENCE.experte.ctaTo}>
                {loggedIn ? "Zu meinem Launchpad" : AUDIENCE.experte.cta} <ArrowRight size={18} />
              </Link>
            </Button>
            {!loggedIn && (
              <Button asChild size="lg" variant="outline">
                <Link to={AUDIENCE.unternehmen.ctaTo}>{AUDIENCE.unternehmen.cta}</Link>
              </Button>
            )}
          </div>
          <p className={styles.finalNote}>Kostenlos. Ohne Vermittlungsprovision.</p>
        </div>
      </section>
    </>
  );
}
