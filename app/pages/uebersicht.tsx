import { Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Plus, Search, Sparkles, Users, Eye, Briefcase, CalendarClock, Bookmark, BellRing, Network,
  ArrowRight, BadgeCheck, Trash2, Lock,
} from "lucide-react";
import { getDashboard, ConsultantDashboard, CompanyDashboard } from "../endpoints/dashboard_GET.schema";
import { postSearchAgentDelete } from "../endpoints/search_agents/delete_POST.schema";
import { postApplicationStatus } from "../endpoints/applications/update_status_POST.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { PageHeader } from "../components/PageHeader";
import { Panel } from "../components/Panel";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { Progress } from "../components/Progress";
import { Skeleton } from "../components/Skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/Tabs";
import { ProjectCard } from "../components/ProjectCard";
import { MatchScore } from "../components/MatchScore";
import { VerifiedBadge } from "../components/VerifiedBadge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/Select";
import styles from "./uebersicht.module.css";

const STATUS_VARIANT: Record<string, "primary" | "secondary" | "success" | "warning" | "destructive" | "outline"> = {
  eingereicht: "outline",
  gesichtet: "secondary",
  interview: "primary",
  zusage: "success",
  absage: "destructive",
};

export default function DashboardPage() {
  const { data, isFetching, error } = useQuery({ queryKey: ["dashboard"], queryFn: () => getDashboard() });

  return (
    <>
      <Helmet>
        <title>Dashboard – vlori</title>
      </Helmet>
      {!data ? (
        <div className={styles.container}>
          {error ? (
            <p className={styles.error}>{error.message}</p>
          ) : (
            <div className={styles.loading}>
              <Skeleton className={styles.skHead} />
              <div className={styles.statsRow}>
                {[0, 1, 2, 3].map((i) => <Skeleton key={i} className={styles.skStat} />)}
              </div>
              <Skeleton className={styles.skBlock} />
            </div>
          )}
        </div>
      ) : data.kind === "consultant" ? (
        <ConsultantView d={data} fetching={isFetching} />
      ) : (
        <CompanyView d={data} fetching={isFetching} />
      )}
    </>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number | string }) {
  return (
    <div className={styles.stat}>
      <span className={styles.statIcon}>{icon}</span>
      <span className={styles.statValue}>{value}</span>
      <span className={styles.statLabel}>{label}</span>
    </div>
  );
}

function Notifications({ items }: { items: ConsultantDashboard["notifications"] }) {
  return (
    <Panel title={<><BellRing size={17} /> Aktuelles</>} action={<Link to="/benachrichtigungen" className={styles.more}>Alle</Link>}>
      {items.length === 0 ? (
        <p className={styles.muted}>Keine Benachrichtigungen.</p>
      ) : (
        <ul className={styles.notes}>
          {items.map((n) => (
            <li key={n.id} className={n.isRead ? "" : styles.unread}>
              {n.link ? <Link to={n.link}>{n.title}</Link> : <strong>{n.title}</strong>}
              <p>{n.body}</p>
              <span>{sapCatalog.timeAgo(n.createdAt)}</span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function ComingSoon() {
  return (
    <Panel className={styles.premium}>
      <p className={styles.premiumKicker}><Lock size={13} /> Demnächst verfügbar</p>
      <h3>Premium & Pakete</h3>
      <p>Hervorgehobene Profile und Projekte, Recruiting-Abos und Profil-Statistiken. Die Basisnutzung bleibt dauerhaft kostenlos.</p>
      <Link to="/preise" className={styles.more}>Mehr erfahren <ArrowRight size={14} /></Link>
    </Panel>
  );
}

function ConsultantView({ d, fetching }: { d: ConsultantDashboard; fetching: boolean }) {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") ?? "uebersicht";
  const qc = useQueryClient();
  const delAgent = useMutation({
    mutationFn: (id: number) => postSearchAgentDelete({ id }),
    onSuccess: () => {
      toast.success("Suchauftrag gelöscht");
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <>
      <PageHeader
        kicker="Berater-Dashboard"
        title={<>Guten Tag, {d.name.split(" ")[0]}</>}
        subtitle="Ihre Matches, Bewerbungen und Suchaufträge auf einen Blick."
        actions={
          <>
            <Button asChild variant="outline"><Link to="/profil/bearbeiten">Profil bearbeiten</Link></Button>
            <Button asChild><Link to="/projekte"><Search size={16} /> Projekte finden</Link></Button>
          </>
        }
      />
      <div className={`${styles.container} ${fetching ? styles.fetching : ""}`}>
        <div className={styles.statsRow}>
          <Stat icon={<Briefcase size={16} />} label="Bewerbungen" value={d.stats.applications} />
          <Stat icon={<CalendarClock size={16} />} label="Interviews & Zusagen" value={d.stats.interviews} />
          <Stat icon={<Bookmark size={16} />} label="Merkliste" value={d.stats.saved} />
          <Stat icon={<Network size={16} />} label="Kontakte" value={d.stats.connections} />
        </div>

        <Tabs value={tab} onValueChange={(v) => setParams(v === "uebersicht" ? {} : { tab: v }, { replace: true })}>
          <TabsList className={styles.tabs}>
            <TabsTrigger value="uebersicht">Übersicht</TabsTrigger>
            <TabsTrigger value="bewerbungen">Bewerbungen ({d.applications.length})</TabsTrigger>
            <TabsTrigger value="merkliste">Merkliste ({d.saved.length})</TabsTrigger>
            <TabsTrigger value="suchauftraege">Suchaufträge ({d.agents.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="uebersicht">
            <div className={styles.grid}>
              <div className={styles.mainCol}>
                <Panel
                  title={<><Sparkles size={17} /> Top-Matches für Sie</>}
                  action={<Link to="/projekte" className={styles.more}>Alle Projekte <ArrowRight size={14} /></Link>}
                  padded={false}
                  className={styles.listPanel}
                >
                  <div className={styles.cards}>
                    {d.recommended.map((p) => <ProjectCard key={p.id} project={p} />)}
                    {d.recommended.length === 0 && <p className={styles.muted}>Aktuell keine offenen Projekte.</p>}
                  </div>
                </Panel>
              </div>
              <aside className={styles.sideCol}>
                <Panel title="Profilstärke">
                  <div className={styles.completeHead}>
                    <span className={styles.bigNum}>{d.completeness.percent} %</span>
                    {d.verified ? (
                      <span className={styles.verified}><BadgeCheck size={15} /> Verifiziert</span>
                    ) : (
                      <Badge variant="outline">Nicht verifiziert</Badge>
                    )}
                  </div>
                  <Progress value={d.completeness.percent} />
                  {d.completeness.missing.length > 0 && (
                    <>
                      <p className={styles.small}>Ergänzen Sie für bessere Matches:</p>
                      <ul className={styles.missing}>
                        {d.completeness.missing.slice(0, 5).map((m) => <li key={m}>{m}</li>)}
                      </ul>
                    </>
                  )}
                  <Button asChild size="sm" variant="outline" className={styles.full}>
                    <Link to="/profil/bearbeiten"><Sparkles size={14} /> Mit KI-Assistent vervollständigen</Link>
                  </Button>
                </Panel>
                <Notifications items={d.notifications} />
                <ComingSoon />
              </aside>
            </div>
          </TabsContent>

          <TabsContent value="bewerbungen">
            <Panel padded={false}>
              {d.applications.length === 0 ? (
                <div className={styles.empty}>
                  <p>Sie haben sich noch auf kein Projekt beworben.</p>
                  <Button asChild><Link to="/projekte">Passende Projekte ansehen</Link></Button>
                </div>
              ) : (
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr><th>Projekt</th><th>Anbieter</th><th>Match</th><th>Status</th><th>Datum</th></tr>
                    </thead>
                    <tbody>
                      {d.applications.map((a) => (
                        <tr key={a.id}>
                          <td><Link to={`/projekte/${a.projectId}`}>{a.projectTitle}</Link></td>
                          <td>{a.companyName}</td>
                          <td className={styles.mono}>{a.matchScore} %</td>
                          <td><Badge variant={STATUS_VARIANT[a.status]}>{sapCatalog.applicationStatusLabels[a.status]}</Badge></td>
                          <td className={styles.mono}>{sapCatalog.formatDate(a.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>
          </TabsContent>

          <TabsContent value="merkliste">
            <div className={styles.cards}>
              {d.saved.map((p) => <ProjectCard key={p.id} project={p} />)}
              {d.saved.length === 0 && (
                <Panel><p className={styles.muted}>Ihre Merkliste ist leer. Nutzen Sie das Lesezeichen-Symbol in der Projektsuche.</p></Panel>
              )}
            </div>
          </TabsContent>

          <TabsContent value="suchauftraege">
            <Panel
              title="Gespeicherte Suchaufträge"
              action={<Button asChild size="sm" variant="outline"><Link to="/projekte"><Plus size={14} /> Neuer Suchauftrag</Link></Button>}
            >
              <p className={styles.small}>Sie werden benachrichtigt, sobald neue passende SAP-Projekte veröffentlicht werden.</p>
              {d.agents.length === 0 ? (
                <p className={styles.muted}>Noch keine Suchaufträge. Legen Sie in der Projektsuche über „Suchauftrag speichern“ einen an.</p>
              ) : (
                <ul className={styles.agents}>
                  {d.agents.map((a) => (
                    <li key={a.id}>
                      <div>
                        <strong>{a.name}</strong>
                        <span className={styles.agentMeta}>
                          {[
                            ...(Array.isArray(a.filters.modules) ? (a.filters.modules as string[]) : []),
                            ...(Array.isArray(a.filters.regions) ? (a.filters.regions as string[]) : []),
                          ].join(" · ") || "Alle Projekte"}
                        </span>
                      </div>
                      <span className={styles.hits}>{a.hits} Treffer</span>
                      <Button variant="ghost" size="icon-sm" aria-label="Suchauftrag löschen" onClick={() => delAgent.mutate(a.id)}>
                        <Trash2 size={15} />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}

function CompanyView({ d, fetching }: { d: CompanyDashboard; fetching: boolean }) {
  const qc = useQueryClient();
  const setStatus = useMutation({
    mutationFn: (v: { applicationId: number; status: "eingereicht" | "gesichtet" | "interview" | "zusage" | "absage" }) => postApplicationStatus(v),
    onSuccess: () => {
      toast.success("Status aktualisiert – der Berater wurde benachrichtigt.");
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <>
      <PageHeader
        kicker="Unternehmens-Dashboard"
        title={
          <span className={styles.titleRow}>
            {d.company?.name ?? d.name}
            {d.company?.verified && <VerifiedBadge kind="unternehmen" />}
          </span>
        }
        subtitle="Projekte, Interessenten und KI-gestützte Talentvorschläge."
        actions={
          <>
            <Button asChild variant="outline"><Link to="/berater"><Users size={16} /> Talentpool</Link></Button>
            <Button asChild><Link to="/projekte/neu"><Plus size={16} /> Projekt veröffentlichen</Link></Button>
          </>
        }
      />
      <div className={`${styles.container} ${fetching ? styles.fetching : ""}`}>
        <div className={styles.statsRow}>
          <Stat icon={<Briefcase size={16} />} label="Offene Projekte" value={d.stats.openProjects} />
          <Stat icon={<Users size={16} />} label="Interessenten" value={d.stats.applicants} />
          <Stat icon={<CalendarClock size={16} />} label="Im Interview" value={d.stats.interviews} />
          <Stat icon={<Eye size={16} />} label="Projektaufrufe" value={d.stats.views.toLocaleString("de-DE")} />
        </div>

        <div className={styles.grid}>
          <div className={styles.mainCol}>
            <Panel title="Ihre Projekte" padded={false} className={styles.listPanel}>
              {d.projects.length === 0 ? (
                <div className={styles.empty}>
                  <p>Noch keine Projekte veröffentlicht.</p>
                  <Button asChild><Link to="/projekte/neu"><Sparkles size={15} /> Erstes Projekt mit KI erstellen</Link></Button>
                </div>
              ) : (
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr><th>Projekt</th><th>Status</th><th>Interessenten</th><th>Aufrufe</th><th>Veröffentlicht</th></tr>
                    </thead>
                    <tbody>
                      {d.projects.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <Link to={`/projekte/${p.id}`}>{p.title}</Link>
                            <div className={styles.tdSub}>{p.modules.join(" · ")}</div>
                          </td>
                          <td><Badge variant={p.status === "offen" ? "success" : "secondary"}>{p.status}</Badge></td>
                          <td className={styles.mono}>
                            {p.applicationsCount}
                            {p.newApplicants > 0 && <span className={styles.newTag}>{p.newApplicants} neu</span>}
                          </td>
                          <td className={styles.mono}>{p.views}</td>
                          <td className={styles.mono}>{sapCatalog.formatDate(p.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>

            <Panel title="Neueste Interessenten" padded={false} className={styles.listPanel}>
              {d.applicants.length === 0 ? (
                <p className={`${styles.muted} ${styles.pad}`}>Noch keine Interessenbekundungen.</p>
              ) : (
                <ul className={styles.applicants}>
                  {d.applicants.map((a) => (
                    <li key={a.applicationId}>
                      <MatchScore score={a.matchScore} size="sm" />
                      <div className={styles.appWho}>
                        <Link to={`/berater/${a.userId}?projekt=${a.projectId}`} className={styles.appName}>
                          {a.name} {a.verified && <VerifiedBadge />}
                        </Link>
                        <span className={styles.tdSub}>{a.headline} · für „{a.projectTitle}“ · {sapCatalog.timeAgo(a.createdAt)}</span>
                      </div>
                      <Select
                        value={a.status}
                        onValueChange={(v) => setStatus.mutate({ applicationId: a.applicationId, status: v as any })}
                      >
                        <SelectTrigger className={styles.statusSelect}><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {Object.entries(sapCatalog.applicationStatusLabels).map(([k, l]) => (
                            <SelectItem key={k} value={k}>{l}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>

          <aside className={styles.sideCol}>
            <Panel title={<><Sparkles size={17} /> KI-Talentvorschläge</>}>
              {d.talents.length === 0 ? (
                <p className={styles.muted}>Veröffentlichen Sie ein Projekt, um Vorschläge zu erhalten.</p>
              ) : (
                <>
                  <p className={styles.small}>Für „{d.talents[0].projectTitle}“ – live berechnet.</p>
                  <ul className={styles.talents}>
                    {d.talents.map((t) => (
                      <li key={t.userId}>
                        <MatchScore score={t.matchScore} size="sm" />
                        <div>
                          <Link to={`/berater/${t.userId}?projekt=${t.projectId}`} className={styles.appName}>
                            {t.name} {t.verified && <VerifiedBadge />}
                          </Link>
                          <span className={styles.tdSub}>{t.headline}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <Button asChild size="sm" variant="outline" className={styles.full}>
                    <Link to={`/berater?projekt=${d.talents[0].projectId}`}>Gesamten Talentpool matchen</Link>
                  </Button>
                </>
              )}
            </Panel>
            <Notifications items={d.notifications} />
            <ComingSoon />
          </aside>
        </div>
      </div>
    </>
  );
}