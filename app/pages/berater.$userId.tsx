import { Link, useParams, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  MapPin,
  Wifi,
  CalendarCheck,
  Euro,
  Star,
  Award,
  Languages,
  Plane,
  MessageSquare,
  UserPlus,
  UserCheck,
  Clock,
  Pencil,
  Building2,
  Target,
  Briefcase,
} from "lucide-react";
import { getConsultantDetail } from "../endpoints/consultants/detail_GET.schema";
import { postConnection } from "../endpoints/connections/request_POST.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { useAuth } from "../helpers/useAuth";
import { Button } from "../components/Button";
import { Skeleton } from "../components/Skeleton";
import { Badge } from "../components/Badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/Select";
import { ModuleTags } from "../components/ModuleTags";
import { MatchBreakdown } from "../components/MatchBreakdown";
import { VerifiedBadge } from "../components/VerifiedBadge";
import { InterviewBadge } from "../components/InterviewBadge";
import { ReportButton } from "../components/ReportButton";
import { Panel } from "../components/Panel";
import styles from "./berater.$userId.module.css";

export default function ConsultantProfilePage() {
  const { userId } = useParams();
  const id = Number(userId);
  const [params, setParams] = useSearchParams();
  const projectId = params.get("projectId") ? Number(params.get("projectId")) : undefined;
  const { authState } = useAuth();
  const user = authState.type === "authenticated" ? authState.user : null;
  const qc = useQueryClient();

  const { data, error } = useQuery({
    queryKey: ["consultants", "detail", id, projectId ?? 0, user?.id ?? 0],
    queryFn: () => getConsultantDetail({ id, projectId }),
  });

  const connect = useMutation({
    mutationFn: (action: "anfragen" | "annehmen" | "entfernen") => postConnection({ userId: id, action }),
    onSuccess: (r) => {
      toast.success(r.status === "verbunden" ? "Sie sind jetzt vernetzt" : r.status === "ausstehend" ? "Anfrage gesendet" : "Verbindung entfernt");
      qc.invalidateQueries({ queryKey: ["consultants", "detail", id] });
      qc.invalidateQueries({ queryKey: ["network"] });
    },
    onError: (e) => toast.error(e.message),
  });

  if (error) return <div className={styles.container}><p className={styles.error}>{error.message}</p></div>;
  if (!data)
    return (
      <div className={styles.container}>
        <Skeleton className={styles.skHead} />
        <Skeleton className={styles.skBody} />
      </div>
    );

  const p = data.profile;
  const facts = [
    { icon: <MapPin size={15} />, l: "Standort", v: `${p.city}, ${p.region}` },
    { icon: <Wifi size={15} />, l: "Remote", v: `${p.remotePercent} %` },
    { icon: <Plane size={15} />, l: "Reisebereitschaft", v: `${p.travelWillingness} %` },
    { icon: <CalendarCheck size={15} />, l: "Verfügbar", v: sapCatalog.formatMonthYear(p.availableFrom) },
    { icon: <Euro size={15} />, l: "Tagessatz", v: p.dayRate ? sapCatalog.currency.format(p.dayRate) : "auf Anfrage" },
    { icon: <Briefcase size={15} />, l: "Vertragsart", v: p.contractTypes.map((c) => sapCatalog.contractLabels[c] ?? c).join(", ") },
  ];

  return (
    <>
      <Helmet>
        <title>{p.name} – {p.headline} – vlori</title>
      </Helmet>
      <div className={styles.headBand}>
        <div className={`${styles.container} ${styles.head}`}>
          <span className={styles.avatar}>{sapCatalog.initials(p.name)}</span>
          <div className={styles.headMain}>
            <h1 className={styles.name}>
              {p.name} {p.verified && <VerifiedBadge />} <InterviewBadge score={p.interviewScore} />
            </h1>
            <p className={styles.headline}>{p.headline}</p>
            <div className={styles.badges}>
              <Badge variant="secondary">{sapCatalog.seniorityLabels[p.seniority]}</Badge>
              <span className={styles.meta}>{p.yearsExperience} Jahre SAP-Erfahrung</span>
              {p.rating ? (
                <span className={styles.meta}>
                  <Star size={14} className={styles.star} /> {p.rating.toFixed(1)} ({p.reviewCount} Bewertungen)
                </span>
              ) : null}
              <span className={styles.meta}>{p.placements} erfolgreiche Projekte</span>
              <span className={styles.meta}>{data.connectionsCount} Kontakte</span>
            </div>
          </div>
          <div className={styles.actions}>
            {data.isSelf ? (
              <Button asChild variant="outline">
                <Link to="/profil/bearbeiten">
                  <Pencil size={15} /> Profil bearbeiten
                </Link>
              </Button>
            ) : user ? (
              <>
                <Button asChild>
                  <Link to={`/nachrichten?mit=${p.userId}`}>
                    <MessageSquare size={15} /> Nachricht senden
                  </Link>
                </Button>
                {data.connection === "keine" && (
                  <Button variant="outline" onClick={() => connect.mutate("anfragen")} disabled={connect.isPending}>
                    <UserPlus size={15} /> Vernetzen
                  </Button>
                )}
                {data.connection === "ausstehend" && (
                  <Button variant="outline" disabled>
                    <Clock size={15} /> Anfrage gesendet
                  </Button>
                )}
                {data.connection === "eingehend" && (
                  <Button variant="outline" onClick={() => connect.mutate("annehmen")}>
                    <UserCheck size={15} /> Anfrage annehmen
                  </Button>
                )}
                {data.connection === "verbunden" && (
                  <Button variant="ghost" onClick={() => connect.mutate("entfernen")}>
                    <UserCheck size={15} /> Vernetzt
                  </Button>
                )}
                <ReportButton targetType="profil" targetId={p.userId} />
              </>
            ) : (
              <Button asChild>
                <Link to="/registrieren?typ=unternehmen">Registrieren, um Kontakt aufzunehmen</Link>
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className={`${styles.container} ${styles.layout}`}>
        <div className={styles.mainCol}>
          <dl className={styles.facts}>
            {facts.map((f) => (
              <div key={f.l}>
                <dt>
                  {f.icon} {f.l}
                </dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>

          <Panel title="Über mich">
            <p className={styles.prose}>{p.bio || "Noch keine Beschreibung hinterlegt."}</p>
            {p.softSkills.length > 0 && <ModuleTags items={p.softSkills} variant="plain" className={styles.mt} />}
          </Panel>

          <Panel title="Skill-Matrix">
            <div className={styles.matrix}>
              <span className={styles.matrixLabel}>SAP-Module</span>
              <ModuleTags items={p.modules} highlight={data.match?.matchedSkills} />
              <span className={styles.matrixLabel}>Technologien</span>
              <ModuleTags items={p.technologies.length ? p.technologies : ["–"]} variant="tech" highlight={data.match?.matchedSkills} />
              <span className={styles.matrixLabel}>Branchen</span>
              <ModuleTags items={p.industries.length ? p.industries : ["–"]} variant="plain" />
              <span className={styles.matrixLabel}>Projektansätze</span>
              <ModuleTags items={p.projectApproaches.length ? p.projectApproaches : ["–"]} variant="plain" />
              <span className={styles.matrixLabel}>Schwerpunkte</span>
              <div className={styles.flags}>
                <span className={p.s4Experience ? styles.flagOn : styles.flagOff}>S/4HANA-Transformation</span>
                <span className={p.leadership ? styles.flagOn : styles.flagOff}>Führungserfahrung</span>
                <span className={p.international ? styles.flagOn : styles.flagOff}>Internationale Projekte</span>
              </div>
            </div>
          </Panel>

          {p.references.length > 0 && (
            <Panel title="Projektreferenzen">
              <ul className={styles.timeline}>
                {p.references.map((r) => (
                  <li key={r.title + r.period}>
                    <span className={styles.period}>{r.period}</span>
                    <div>
                      <h3>{r.title}</h3>
                      <p className={styles.sub}>
                        {r.client} · {r.industry}
                        {r.approach ? ` · ${r.approach}` : ""}
                      </p>
                      <p>{r.description}</p>
                      <ModuleTags items={r.modules} />
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          {p.career.length > 0 && (
            <Panel title="SAP-Karriereverlauf">
              <ul className={styles.timeline}>
                {p.career.map((c) => (
                  <li key={c.from + c.role}>
                    <span className={styles.period}>
                      {c.from} – {c.to}
                    </span>
                    <div>
                      <h3>{c.role}</h3>
                      <p className={styles.sub}>
                        <Building2 size={13} /> {c.company}
                      </p>
                      <p>{c.description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>

        <aside className={styles.sideCol}>
          {data.myProjects.length > 0 && (
            <div className={styles.matchPick}>
              <Target size={16} />
              <Select
                value={data.matchProject ? String(data.matchProject.id) : undefined}
                onValueChange={(v) => setParams({ projectId: v }, { replace: true })}
              >
                <SelectTrigger aria-label="Projekt für Match-Analyse">
                  <SelectValue placeholder="Projekt für Match wählen" />
                </SelectTrigger>
                <SelectContent>
                  {data.myProjects.map((mp) => (
                    <SelectItem key={mp.id} value={String(mp.id)}>
                      {mp.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {data.match && data.matchProject && (
            <>
              <p className={styles.matchFor}>
                Match zu <Link to={`/projekte/${data.matchProject.id}`}>{data.matchProject.title}</Link>
              </p>
              <MatchBreakdown match={data.match} perspective="unternehmen" />
            </>
          )}
          <Panel title={<><Award size={16} /> Zertifizierungen</>}>
            {p.certifications.length ? (
              <ul className={styles.certs}>
                {p.certifications.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            ) : (
              <p className={styles.muted}>Keine Zertifizierungen hinterlegt.</p>
            )}
          </Panel>
          <Panel title={<><Languages size={16} /> Sprachen</>}>
            <ModuleTags items={p.languages} variant="plain" />
          </Panel>
          {data.posts.length > 0 && (
            <Panel title="Beiträge in der Community">
              <ul className={styles.posts}>
                {data.posts.map((post) => (
                  <li key={post.id}>
                    <Link to={`/community/${post.id}`}>{post.title}</Link>
                    <span>
                      {sapCatalog.postTypeLabels[post.type]} · {sapCatalog.timeAgo(post.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </aside>
      </div>
    </>
  );
}