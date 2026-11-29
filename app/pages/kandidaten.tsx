import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, Star, MessageSquare, AlertCircle, GitCompare, X, CalendarCheck, MapPin } from "lucide-react";
import { getTopCandidates, Candidate } from "../endpoints/candidates/top_GET.schema";
import { postCandidateFavorite } from "../endpoints/candidates/favorite_POST.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { useAuth } from "../helpers/useAuth";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { Checkbox } from "../components/Checkbox";
import { Skeleton } from "../components/Skeleton";
import { MatchScore } from "../components/MatchScore";
import { VerifiedBadge } from "../components/VerifiedBadge";
import { ModuleTags } from "../components/ModuleTags";
import { Panel } from "../components/Panel";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/Select";
import styles from "./kandidaten.module.css";

const CRITERIA = ["modules", "technologies", "s4", "years", "industry", "location", "availability", "rate"];
const STATE_MARK: Record<string, string> = { "erfüllt": "✓", teilweise: "◐", fehlt: "✗", neutral: "–" };
const STATE_CLASS: Record<string, string> = { "erfüllt": styles.stOk, teilweise: styles.stPart, fehlt: styles.stMiss, neutral: styles.stNeutral };

const Compare = ({ list, onClose }: { list: Candidate[]; onClose: () => void }) => {
  const labelOf = (key: string) => list[0]?.match.criteria.find((c) => c.key === key)?.label;
  const keys = CRITERIA.filter((k) => labelOf(k));
  return (
    <Panel title={<><GitCompare size={16} /> Vergleich</>} action={<Button variant="ghost" size="sm" onClick={onClose}><X size={14} /> Schließen</Button>} padded={false}>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th />
              {list.map((c) => <th key={c.userId}>{c.name}</th>)}
            </tr>
          </thead>
          <tbody>
            <tr><td>Match Score</td>{list.map((c) => <td key={c.userId} className={styles.mono}>{c.match.score} %</td>)}</tr>
            <tr><td>Verfügbar</td>{list.map((c) => <td key={c.userId}>{sapCatalog.formatMonthYear(c.availableFrom)}</td>)}</tr>
            <tr><td>Tagessatz</td>{list.map((c) => <td key={c.userId} className={styles.mono}>{c.dayRate ? sapCatalog.currency.format(c.dayRate) : "–"}</td>)}</tr>
            <tr><td>Level · Erfahrung</td>{list.map((c) => <td key={c.userId}>{sapCatalog.seniorityLabels[c.seniority]} · {c.yearsExperience} J.</td>)}</tr>
            <tr><td>Remote-Wunsch</td>{list.map((c) => <td key={c.userId}>{c.remotePercent} %</td>)}</tr>
            {keys.map((k) => (
              <tr key={k}>
                <td>{labelOf(k)}</td>
                {list.map((c) => {
                  const cr = c.match.criteria.find((x) => x.key === k);
                  return <td key={c.userId} className={STATE_CLASS[cr?.state ?? "neutral"]} title={cr?.detail}>{STATE_MARK[cr?.state ?? "neutral"]} {cr?.detail}</td>;
                })}
              </tr>
            ))}
            <tr><td>Fehlende Skills</td>{list.map((c) => <td key={c.userId}>{c.match.missingSkills.join(", ") || "–"}</td>)}</tr>
          </tbody>
        </table>
      </div>
    </Panel>
  );
};

export default function CandidateCockpitPage() {
  const { authState } = useAuth();
  const isCompany = authState.type === "authenticated" && authState.user.accountType === "company";
  const [params, setParams] = useSearchParams();
  const projectId = params.get("projectId") ? Number(params.get("projectId")) : undefined;
  const [compare, setCompare] = useState<number[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const qc = useQueryClient();

  const { data, error, isFetching } = useQuery({
    queryKey: ["candidates", projectId ?? 0],
    queryFn: () => getTopCandidates({ projectId }),
    enabled: isCompany,
  });
  const fav = useMutation({
    mutationFn: (c: Candidate) => postCandidateFavorite({ projectId: data!.project!.id, userId: c.userId, favorite: !c.favorite }),
    onSuccess: (r) => {
      toast.success(r.favorite ? "Als Favorit markiert" : "Favorit entfernt");
      qc.invalidateQueries({ queryKey: ["candidates"] });
      qc.invalidateQueries({ queryKey: ["launchpad"] });
    },
    onError: (e) => toast.error(e.message),
  });

  const toggleCompare = (id: number) => {
    if (!compare.includes(id) && compare.length >= 3) {
      toast.info("Maximal 3 Kandidaten vergleichen");
      return;
    }
    setCompare((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  };
  const compared = (data?.candidates ?? []).filter((c) => compare.includes(c.userId));
  const budget = data?.project?.dayRateMax ?? null;

  return (
    <div className={styles.page}>
      <Helmet>
        <title>Kandidaten-Cockpit – vlori</title>
      </Helmet>
      <Link to="/dashboard" className={styles.back}><ArrowLeft size={15} /> Launchpad</Link>
      <h1 className={styles.h1}>Kandidaten-Cockpit</h1>
      <p className={styles.sub}>Die 10 passendsten SAP-Experten für Ihr Projekt – vergleichen, merken, direkt ansprechen.</p>

      {!isCompany ? (
        <Panel>Das Kandidaten-Cockpit steht Unternehmenskonten zur Verfügung. Berater nutzen das <Link to="/match-center">Match Center</Link>.</Panel>
      ) : error ? (
        <p className={styles.error}>{error.message}</p>
      ) : !data ? (
        <Skeleton className={styles.sk} />
      ) : !data.project ? (
        <Panel className={styles.empty}>
          <h2>Noch kein Projekt</h2>
          <p>Legen Sie Ihr erstes Projekt an – das Cockpit schlägt sofort passende Kandidaten vor.</p>
          <Button asChild><Link to="/projekte/neu">Projekt anlegen</Link></Button>
        </Panel>
      ) : (
        <>
          <div className={styles.toolbar}>
            <Select
              value={String(data.project.id)}
              onValueChange={(v) => {
                setCompare([]);
                setShowCompare(false);
                setParams({ projectId: v }, { replace: true });
              }}
            >
              <SelectTrigger className={styles.projectSelect} aria-label="Projekt wählen"><SelectValue /></SelectTrigger>
              <SelectContent>
                {data.projects.map((p) => (
                  <SelectItem key={p.id} value={String(p.id)}>{p.title}{p.status !== "offen" ? ` (${p.status})` : ""}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className={styles.meta}>
              <ModuleTags items={data.project.modules} /> {data.pool} Profile geprüft
              {budget ? ` · Budget bis ${sapCatalog.currency.format(budget)}` : ""}
            </span>
            <Button variant="outline" disabled={compared.length < 2} onClick={() => setShowCompare(true)}>
              <GitCompare size={15} /> Vergleichen ({compared.length})
            </Button>
          </div>

          {showCompare && compared.length >= 2 && <Compare list={compared} onClose={() => setShowCompare(false)} />}

          <ol className={`${styles.list} ${isFetching ? styles.fetching : ""}`}>
            {data.candidates.map((c) => (
              <li key={c.userId} className={styles.row}>
                <span className={styles.rank}>{String(c.rank).padStart(2, "0")}</span>
                <MatchScore score={c.match.score} size="md" />
                <div className={styles.main}>
                  <div className={styles.nameLine}>
                    <Link to={`/berater/${c.userId}?projectId=${data.project!.id}`} className={styles.name}>{c.name}</Link>
                    {c.verified && <VerifiedBadge />}
                    {c.applied && <Badge variant="primary">Hat sich beworben · {sapCatalog.applicationStatusLabels[c.applicationStatus ?? "eingereicht"]}</Badge>}
                  </div>
                  <span className={styles.headline}>{c.headline}</span>
                  <div className={styles.facts}>
                    <span><MapPin size={13} /> {c.city}</span>
                    <span><CalendarCheck size={13} /> {sapCatalog.formatMonthYear(c.availableFrom)}</span>
                    <span className={`${styles.mono} ${budget && c.dayRate && c.dayRate > budget ? styles.over : ""}`}>
                      {c.dayRate ? sapCatalog.currency.format(c.dayRate) : "Satz auf Anfrage"}
                    </span>
                    <span>{sapCatalog.seniorityLabels[c.seniority]} · {c.yearsExperience} J.</span>
                    {c.rating ? <span>★ {c.rating.toFixed(1)}</span> : null}
                  </div>
                  {c.match.missingSkills.length > 0 && (
                    <span className={styles.missing}><AlertCircle size={13} /> fehlt: {c.match.missingSkills.slice(0, 3).join(", ")}</span>
                  )}
                </div>
                <div className={styles.actions}>
                  <label className={styles.cmp}>
                    <Checkbox checked={compare.includes(c.userId)} onChange={() => toggleCompare(c.userId)} /> Vergleichen
                  </label>
                  <Button
                    size="sm"
                    variant={c.favorite ? "primary" : "outline"}
                    onClick={() => fav.mutate(c)}
                    disabled={fav.isPending}
                    aria-label={c.favorite ? "Favorit entfernen" : "Als Favorit markieren"}
                  >
                    <Star size={14} /> {c.favorite ? "Favorit" : "Merken"}
                  </Button>
                  <Button asChild size="sm" variant="ghost">
                    <Link to={`/nachrichten?mit=${c.userId}`}><MessageSquare size={14} /> Ansprechen</Link>
                  </Button>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}