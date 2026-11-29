import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, AlertCircle, Bookmark, BookmarkCheck, MapPin, Wifi, Clock, CalendarDays, TrendingUp, Sparkles, ChevronDown } from "lucide-react";
import { getMatchCenter, MatchCenterItem } from "../endpoints/match_center_GET.schema";
import { postProjectSave } from "../endpoints/projects/save_POST.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { useAuth } from "../helpers/useAuth";
import { Button } from "../components/Button";
import { Skeleton } from "../components/Skeleton";
import { MatchScore } from "../components/MatchScore";
import { MatchBreakdown } from "../components/MatchBreakdown";
import { VerifiedBadge } from "../components/VerifiedBadge";
import { ModuleTags } from "../components/ModuleTags";
import { Panel } from "../components/Panel";
import styles from "./match-center.module.css";

const Row = ({ it, onSave, saving }: { it: MatchCenterItem; onSave: () => void; saving: boolean }) => (
  <li className={styles.row}>
    <span className={styles.rank}>{String(it.rank).padStart(2, "0")}</span>
    <MatchScore score={it.match.score} size="md" />
    <div className={styles.main}>
      <div className={styles.titleLine}>
        <Link to={`/projekte/${it.projectId}`} className={styles.title}>
          {it.title}
        </Link>
      </div>
      <div className={styles.company}>
        <Link to={`/unternehmen/${it.companyId}`}>{it.companyName}</Link>
        {it.companyVerified && <VerifiedBadge kind="unternehmen" />}
        <span className={styles.label}>
          {it.match.label} · Wahrscheinlichkeit {it.match.probability} %
        </span>
      </div>
      <div className={styles.facts}>
        <span><MapPin size={13} /> {it.city}</span>
        <span><Wifi size={13} /> {sapCatalog.remoteLabel(it.remotePercent)}</span>
        <span><CalendarDays size={13} /> {sapCatalog.formatMonthYear(it.startDate)}</span>
        <span><Clock size={13} /> {it.durationMonths} Monate</span>
        <span className={styles.mono}>{sapCatalog.formatRate(it.dayRateMin, it.dayRateMax)}</span>
      </div>
      <div className={styles.chips}>
        {it.strengths.map((s) => (
          <span key={s} className={styles.ok}>
            <CheckCircle2 size={13} /> {s}
          </span>
        ))}
        {it.match.missingSkills.slice(0, 3).map((s) => (
          <span key={s} className={styles.miss}>
            <AlertCircle size={13} /> fehlt: {s}
          </span>
        ))}
      </div>
      <details className={styles.details}>
        <summary>
          <ChevronDown size={14} /> Begründung ansehen
        </summary>
        <MatchBreakdown match={it.match} perspective="berater" className={styles.breakdown} />
      </details>
    </div>
    <div className={styles.actions}>
      <Button asChild size="sm">
        <Link to={`/projekte/${it.projectId}`}>Interesse bekunden</Link>
      </Button>
      <Button size="sm" variant="outline" onClick={onSave} disabled={saving} aria-label={it.saved ? "Von Merkliste entfernen" : "Merken"}>
        {it.saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />} {it.saved ? "Gemerkt" : "Merken"}
      </Button>
    </div>
  </li>
);

export default function MatchCenterPage() {
  const { authState } = useAuth();
  const isConsultant = authState.type === "authenticated" && authState.user.accountType === "consultant";
  const qc = useQueryClient();
  const { data, error } = useQuery({ queryKey: ["match-center"], queryFn: () => getMatchCenter(), enabled: isConsultant });
  const save = useMutation({
    mutationFn: (it: MatchCenterItem) => postProjectSave({ projectId: it.projectId, saved: !it.saved }),
    onSuccess: (r) => {
      toast.success(r.saved ? "Auf der Merkliste" : "Von der Merkliste entfernt");
      qc.invalidateQueries({ queryKey: ["match-center"] });
      qc.invalidateQueries({ queryKey: ["launchpad"] });
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className={styles.page}>
      <Helmet>
        <title>Match Center – vlori</title>
      </Helmet>
      <div className={styles.head}>
        <Link to="/dashboard" className={styles.back}>
          <ArrowLeft size={15} /> Launchpad
        </Link>
        <h1 className={styles.h1}>Match Center</h1>
        <p className={styles.sub}>Ihre 10 besten SAP-Projekte – live berechnet aus Ihrem Skill-Profil und den Projektanforderungen.</p>
        {data?.profileReady && (
          <div className={styles.kpis}>
            <div><span>{data.items[0]?.match.score ?? "–"} %</span>bester Match</div>
            <div><span>{data.items.filter((i) => i.match.score >= 80).length}</span>Projekte ≥ 80 %</div>
            <div><span>{data.consideredProjects}</span>offene Projekte geprüft</div>
            <div><span>{data.completeness} %</span>Profil vollständig</div>
          </div>
        )}
      </div>

      <div className={styles.layout}>
        {!isConsultant ? (
          <Panel>Das Match Center steht Beraterkonten zur Verfügung. Unternehmen nutzen das <Link to="/kandidaten">Kandidaten-Cockpit</Link>.</Panel>
        ) : error ? (
          <p className={styles.error}>{error.message}</p>
        ) : !data ? (
          <div className={styles.list}>{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className={styles.sk} />)}</div>
        ) : !data.profileReady ? (
          <Panel className={styles.empty}>
            <Sparkles size={22} />
            <h2>Noch keine Matches</h2>
            <p>Tragen Sie Ihre SAP-Module ein oder laden Sie Ihren Lebenslauf hoch – der KI-Assistent füllt das Profil für Sie aus.</p>
            <Button asChild><Link to="/profil/bearbeiten">Skill-Profil pflegen</Link></Button>
          </Panel>
        ) : (
          <>
            <ol className={styles.list}>
              {data.items.map((it) => (
                <Row key={it.projectId} it={it} onSave={() => save.mutate(it)} saving={save.isPending} />
              ))}
              {data.items.length === 0 && <Panel>Keine offenen Projekte, auf die Sie sich noch nicht beworben haben.</Panel>}
            </ol>
            <aside className={styles.side}>
              <Panel title={<><TrendingUp size={16} /> So steigen Ihre Matches</>}>
                {data.improvements.length === 0 ? (
                  <p className={styles.muted}>Ihr Profil deckt die Anforderungen Ihrer Top-Projekte bereits sehr gut ab.</p>
                ) : (
                  <ul className={styles.improve}>
                    {data.improvements.map((i) => (
                      <li key={i.text}>
                        <span>{i.text}</span>
                        <span className={styles.impact}>betrifft {i.projects} von 10</span>
                      </li>
                    ))}
                  </ul>
                )}
                <Button asChild variant="outline" size="sm" className={styles.full}>
                  <Link to="/profil/bearbeiten">Skill-Profil aktualisieren</Link>
                </Button>
              </Panel>
              <Panel title="Wie entsteht die Reihenfolge?">
                <p className={styles.muted}>
                  Jedes offene Projekt wird mit über 20 gewichteten Kriterien gegen Ihr Profil geprüft – SAP-Module, Technologien,
                  Erfahrung, Branche, Verfügbarkeit, Ort und Tagessatz. Projekte, auf die Sie sich schon beworben haben, erscheinen hier nicht.
                </p>
              </Panel>
            </aside>
          </>
        )}
      </div>
    </div>
  );
}