import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { UserPlus, UserCheck, X, MessageSquare, Users, Handshake } from "lucide-react";
import { getNetwork, NetworkPerson } from "../endpoints/network_GET.schema";
import { postConnection } from "../endpoints/connections/request_POST.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { PageHeader } from "../components/PageHeader";
import { Panel } from "../components/Panel";
import { Button } from "../components/Button";
import { Skeleton } from "../components/Skeleton";
import { ModuleTags } from "../components/ModuleTags";
import { VerifiedBadge } from "../components/VerifiedBadge";
import styles from "./netzwerk.module.css";

const Person = ({ p, children, extra }: { p: NetworkPerson; children?: React.ReactNode; extra?: React.ReactNode }) => (
  <li className={styles.person}>
    <span className={styles.avatar}>{sapCatalog.initials(p.name)}</span>
    <div className={styles.personMain}>
      <Link to={p.link} className={styles.name}>
        {p.name} {p.verified && <VerifiedBadge />}
      </Link>
      <span className={styles.sub}>
        {p.subtitle}
        {p.city ? ` · ${p.city}` : ""}
      </span>
      {p.modules.length > 0 && <ModuleTags items={p.modules} max={5} />}
      {extra}
    </div>
    <div className={styles.actions}>{children}</div>
  </li>
);

export default function NetworkPage() {
  const qc = useQueryClient();
  const { data, isFetching } = useQuery({ queryKey: ["network"], queryFn: () => getNetwork() });
  const act = useMutation({
    mutationFn: (v: { userId: number; action: "anfragen" | "annehmen" | "entfernen" }) => postConnection(v),
    onSuccess: (r) => {
      toast.success(r.status === "verbunden" ? "Vernetzt" : r.status === "ausstehend" ? "Anfrage gesendet" : "Entfernt");
      qc.invalidateQueries({ queryKey: ["network"] });
      qc.invalidateQueries({ queryKey: ["consultants"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <>
      <Helmet>
        <title>Netzwerk – vlori</title>
      </Helmet>
      <PageHeader
        kicker="Expertennetzwerk"
        title="Ihr SAP-Netzwerk"
        subtitle="Vernetzen Sie sich mit Fachkolleginnen und -kollegen aus Ihren Modulen – für Austausch, Empfehlungen und gemeinsame Projekte."
        actions={
          <Button asChild variant="outline">
            <Link to="/community?gruppe=S%2F4HANA">
              <Users size={16} /> Fachgruppen
            </Link>
          </Button>
        }
      />
      <div className={styles.layout}>
        <div className={styles.main}>
          {!!data?.incoming.length && (
            <Panel title={`Offene Anfragen (${data.incoming.length})`} className={styles.highlight}>
              <ul className={styles.list}>
                {data.incoming.map((p) => (
                  <Person key={p.id} p={p}>
                    <Button size="sm" onClick={() => act.mutate({ userId: p.id, action: "annehmen" })}>
                      <UserCheck size={14} /> Annehmen
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => act.mutate({ userId: p.id, action: "entfernen" })}>
                      <X size={14} /> Ablehnen
                    </Button>
                  </Person>
                ))}
              </ul>
            </Panel>
          )}
          <Panel title={`Meine Kontakte (${data?.connections.length ?? 0})`}>
            {isFetching && !data ? (
              <Skeleton className={styles.sk} />
            ) : data?.connections.length === 0 ? (
              <p className={styles.muted}>Noch keine Kontakte. Starten Sie mit den Vorschlägen rechts.</p>
            ) : (
              <ul className={styles.list}>
                {data?.connections.map((p) => (
                  <Person key={p.id} p={p}>
                    <Button size="sm" variant="outline" asChild>
                      <Link to={`/nachrichten?mit=${p.id}`}>
                        <MessageSquare size={14} /> Nachricht
                      </Link>
                    </Button>
                  </Person>
                ))}
              </ul>
            )}
          </Panel>
          {!!data?.outgoing.length && (
            <Panel title="Gesendete Anfragen">
              <ul className={styles.list}>
                {data.outgoing.map((p) => (
                  <Person key={p.id} p={p}>
                    <Button size="sm" variant="ghost" onClick={() => act.mutate({ userId: p.id, action: "entfernen" })}>
                      Zurückziehen
                    </Button>
                  </Person>
                ))}
              </ul>
            </Panel>
          )}
        </div>
        <aside className={styles.side}>
          <Panel title={<><Handshake size={16} /> Vorschläge für Sie</>}>
            <ul className={styles.list}>
              {data?.suggestions.map((p) => (
                <Person
                  key={p.id}
                  p={p}
                  extra={
                    p.shared.length > 0 && (
                      <span className={styles.shared}>Gemeinsame Module: {p.shared.join(", ")}</span>
                    )
                  }
                >
                  <Button size="icon-md" variant="outline" onClick={() => act.mutate({ userId: p.id, action: "anfragen" })} aria-label={`Mit ${p.name} vernetzen`}>
                    <UserPlus size={15} />
                  </Button>
                </Person>
              ))}
            </ul>
          </Panel>
        </aside>
      </div>
    </>
  );
}