import React from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useQuery } from "@tanstack/react-query";
import {
  Target, Search, Bookmark, Radar, UserRound, Send, IdCard, MessageSquare, Bell, Network, Users,
  CalendarDays, Gauge, Calculator, CalendarClock, FileText, BarChart3, Briefcase, Plus, Building2,
  UsersRound, Inbox, Zap, Layers, ShieldCheck, ListChecks, ArrowRight, MapPin, Wifi, Sparkles, Mic,
} from "lucide-react";
import { getLaunchpad, ConsultantTiles, CompanyTiles } from "../endpoints/launchpad_GET.schema";
import { useAuth } from "../helpers/useAuth";
import { sapCatalog } from "../helpers/sapCatalog";
import { LaunchpadTile } from "../components/LaunchpadTile";
import { TileBars, TileProgress, TileSteps, TileAvatars, TileNote } from "../components/TileVisuals";
import { MatchScore } from "../components/MatchScore";
import { Skeleton } from "../components/Skeleton";
import { Button } from "../components/Button";
import { BloomFlower } from "../components/BloomFlower";
import styles from "./dashboard.module.css";

const greeting = () => {
  const h = new Date().getHours();
  return h >= 5 && h < 11 ? "Guten Morgen" : h >= 11 && h < 18 ? "Guten Tag" : "Guten Abend";
};

const Group = ({ title, hint, icon, children }: { title: string; hint?: string; icon: React.ReactNode; children: React.ReactNode }) => (
  <section className={styles.group}>
    <div className={styles.groupHead}>
      <span className={styles.groupIcon}>{icon}</span>
      <h2 className={styles.groupTitle}>{title}</h2>
      {hint && <span className={styles.groupHint}>{hint}</span>}
    </div>
    <div className={styles.tiles}>{children}</div>
  </section>
);

export default function LaunchpadPage() {
  const { authState } = useAuth();
  const user = authState.type === "authenticated" ? authState.user : null;
  const { data, error } = useQuery({ queryKey: ["launchpad"], queryFn: () => getLaunchpad() });
  const bloom = data?.kind === "consultant" ? Math.max(0.15, data.completeness / 100) : 1;

  return (
    <div className={styles.page}>
      <Helmet>
        <title>Launchpad – vlori</title>
      </Helmet>
      <header className={styles.shellBar}>
        <div className={styles.shellInner}>
          <div className={styles.hello}>
            <span className={styles.flower}>
              <BloomFlower size={56} bloom={bloom} />
            </span>
            <div>
              <p className={styles.role}>{user?.accountType === "company" ? "Projektanbieter · Launchpad" : "SAP-Berater/in · Launchpad"}</p>
              <h1 className={styles.h1}>
                {greeting()}, {user?.displayName.split(" ")[0] ?? ""}
              </h1>
              <p className={styles.date}>
                {new Date().toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              </p>
            </div>
          </div>
          <Link to="/uebersicht" className={styles.quickLink}>
            <ListChecks size={15} /> Tabellen-Übersicht
          </Link>
        </div>
      </header>

      <div className={styles.body}>
        {error ? (
          <p className={styles.error}>{error.message}</p>
        ) : !data ? (
          <>
            <Skeleton className={styles.skHero} />
            <div className={styles.tiles}>
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className={styles.skTile} />
              ))}
            </div>
          </>
        ) : data.kind === "consultant" ? (
          <ConsultantLaunchpad d={data} userId={user?.id ?? 0} isAdmin={user?.role === "admin"} />
        ) : (
          <CompanyLaunchpad d={data} />
        )}
      </div>
    </div>
  );
}

function NextStep({ d }: { d: ConsultantTiles }) {
  const step =
    d.completeness < 100
      ? { k: "Profil", t: `Profil zu ${d.completeness} % vollständig`, x: d.missingTop ? `Als Nächstes: ${d.missingTop}. Jede Angabe verbessert Ihre Matches.` : "", to: "/profil/bearbeiten", cta: "Profil vervollständigen" }
      : d.interviews > 0
        ? { k: "Interview", t: `${d.interviews} Interview${d.interviews > 1 ? "s" : ""} offen`, x: "Bereiten Sie sich vor und stimmen Sie Termine im Postfach ab.", to: "/uebersicht?tab=bewerbungen", cta: "Bewerbungen öffnen" }
        : d.unreadMessages > 0
          ? { k: "Postfach", t: `${d.unreadMessages} ungelesene Nachricht${d.unreadMessages > 1 ? "en" : ""}`, x: "Unternehmen warten auf Ihre Antwort.", to: "/nachrichten", cta: "Nachrichten lesen" }
          : { k: "Projekte", t: `${d.strongMatches} starke Matches warten`, x: "Bekunden Sie Interesse, solange die Projekte frisch sind.", to: "/match-center", cta: "Zum Match Center" };
  return (
    <div className={styles.nextCard}>
      <p className={styles.cardKicker}>Ihr nächster Schritt · {step.k}</p>
      <h3 className={styles.nextTitle}>{step.t}</h3>
      <p className={styles.nextText}>{step.x}</p>
      <div className={styles.nextMeta}>
        <div className={styles.metaItem}>
          <span>{d.openApplications}</span>offene Bewerbungen
        </div>
        <div className={styles.metaItem}>
          <span>{d.unreadMessages}</span>Nachrichten
        </div>
        <div className={styles.metaItem}>
          <span>{d.connections}</span>Kontakte
        </div>
      </div>
      <Button asChild className={styles.nextBtn}>
        <Link to={step.to}>
          {step.cta} <ArrowRight size={15} />
        </Link>
      </Button>
    </div>
  );
}

function ConsultantLaunchpad({ d, userId, isAdmin }: { d: ConsultantTiles; userId: number; isAdmin: boolean }) {
  return (
    <>
      <section className={styles.hero} aria-label="Für Sie heute">
        <div className={styles.topCard}>
          <div className={styles.cardHead}>
            <div>
              <p className={styles.cardKicker}>Für Sie heute</p>
              <h3 className={styles.cardTitle}>Ihre besten Matches</h3>
            </div>
            <Link to="/match-center" className={styles.cardLink}>
              Alle Top 10 <ArrowRight size={14} />
            </Link>
          </div>
          {d.topMatches.length === 0 ? (
            <div className={styles.emptyHero}>
              <Sparkles size={20} />
              <p>Tragen Sie Ihre SAP-Module ein – dann erscheinen hier Ihre passenden Projekte.</p>
              <Button asChild size="sm">
                <Link to="/profil/bearbeiten">Skill-Profil pflegen</Link>
              </Button>
            </div>
          ) : (
            <ol className={styles.topList}>
              {d.topMatches.map((m, i) => (
                <li key={m.id}>
                  <Link to={`/projekte/${m.id}`} className={styles.topItem}>
                    <span className={styles.topRank}>{i + 1}</span>
                    <MatchScore score={m.score} size="md" />
                    <span className={styles.topText}>
                      <strong>{m.title}</strong>
                      <span>
                        {m.companyName} · <MapPin size={12} /> {m.city} · <Wifi size={12} /> {sapCatalog.remoteLabel(m.remotePercent)}
                      </span>
                    </span>
                    <span className={styles.topLabel}>{m.label}</span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </div>
        <NextStep d={d} />
      </section>

      <Group title="Matching" hint="Projekte, die zu Ihrem Profil passen" icon={<Target size={15} />}>
        <LaunchpadTile
          to="/match-center"
          color="blue"
          title="Match Center"
          subtitle="Top 10 Projekte"
          icon={<Target />}
          kpi={d.bestScore}
          unit="%"
          tone="accent"
          visual={<TileBars values={d.scoreBuckets} labels={["<50", "50+", "65+", "80+"]} />}
          footer={d.bestScore === null ? "Profil ergänzen, um zu starten" : `${d.strongMatches} Projekte ≥ 80 %`}
        />
        <LaunchpadTile
          to="/projekte"
          color="teal"
          title="Projektsuche"
          subtitle="Alle SAP-Projekte"
          icon={<Search />}
          kpi={d.openProjects}
          visual={<TileNote>Filter nach Modul, Remote, Start, Tagessatz und Branche.</TileNote>}
          footer={`${d.newProjects} neu diese Woche`}
          badge={d.newProjects}
        />
        <LaunchpadTile
          to="/uebersicht?tab=merkliste"
          color="amber"
          title="Merkliste"
          subtitle="Gemerkte Projekte"
          icon={<Bookmark />}
          kpi={d.saved}
          visual={<TileNote>Projekte zum späteren Vergleichen und Bewerben.</TileNote>}
          footer="gespeichert"
        />
        <LaunchpadTile
          to="/uebersicht?tab=suchauftraege"
          color="violet"
          title="Suchaufträge"
          subtitle="Automatische Hinweise"
          icon={<Radar />}
          kpi={d.searchAgents}
          visual={<TileNote>Benachrichtigt Sie bei neuen passenden Projekten.</TileNote>}
          footer="aktiv"
        />
      </Group>

      <Group title="Mein Profil & Bewerbungen" hint="Stammdaten pflegen – jede Angabe verbessert Ihre Matches" icon={<UserRound size={15} />}>
        <LaunchpadTile
          to="/profil/bearbeiten"
          color="green"
          title="Skill-Profil"
          subtitle="Module, Skills, Zertifikate"
          icon={<UserRound />}
          kpi={d.completeness}
          unit="%"
          tone={d.completeness >= 85 ? "good" : "warn"}
          visual={<TileProgress value={d.completeness} label={d.missingTop ? `Fehlt: ${d.missingTop}` : "Vollständig gepflegt"} />}
          footer="Mit KI-Lebenslauf-Import"
        />
        <LaunchpadTile
          to="/interview"
          color="teal"
          title="KI-Fachinterview"
          subtitle="Expertise belegen"
          icon={<Mic />}
          kpi={d.interviewScore}
          unit={d.interviewScore !== null ? "/100" : undefined}
          tone={d.interviewScore === null ? "neutral" : d.interviewScore >= 70 ? "good" : "warn"}
          visual={
            <TileNote>
              {d.interviewScore === null
                ? "15 Minuten Fachfragen zu Ihren Modulen – per Text oder Sprache."
                : d.interviewScore >= 70
                  ? "Ihr Profil trägt das Abzeichen „Interview-geprüft“."
                  : "Ab 70 Punkten erhalten Sie das Abzeichen „Interview-geprüft“."}
            </TileNote>
          }
          footer={d.interviewScore === null ? "Jetzt starten" : "Ergebnis ansehen"}
        />
        <LaunchpadTile
          to="/uebersicht?tab=bewerbungen"
          color="rose"
          title="Meine Bewerbungen"
          subtitle="Interessenbekundungen"
          icon={<Send />}
          kpi={d.openApplications}
          visual={
            <TileSteps
              steps={[
                { label: "Neu", value: d.funnel.eingereicht },
                { label: "Gesichtet", value: d.funnel.gesichtet },
                { label: "Interview", value: d.funnel.interview },
                { label: "Zusage", value: d.funnel.zusage },
              ]}
            />
          }
          footer="offen"
        />
        <LaunchpadTile
          to={`/berater/${userId}`}
          color="slate"
          title="Mein Expertenprofil"
          subtitle="So sehen Unternehmen Sie"
          icon={<IdCard />}
          visual={<TileNote>{d.verified ? "Ihr Profil trägt das Verifiziert-Abzeichen." : "Lassen Sie Ihr Profil verifizieren – das schafft Vertrauen."}</TileNote>}
          footer={d.verified ? "Verifiziert ✓" : "Noch nicht verifiziert"}
        />
      </Group>

      <Group title="Kommunikation & Netzwerk" icon={<MessageSquare size={15} />}>
        <LaunchpadTile to="/nachrichten" color="blue" title="Nachrichten" subtitle="Unterhaltungen" icon={<MessageSquare />} kpi={d.unreadMessages} visual={<TileNote>Direkt mit Projektanbietern schreiben.</TileNote>} footer="ungelesen" badge={d.unreadMessages} />
        <LaunchpadTile to="/benachrichtigungen" color="amber" title="Hinweise" subtitle="Alerts & Updates" icon={<Bell />} kpi={d.unreadNotifications} visual={<TileNote>Neue Matches, Status-Änderungen, Anfragen.</TileNote>} footer="ungelesen" />
        <LaunchpadTile
          to="/netzwerk"
          color="teal"
          title="Netzwerk"
          subtitle="Kontakte"
          icon={<Network />}
          kpi={d.connections}
          visual={<TileNote>{d.pendingConnections ? `${d.pendingConnections} Vernetzungsanfrage(n) warten auf Sie.` : "Kollegen aus Ihren Modulen finden."}</TileNote>}
          footer="Kontakte"
          badge={d.pendingConnections}
        />
        <LaunchpadTile to="/community" color="violet" title="Community" subtitle="Fachgruppen & Fragen" icon={<Users />} visual={<TileNote>Best Practices, Fragen und Erfahrungsberichte je Modul.</TileNote>} footer="Wissen teilen" />
        <LaunchpadTile to="/wissen" color="green" title="Events" subtitle="Webinare & Stammtische" icon={<CalendarDays />} kpi={d.upcomingEvents} visual={<TileNote>Online und vor Ort im DACH-Raum.</TileNote>} footer="anstehend" />
        {isAdmin && <LaunchpadTile to="/admin" color="rose" title="Moderation" subtitle="Betreiber" icon={<ShieldCheck />} visual={<TileNote>Meldungen prüfen und Profile verifizieren.</TileNote>} footer="Admin" />}
      </Group>

      <Group title="Demnächst" hint="In Vorbereitung für Version 2" icon={<Sparkles size={15} />}>
        <LaunchpadTile soon title="Kapazität" subtitle="Freie Stunden pro Woche" icon={<Gauge />} visual={<TileNote>Auslastung planen, wird Teil des Matchings.</TileNote>} />
        <LaunchpadTile soon title="Tagessatz & Umsatz" subtitle="Szenarien rechnen" icon={<Calculator />} visual={<TileNote>Satz × Auslastung = Monatsumsatz.</TileNote>} />
        <LaunchpadTile soon title="Kalender & Teams" subtitle="Outlook-Sync" icon={<CalendarClock />} visual={<TileNote>Termine synchronisieren, Teams-Meetings planen.</TileNote>} />
        <LaunchpadTile soon title="Dokumente" subtitle="Lebenslauf, Zertifikate" icon={<FileText />} visual={<TileNote>Nachweise sicher ablegen und freigeben.</TileNote>} />
        <LaunchpadTile soon title="Analytics" subtitle="Markt & Nachfrage" icon={<BarChart3 />} visual={<TileNote>Welche SAP-Skills gerade gefragt sind.</TileNote>} />
      </Group>
    </>
  );
}

function CompanyLaunchpad({ d }: { d: CompanyTiles }) {
  return (
    <>
      <section className={styles.hero} aria-label="Für Sie heute">
        <div className={styles.topCard}>
          <div className={styles.cardHead}>
            <div>
              <p className={styles.cardKicker}>Für Sie heute</p>
              <h3 className={styles.cardTitle}>Ihre stärksten Kandidaten</h3>
            </div>
            <Link to="/kandidaten" className={styles.cardLink}>
              Kandidaten-Cockpit <ArrowRight size={14} />
            </Link>
          </div>
          {d.topCandidates.length === 0 ? (
            <div className={styles.emptyHero}>
              <Sparkles size={20} />
              <p>Veröffentlichen Sie ein Projekt – hier erscheinen sofort die passendsten SAP-Experten.</p>
              <Button asChild size="sm">
                <Link to="/projekte/neu">Projekt anlegen</Link>
              </Button>
            </div>
          ) : (
            <ol className={styles.topList}>
              {d.topCandidates.map((c, i) => (
                <li key={c.userId}>
                  <Link to={`/berater/${c.userId}?projectId=${c.projectId}`} className={styles.topItem}>
                    <span className={styles.topRank}>{i + 1}</span>
                    <MatchScore score={c.score} size="md" />
                    <span className={styles.topText}>
                      <strong>{c.name}</strong>
                      <span>
                        {c.headline} · für „{c.projectTitle}“
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </div>
        <div className={styles.nextCard}>
          <p className={styles.cardKicker}>Besetzungsstand</p>
          <h3 className={styles.nextTitle}>Ihre offenen Projekte</h3>
          {d.projectFill.length === 0 ? (
            <p className={styles.nextText}>Noch keine offenen Projekte.</p>
          ) : (
            <ul className={styles.fillList}>
              {d.projectFill.map((p) => (
                <li key={p.id}>
                  <Link to={`/kandidaten?projectId=${p.id}`} className={styles.fillTitle}>
                    {p.title}
                  </Link>
                  <div className={styles.fillRow}>
                    <span className={styles.fillBar}>
                      <span style={{ width: `${p.best}%` }} />
                    </span>
                    <span className={styles.fillNum}>{p.best} %</span>
                  </div>
                  <span className={styles.fillMeta}>bester Kandidat · {p.applicants} Interessent{p.applicants === 1 ? "" : "en"}</span>
                </li>
              ))}
            </ul>
          )}
          <Button asChild className={styles.nextBtn}>
            <Link to="/projekte/neu">
              <Plus size={15} /> Neues Projekt
            </Link>
          </Button>
        </div>
      </section>

      <Group title="Matching & Kandidaten" hint="Die passenden SAP-Experten für Ihre Projekte" icon={<Target size={15} />}>
        <LaunchpadTile
          to="/kandidaten"
          color="blue"
          title="Kandidaten-Cockpit"
          subtitle="Top 10 je Projekt"
          icon={<Target />}
          kpi={d.strongCandidates}
          tone="accent"
          visual={<TileAvatars names={d.topCandidates.map((c) => c.name)} more={Math.max(0, d.strongCandidates - d.topCandidates.length)} />}
          footer={`≥ 80 % Match · ${d.favorites} Favoriten`}
        />
        <LaunchpadTile
          to="/uebersicht"
          color="rose"
          title="Bewerbungen"
          subtitle="Interessenbekundungen"
          icon={<Inbox />}
          kpi={d.newApplicants}
          visual={<TileProgress value={d.applicants ? (d.interviews / d.applicants) * 100 : 0} label={`${d.interviews} von ${d.applicants} im Interview`} />}
          footer="neu eingegangen"
          badge={d.newApplicants}
        />
        <LaunchpadTile to="/berater" color="teal" title="Talentpool" subtitle="Beratersuche" icon={<UsersRound />} kpi={d.talentPool} visual={<TileNote>Alle Profile, nach Match zu Ihrem Projekt sortierbar.</TileNote>} footer="Expertenprofile" />
      </Group>

      <Group title="Projekte" hint="Anforderungen pflegen – jede Angabe schärft das Matching" icon={<Briefcase size={15} />}>
        <LaunchpadTile
          to="/uebersicht"
          color="green"
          title="Projektportfolio"
          subtitle="Status & Besetzung"
          icon={<Briefcase />}
          kpi={d.openProjects}
          visual={<TileProgress value={d.totalProjects ? (d.openProjects / d.totalProjects) * 100 : 0} label={`${d.openProjects} von ${d.totalProjects} offen`} />}
          footer="offene Projekte"
        />
        <LaunchpadTile to="/projekte/neu" color="violet" title="Projekt anlegen" subtitle="KI-Projektassistent" icon={<Plus />} visual={<TileNote>„SAP CO Berater, NRW, 80 % Remote, ab Januar“ genügt.</TileNote>} footer="In einem Satz beschreiben" />
        <LaunchpadTile
          to={d.companyId ? `/unternehmen/${d.companyId}` : "/profil/bearbeiten"}
          color="slate"
          title="Unternehmensprofil"
          subtitle={d.companyName ?? ""}
          icon={<Building2 />}
          visual={<TileNote>{d.verified ? "Ihr Unternehmen ist verifiziert." : "Verifizierung stärkt das Vertrauen der Berater."}</TileNote>}
          footer={d.verified ? "Verifiziert ✓" : "Noch nicht verifiziert"}
        />
      </Group>

      <Group title="Kommunikation" icon={<MessageSquare size={15} />}>
        <LaunchpadTile to="/nachrichten" color="blue" title="Nachrichten" subtitle="Unterhaltungen" icon={<MessageSquare />} kpi={d.unreadMessages} visual={<TileNote>Direkt mit Kandidaten schreiben.</TileNote>} footer="ungelesen" badge={d.unreadMessages} />
        <LaunchpadTile to="/benachrichtigungen" color="amber" title="Hinweise" subtitle="Alerts & Updates" icon={<Bell />} kpi={d.unreadNotifications} visual={<TileNote>Neue Bewerbungen und Talente.</TileNote>} footer="ungelesen" />
        <LaunchpadTile to="/community" color="violet" title="Community" subtitle="Fachgruppen & Fragen" icon={<Users />} visual={<TileNote>Sichtbar werden als attraktiver Projektgeber.</TileNote>} footer="Wissen teilen" />
        <LaunchpadTile to="/wissen" color="green" title="Events" subtitle="Webinare & Stammtische" icon={<CalendarDays />} kpi={d.upcomingEvents} visual={<TileNote>Talente persönlich kennenlernen.</TileNote>} footer="anstehend" />
      </Group>

      <Group title="Demnächst" hint="In Vorbereitung für Version 2" icon={<Sparkles size={15} />}>
        <LaunchpadTile soon title="Micro-Projects" subtitle="Kleine SAP-Aufgaben" icon={<Zap />} visual={<TileNote>Kurze Einsätze an Experten mit Restkapazität.</TileNote>} />
        <LaunchpadTile soon title="Ressourcenplanung" subtitle="Bedarf vs. Experten" icon={<Layers />} visual={<TileNote>Engpässe über mehrere Projekte erkennen.</TileNote>} />
        <LaunchpadTile soon title="Kalender & Teams" subtitle="Gespräche planen" icon={<CalendarClock />} visual={<TileNote>Kennenlerngespräche als Teams-Meeting.</TileNote>} />
        <LaunchpadTile soon title="Analytics" subtitle="Markt & Besetzung" icon={<BarChart3 />} visual={<TileNote>Time-to-Hire und Skill-Nachfrage.</TileNote>} />
      </Group>
    </>
  );
}
