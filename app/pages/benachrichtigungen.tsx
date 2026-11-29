import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bell, CheckCheck, Radar, Trash2, Search } from "lucide-react";
import { getNotifications } from "../endpoints/notifications/list_GET.schema";
import { postNotificationsRead } from "../endpoints/notifications/read_POST.schema";
import { postSearchAgentDelete } from "../endpoints/search_agents/delete_POST.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { Button } from "../components/Button";
import { Skeleton } from "../components/Skeleton";
import { PageHeader } from "../components/PageHeader";
import { Panel } from "../components/Panel";
import styles from "./benachrichtigungen.module.css";

export default function NotificationsPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data, isFetching } = useQuery({ queryKey: ["notifications"], queryFn: () => getNotifications() });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["notifications"] });
    qc.invalidateQueries({ queryKey: ["me", "summary"] });
    qc.invalidateQueries({ queryKey: ["dashboard"] });
  };
  const markRead = useMutation({
    mutationFn: (ids?: number[]) => postNotificationsRead({ ids }),
    onSuccess: invalidate,
  });
  const delAgent = useMutation({
    mutationFn: (id: number) => postSearchAgentDelete({ id }),
    onSuccess: () => {
      toast.success("Suchauftrag gelöscht");
      invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const unread = data?.notifications.filter((n) => !n.isRead).length ?? 0;

  return (
    <>
      <Helmet>
        <title>Benachrichtigungen – vlori</title>
      </Helmet>
      <PageHeader
        kicker="Benachrichtigungen"
        title="Was gibt es Neues?"
        subtitle="Neue Top-Matches, Statusänderungen Ihrer Bewerbungen, Vernetzungsanfragen und Treffer Ihrer Suchaufträge."
        actions={
          unread > 0 ? (
            <Button variant="outline" onClick={() => markRead.mutate(undefined)} disabled={markRead.isPending}>
              <CheckCheck size={16} /> Alle als gelesen markieren
            </Button>
          ) : undefined
        }
      />
      <div className={styles.layout}>
        <Panel title={<><Bell size={16} /> Benachrichtigungen {unread > 0 && <span className={styles.count}>{unread} neu</span>}</>} padded={false}>
          {isFetching && !data ? (
            <div className={styles.pad}>
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className={styles.sk} />
              ))}
            </div>
          ) : data?.notifications.length === 0 ? (
            <p className={styles.empty}>Keine Benachrichtigungen vorhanden.</p>
          ) : (
            <ul className={styles.list}>
              {data?.notifications.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    className={`${styles.item} ${n.isRead ? "" : styles.unread}`}
                    onClick={() => {
                      if (!n.isRead) markRead.mutate([n.id]);
                      if (n.link) navigate(n.link);
                    }}
                  >
                    <span className={styles.dot} aria-hidden="true" />
                    <span className={styles.itemMain}>
                      <strong>{n.title}</strong>
                      <span>{n.body}</span>
                    </span>
                    <span className={styles.time}>{sapCatalog.timeAgo(n.createdAt)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title={<><Radar size={16} /> Suchaufträge</>}
          action={
            <Button asChild variant="ghost" size="sm">
              <Link to="/projekte">
                <Search size={14} /> Neu
              </Link>
            </Button>
          }
        >
          {data?.searchAgents.length === 0 ? (
            <p className={styles.muted}>
              Speichern Sie in der Projektsuche einen Suchauftrag – wir benachrichtigen Sie, sobald neue passende
              SAP-Projekte erscheinen.
            </p>
          ) : (
            <ul className={styles.agents}>
              {data?.searchAgents.map((a) => (
                <li key={a.id}>
                  <div>
                    <strong>{a.name}</strong>
                    <span>
                      Seit {sapCatalog.formatDate(a.createdAt)} · {a.emailEnabled ? "E-Mail aktiv" : "nur in der App"}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-md"
                    onClick={() => delAgent.mutate(a.id)}
                    aria-label={`Suchauftrag ${a.name} löschen`}
                  >
                    <Trash2 size={15} />
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <p className={styles.note}>
            E-Mail-Benachrichtigungen werden versendet, sobald der E-Mail-Versand für die Plattform aktiviert ist.
          </p>
        </Panel>
      </div>
    </>
  );
}