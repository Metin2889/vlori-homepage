import { useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Flag, BadgeCheck, Users, Building2, Briefcase, ExternalLink, Check, X, Trash2 } from "lucide-react";
import { getAdminOverview, AdminReport } from "../endpoints/admin/overview_GET.schema";
import { postResolveReport } from "../endpoints/admin/resolve_report_POST.schema";
import { postAdminVerify } from "../endpoints/admin/verify_POST.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { PageHeader } from "../components/PageHeader";
import { Panel } from "../components/Panel";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { Switch } from "../components/Switch";
import { Skeleton } from "../components/Skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/Tabs";
import styles from "./admin.module.css";

const STATUS_VARIANT = { offen: "warning", erledigt: "success", abgelehnt: "secondary" } as const;

export default function AdminPage() {
  const qc = useQueryClient();
  const [showDone, setShowDone] = useState(false);
  const { data, isFetching } = useQuery({ queryKey: ["admin"], queryFn: () => getAdminOverview() });

  const resolve = useMutation({
    mutationFn: (v: { report: AdminReport; status: "erledigt" | "abgelehnt"; removeContent?: boolean }) =>
      postResolveReport({ reportId: v.report.id, status: v.status, removeContent: v.removeContent ?? false }),
    onSuccess: (r) => {
      toast.success(r.removed ? "Meldung erledigt, Inhalt entfernt/pausiert" : "Meldung aktualisiert");
      qc.invalidateQueries({ queryKey: ["admin"] });
      qc.invalidateQueries({ queryKey: ["posts"] });
      qc.invalidateQueries({ queryKey: ["projects"] });
    },
    onError: (e) => toast.error(e.message),
  });
  const verify = useMutation({
    mutationFn: postAdminVerify,
    onSuccess: () => {
      toast.success("Verifizierung aktualisiert");
      qc.invalidateQueries({ queryKey: ["admin"] });
      qc.invalidateQueries({ queryKey: ["consultants"] });
      qc.invalidateQueries({ queryKey: ["companies"] });
    },
    onError: (e) => toast.error(e.message),
  });

  const reports = (data?.reports ?? []).filter((r) => showDone || r.status === "offen");
  const s = data?.stats;

  return (
    <>
      <Helmet>
        <title>Moderation & Verwaltung – vlori</title>
      </Helmet>
      <PageHeader kicker="Administration" title="Moderation & Verifizierung" subtitle="Meldungen bearbeiten, Profile und Unternehmen verifizieren – damit das Netzwerk gesund wächst." />
      <div className={styles.wrap}>
        <div className={styles.stats}>
          {[
            [<Users key="u" size={16} />, "Mitglieder", s?.users],
            [<BadgeCheck key="b" size={16} />, "Beraterprofile", s?.consultants],
            [<Building2 key="c" size={16} />, "Unternehmen", s?.companies],
            [<Briefcase key="p" size={16} />, "Offene Projekte", s?.openProjects],
            [<Flag key="f" size={16} />, "Offene Meldungen", s?.openReports],
            [<BadgeCheck key="v" size={16} />, "Ausstehende Verifizierungen", s?.pendingVerifications],
          ].map(([icon, label, n]) => (
            <div key={label as string} className={styles.stat}>
              <span className={styles.statLabel}>
                {icon} {label}
              </span>
              <span className={styles.statNum}>{n ?? "–"}</span>
            </div>
          ))}
        </div>

        <Tabs defaultValue="reports">
          <TabsList>
            <TabsTrigger value="reports">Meldungen ({s?.openReports ?? 0})</TabsTrigger>
            <TabsTrigger value="consultants">Beraterprofile</TabsTrigger>
            <TabsTrigger value="companies">Unternehmen</TabsTrigger>
          </TabsList>

          <TabsContent value="reports">
            <Panel
              title={<><Flag size={16} /> Meldungen</>}
              action={
                <label className={styles.toggle}>
                  Erledigte anzeigen <Switch checked={showDone} onCheckedChange={setShowDone} />
                </label>
              }
            >
              {isFetching && !data ? (
                <Skeleton className={styles.sk} />
              ) : reports.length === 0 ? (
                <p className={styles.muted}>Keine offenen Meldungen. 🌿</p>
              ) : (
                <ul className={styles.list}>
                  {reports.map((r) => (
                    <li key={r.id} className={styles.report}>
                      <div className={styles.reportMain}>
                        <div className={styles.reportTop}>
                          <Badge variant={STATUS_VARIANT[r.status]}>{r.status}</Badge>
                          <strong>{r.reason}</strong>
                          <span className={styles.time}>{sapCatalog.timeAgo(r.createdAt)}</span>
                        </div>
                        <span className={styles.target}>
                          {r.targetLink ? (
                            <Link to={r.targetLink}>
                              {r.targetLabel} <ExternalLink size={12} />
                            </Link>
                          ) : (
                            r.targetLabel
                          )}
                        </span>
                        {r.details && <p className={styles.details}>„{r.details}“</p>}
                        <span className={styles.sub}>Gemeldet von {r.reporterName}</span>
                      </div>
                      {r.status === "offen" && (
                        <div className={styles.actions}>
                          {["beitrag", "kommentar", "projekt"].includes(r.targetType) && (
                            <Button size="sm" variant="destructive" onClick={() => resolve.mutate({ report: r, status: "erledigt", removeContent: true })}>
                              <Trash2 size={14} /> {r.targetType === "projekt" ? "Projekt pausieren" : "Inhalt entfernen"}
                            </Button>
                          )}
                          <Button size="sm" variant="outline" onClick={() => resolve.mutate({ report: r, status: "erledigt" })}>
                            <Check size={14} /> Erledigt
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => resolve.mutate({ report: r, status: "abgelehnt" })}>
                            <X size={14} /> Kein Verstoß
                          </Button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </TabsContent>

          <TabsContent value="consultants">
            <Panel title={<><BadgeCheck size={16} /> Profilverifizierung</>} padded={false}>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>E-Mail</th>
                      <th>Zertifizierungen</th>
                      <th>Verifiziert</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.consultants.map((c) => (
                      <tr key={c.userId}>
                        <td>
                          <Link to={`/berater/${c.userId}`}>{c.name}</Link>
                          <span className={styles.sub}>{c.headline}</span>
                        </td>
                        <td className={styles.mono}>{c.email}</td>
                        <td className={styles.small}>{c.certifications.length ? c.certifications.join("; ") : "–"}</td>
                        <td>
                          <Switch
                            checked={c.verified}
                            onCheckedChange={(v) => verify.mutate({ kind: "profil", id: c.userId, verified: v })}
                            aria-label={`${c.name} verifizieren`}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </TabsContent>

          <TabsContent value="companies">
            <Panel title={<><Building2 size={16} /> Unternehmensverifizierung</>} padded={false}>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Unternehmen</th>
                      <th>Kontakt</th>
                      <th>Website</th>
                      <th>Verifiziert</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.companies.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <Link to={`/unternehmen/${c.id}`}>{c.name}</Link>
                          <span className={styles.sub}>
                            {c.kind} · {c.city || "–"}
                          </span>
                        </td>
                        <td className={styles.mono}>{c.ownerEmail}</td>
                        <td className={styles.small}>{c.website || "–"}</td>
                        <td>
                          <Switch
                            checked={c.verified}
                            onCheckedChange={(v) => verify.mutate({ kind: "unternehmen", id: c.id, verified: v })}
                            aria-label={`${c.name} verifizieren`}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}