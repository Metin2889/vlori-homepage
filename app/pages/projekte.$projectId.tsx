import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  MapPin,
  Wifi,
  CalendarDays,
  Clock,
  Euro,
  Briefcase,
  Eye,
  Bookmark,
  BookmarkCheck,
  Send,
  Link2,
  CheckCircle2,
  MessageSquare,
  Sparkles,
  Building2,
  Lock,
} from "lucide-react";
import { getProjectDetail } from "../endpoints/projects/detail_GET.schema";
import { postProjectSave } from "../endpoints/projects/save_POST.schema";
import { postApplicationCreate } from "../endpoints/applications/create_POST.schema";
import { postApplicationStatus } from "../endpoints/applications/update_status_POST.schema";
import { postProjectStatus } from "../endpoints/projects/update_status_POST.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { useAuth } from "../helpers/useAuth";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { Skeleton } from "../components/Skeleton";
import { Textarea } from "../components/Textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/Tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/Select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/Dialog";
import { ModuleTags } from "../components/ModuleTags";
import { MatchScore } from "../components/MatchScore";
import { MatchBreakdown } from "../components/MatchBreakdown";
import { VerifiedBadge } from "../components/VerifiedBadge";
import { ReportButton } from "../components/ReportButton";
import { ProjectCard } from "../components/ProjectCard";
import styles from "./projekte.$projectId.module.css";

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const id = Number(projectId);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { authState } = useAuth();
  const user = authState.type === "authenticated" ? authState.user : null;
  const [applyOpen, setApplyOpen] = useState(false);
  const [message, setMessage] = useState("");

  const { data, isFetching, error } = useQuery({
    queryKey: ["projects", "detail", id, user?.id ?? 0],
    queryFn: () => getProjectDetail({ id }),
    enabled: Number.isFinite(id),
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["projects"] });
    qc.invalidateQueries({ queryKey: ["dashboard"] });
    qc.invalidateQueries({ queryKey: ["me"] });
  };

  const save = useMutation({
    mutationFn: () => postProjectSave({ projectId: id, saved: !data?.saved }),
    onSuccess: (r) => {
      toast.success(r.saved ? "Auf der Merkliste gespeichert" : "Von der Merkliste entfernt");
      invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const apply = useMutation({
    mutationFn: () => postApplicationCreate({ projectId: id, message }),
    onSuccess: (r) => {
      toast.success(`Interesse bekundet – Ihr Match Score: ${r.matchScore} %`);
      setApplyOpen(false);
      setMessage("");
      invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const changeStatus = useMutation({
    mutationFn: (v: { applicationId: number; status: "eingereicht" | "gesichtet" | "interview" | "zusage" | "absage" }) =>
      postApplicationStatus(v),
    onSuccess: () => {
      toast.success("Status aktualisiert – der Berater wurde benachrichtigt.");
      invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const projectStatus = useMutation({
    mutationFn: (status: "offen" | "besetzt" | "pausiert") => postProjectStatus({ projectId: id, status }),
    onSuccess: () => {
      toast.success("Projektstatus geändert");
      invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.notFound}>
          <h1>Projekt nicht verfügbar</h1>
          <p>{error.message}</p>
          <Button asChild>
            <Link to="/projekte">Zur Projektsuche</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={styles.container}>
        <Skeleton className={styles.skTitle} />
        <div className={styles.layout}>
          <Skeleton className={styles.skBody} />
          <Skeleton className={styles.skSide} />
        </div>
      </div>
    );
  }

  const { project: p, company, match } = data;
  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    toast.success("Link kopiert");
  };

  const facts = [
    { icon: <MapPin size={16} />, l: "Einsatzort", v: `${p.city}, ${p.region}` },
    { icon: <Wifi size={16} />, l: "Remote-Anteil", v: sapCatalog.remoteLabel(p.remotePercent) },
    { icon: <CalendarDays size={16} />, l: "Start", v: sapCatalog.formatDate(p.startDate) },
    { icon: <Clock size={16} />, l: "Laufzeit", v: `${p.durationMonths} Monate` },
    { icon: <Briefcase size={16} />, l: "Vertragsart", v: sapCatalog.contractLabels[p.contractType] },
    {
      icon: <Euro size={16} />,
      l: p.contractType === "festanstellung" ? "Gehalt" : "Tagessatz",
      v: sapCatalog.formatRate(p.dayRateMin, p.dayRateMax),
    },
  ];

  const requirements = [
    { l: "Erfahrungslevel", v: `${sapCatalog.seniorityLabels[p.seniority]}${p.minYears ? ` · mind. ${p.minYears} Jahre` : ""}` },
    { l: "Branche", v: p.industry || "–" },
    { l: "Sprachen", v: p.languages.join(", ") || "–" },
    { l: "Projektansatz", v: p.projectApproach ?? "–" },
    { l: "S/4HANA-Erfahrung", v: p.requiresS4 ? "erforderlich" : "von Vorteil" },
    { l: "Führungserfahrung", v: p.requiresLeadership ? "erforderlich" : "nicht erforderlich" },
    { l: "Internationale Projekte", v: p.requiresInternational ? "erforderlich" : "nicht erforderlich" },
  ];

  return (
    <>
      <Helmet>
        <title>{p.title} – vlori</title>
      </Helmet>
      <div className={styles.headBand}>
        <div className={styles.container}>
          <button type="button" className={styles.back} onClick={() => navigate(-1)}>
            <ArrowLeft size={15} /> Zurück
          </button>
          <div className={styles.headRow}>
            <div className={styles.headMain}>
              <div className={styles.badges}>
                {p.featured && <Badge variant="primary">Top-Projekt</Badge>}
                {p.status !== "offen" && <Badge variant="warning">{p.status === "besetzt" ? "Besetzt" : "Pausiert"}</Badge>}
                <span className={styles.metaText}>
                  Projekt-ID <span className={styles.mono}>MN-{String(p.id).padStart(5, "0")}</span> ·{" "}
                  {sapCatalog.timeAgo(p.createdAt)} · <Eye size={13} /> {p.views}
                </span>
              </div>
              <h1 className={styles.h1}>{p.title}</h1>
              <div className={styles.company}>
                <Building2 size={16} />
                <Link to={`/unternehmen/${company.id}`}>{company.name}</Link>
                {company.verified && <VerifiedBadge kind="unternehmen" />}
                <span className={styles.metaText}>{company.kind}</span>
              </div>
              <ModuleTags items={p.modules} highlight={match?.matchedSkills} />
            </div>
            <div className={styles.headActions}>
              {user?.accountType === "consultant" &&
                (data.application ? (
                  <div className={styles.applied}>
                    <CheckCircle2 size={18} />
                    <div>
                      <strong>Interesse bekundet</strong>
                      <span>Status: {sapCatalog.applicationStatusLabels[data.application.status]}</span>
                    </div>
                  </div>
                ) : (
                  <Button size="lg" onClick={() => setApplyOpen(true)} disabled={p.status !== "offen"}>
                    <Send size={17} /> Interesse bekunden
                  </Button>
                ))}
              {!user && (
                <Button size="lg" asChild>
                  <Link to="/registrieren?typ=berater">Kostenlos registrieren & bewerben</Link>
                </Button>
              )}
              <div className={styles.iconActions}>
                {user?.accountType === "consultant" && (
                  <Button variant="outline" size="sm" onClick={() => save.mutate()} disabled={save.isPending}>
                    {data.saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                    {data.saved ? "Gemerkt" : "Merken"}
                  </Button>
                )}
                {user && !data.isOwner && (
                  <Button variant="outline" size="sm" asChild>
                    <Link to={`/nachrichten?mit=${company.ownerUserId}`}>
                      <MessageSquare size={15} /> Kontakt
                    </Link>
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={copyLink}>
                  <Link2 size={15} /> Link
                </Button>
                {!data.isOwner && <ReportButton targetType="projekt" targetId={p.id} />}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={`${styles.container} ${styles.layout}`}>
        <div className={styles.mainCol}>
          <dl className={styles.facts}>
            {facts.map((f) => (
              <div key={f.l} className={styles.fact}>
                <dt>
                  {f.icon} {f.l}
                </dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>

          {data.isOwner && (
            <section className={styles.ownerPanel}>
              <div className={styles.ownerHead}>
                <div>
                  <p className={styles.kicker}>Ihr Projekt</p>
                  <h2 className={styles.h2}>Kandidaten & Live-Talentpool</h2>
                </div>
                <Select value={p.status} onValueChange={(v) => projectStatus.mutate(v as "offen" | "besetzt" | "pausiert")}>
                  <SelectTrigger className={styles.statusSelect} aria-label="Projektstatus">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="offen">Offen</SelectItem>
                    <SelectItem value="pausiert">Pausiert</SelectItem>
                    <SelectItem value="besetzt">Besetzt</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Tabs defaultValue="applicants">
                <TabsList>
                  <TabsTrigger value="applicants">Interessenten ({data.applicants.length})</TabsTrigger>
                  <TabsTrigger value="suggestions">KI-Vorschläge ({data.suggestions.length})</TabsTrigger>
                </TabsList>
                <TabsContent value="applicants">
                  {data.applicants.length === 0 ? (
                    <p className={styles.muted}>Noch keine Interessenbekundungen. Sehen Sie sich die KI-Vorschläge an.</p>
                  ) : (
                    <ul className={styles.personList}>
                      {data.applicants.map((a) => (
                        <li key={a.applicationId} className={styles.person}>
                          <MatchScore score={a.matchScore} size="sm" />
                          <div className={styles.personMain}>
                            <Link to={`/berater/${a.userId}?projectId=${p.id}`} className={styles.personName}>
                              {a.name} {a.verified && <VerifiedBadge />}
                            </Link>
                            <span className={styles.personSub}>
                              {a.headline} · {a.city} · {sapCatalog.timeAgo(a.createdAt)}
                            </span>
                            {a.message && <p className={styles.personMsg}>„{a.message}“</p>}
                          </div>
                          <div className={styles.personActions}>
                            <Select
                              value={a.status}
                              onValueChange={(v) =>
                                changeStatus.mutate({ applicationId: a.applicationId, status: v as never })
                              }
                            >
                              <SelectTrigger className={styles.appSelect} aria-label="Bewerbungsstatus">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {Object.entries(sapCatalog.applicationStatusLabels).map(([v, l]) => (
                                  <SelectItem key={v} value={v}>
                                    {l}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Button variant="outline" size="sm" asChild>
                              <Link to={`/nachrichten?mit=${a.userId}`}>
                                <MessageSquare size={14} /> Nachricht
                              </Link>
                            </Button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </TabsContent>
                <TabsContent value="suggestions">
                  <p className={styles.muted}>
                    <Sparkles size={14} /> Automatisch gerankte Profile aus dem Talentpool – aktualisiert sich bei jeder
                    Änderung der Anforderungen.
                  </p>
                  <ul className={styles.personList}>
                    {data.suggestions.map((s) => (
                      <li key={s.userId} className={styles.person}>
                        <MatchScore score={s.matchScore} size="sm" />
                        <div className={styles.personMain}>
                          <Link to={`/berater/${s.userId}?projectId=${p.id}`} className={styles.personName}>
                            {s.name} {s.verified && <VerifiedBadge />}
                          </Link>
                          <span className={styles.personSub}>
                            {s.headline} · {s.city} · verfügbar {sapCatalog.formatMonthYear(s.availableFrom)} ·{" "}
                            {s.dayRate ? sapCatalog.currency.format(s.dayRate) : "–"}
                          </span>
                          {s.missingSkills.length > 0 && (
                            <span className={styles.missing}>Fehlt: {s.missingSkills.join(", ")}</span>
                          )}
                        </div>
                        <Button variant="outline" size="sm" asChild>
                          <Link to={`/nachrichten?mit=${s.userId}`}>
                            <MessageSquare size={14} /> Ansprechen
                          </Link>
                        </Button>
                      </li>
                    ))}
                  </ul>
                  <Button variant="link" asChild>
                    <Link to={`/berater?projectId=${p.id}`}>Gesamten Talentpool mit Match Score öffnen</Link>
                  </Button>
                </TabsContent>
              </Tabs>
            </section>
          )}

          <section className={styles.section}>
            <h2 className={styles.h2}>Projektbeschreibung</h2>
            <p className={styles.prose}>{p.description}</p>
          </section>

          {p.tasks.length > 0 && (
            <section className={styles.section}>
              <h2 className={styles.h2}>Aufgaben</h2>
              <ul className={styles.tasks}>
                {p.tasks.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </section>
          )}

          <section className={styles.section}>
            <h2 className={styles.h2}>Anforderungen</h2>
            <div className={styles.reqTags}>
              <span className={styles.reqLabel}>Module</span>
              <ModuleTags items={p.modules} highlight={match?.matchedSkills} />
              {p.technologies.length > 0 && (
                <>
                  <span className={styles.reqLabel}>Technologien</span>
                  <ModuleTags items={p.technologies} variant="tech" highlight={match?.matchedSkills} />
                </>
              )}
              {p.certifications.length > 0 && (
                <>
                  <span className={styles.reqLabel}>Zertifizierungen</span>
                  <ModuleTags items={p.certifications} variant="plain" />
                </>
              )}
            </div>
            <dl className={styles.reqTable}>
              {requirements.map((r) => (
                <div key={r.l}>
                  <dt>{r.l}</dt>
                  <dd>{r.v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {data.similar.length > 0 && (
            <section className={styles.section}>
              <h2 className={styles.h2}>Ähnliche Projekte</h2>
              <div className={styles.similar}>
                {data.similar.map((s) => (
                  <ProjectCard key={s.id} project={s} />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className={styles.sideCol}>
          {match ? (
            <MatchBreakdown match={match} perspective="berater" />
          ) : data.profileIncomplete ? (
            <div className={styles.sideCard}>
              <Sparkles size={20} className={styles.sideIcon} />
              <h3>Match Score freischalten</h3>
              <p>Ergänzen Sie Ihre SAP-Module im Expertenprofil, um Ihren persönlichen Match Score zu sehen.</p>
              <Button asChild>
                <Link to="/profil/bearbeiten">Profil vervollständigen</Link>
              </Button>
            </div>
          ) : !user ? (
            <div className={styles.sideCard}>
              <Lock size={20} className={styles.sideIcon} />
              <h3>Wie gut passt dieses Projekt zu Ihnen?</h3>
              <p>Registrierte Beraterinnen und Berater sehen ihren Match Score inklusive erfüllter und fehlender Anforderungen.</p>
              <Button asChild>
                <Link to="/registrieren?typ=berater">Kostenlos registrieren</Link>
              </Button>
              <Button asChild variant="link">
                <Link to="/login">Bereits registriert? Anmelden</Link>
              </Button>
            </div>
          ) : null}

          <div className={styles.sideCard}>
            <p className={styles.kicker}>Projektanbieter</p>
            <h3 className={styles.companyName}>
              <Link to={`/unternehmen/${company.id}`}>{company.name}</Link>
              {company.verified && <VerifiedBadge kind="unternehmen" />}
            </h3>
            <p className={styles.companyMeta}>
              {company.kind} · {company.industry} · {company.city}
              <br />
              {company.companySize}
            </p>
            <p className={styles.companyDesc}>{company.description}</p>
            <Link to={`/unternehmen/${company.id}`} className={styles.companyLink}>
              {company.openProjects} offene Projekte ansehen →
            </Link>
          </div>
        </aside>
      </div>

      <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Interesse bekunden</DialogTitle>
            <DialogDescription>
              {company.name} erhält Ihr Expertenprofil und Ihre Nachricht. Kostenlos und ohne Vermittlungsprovision.
            </DialogDescription>
          </DialogHeader>
          {match && (
            <div className={styles.applyMatch}>
              <MatchScore score={match.score} size="sm" />
              <span>
                {match.label} · Projektwahrscheinlichkeit {match.probability} %
              </span>
            </div>
          )}
          <Textarea
            rows={6}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Kurze Nachricht: Warum passen Sie zum Projekt? Verfügbarkeit, relevante Referenzen …"
            aria-label="Nachricht"
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setApplyOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={() => apply.mutate()} disabled={apply.isPending}>
              <Send size={15} /> {apply.isPending ? "Wird gesendet…" : "Absenden"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {isFetching && <span className={styles.srOnly}>Aktualisiere…</span>}
    </>
  );
}