import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useQuery } from "@tanstack/react-query";
import { Building2, Globe, MapPin, Users, MessageSquare, Pencil, Plus } from "lucide-react";
import { getCompanyDetail } from "../endpoints/companies/detail_GET.schema";
import { useAuth } from "../helpers/useAuth";
import { sapCatalog } from "../helpers/sapCatalog";
import { Button } from "../components/Button";
import { Skeleton } from "../components/Skeleton";
import { VerifiedBadge } from "../components/VerifiedBadge";
import { ReportButton } from "../components/ReportButton";
import { ProjectCard } from "../components/ProjectCard";
import { Panel } from "../components/Panel";
import styles from "./unternehmen.$companyId.module.css";

export default function CompanyPage() {
  const { companyId } = useParams();
  const id = Number(companyId);
  const { authState } = useAuth();
  const user = authState.type === "authenticated" ? authState.user : null;
  const { data, error } = useQuery({
    queryKey: ["companies", "detail", id, user?.id ?? 0],
    queryFn: () => getCompanyDetail({ id }),
  });

  if (error) return <p className={styles.error}>{error.message}</p>;
  if (!data)
    return (
      <div className={styles.container}>
        <Skeleton className={styles.sk} />
      </div>
    );
  const c = data.company;

  return (
    <>
      <Helmet>
        <title>{c.name} – SAP-Projekte – vlori</title>
      </Helmet>
      <div className={styles.band}>
        <div className={`${styles.container} ${styles.head}`}>
          <span className={styles.logo}>{sapCatalog.initials(c.name)}</span>
          <div className={styles.headMain}>
            <p className={styles.kicker}>{c.kind}</p>
            <h1 className={styles.name}>
              {c.name} {c.verified && <VerifiedBadge kind="unternehmen" />}
            </h1>
            <div className={styles.meta}>
              <span><Building2 size={14} /> {c.industry}</span>
              <span><MapPin size={14} /> {c.city}</span>
              <span><Users size={14} /> {c.companySize}</span>
              {c.website && (
                <a href={c.website} target="_blank" rel="noreferrer">
                  <Globe size={14} /> Website
                </a>
              )}
            </div>
          </div>
          <div className={styles.actions}>
            {data.isOwner ? (
              <>
                <Button asChild variant="outline">
                  <Link to="/profil/bearbeiten"><Pencil size={15} /> Profil bearbeiten</Link>
                </Button>
                <Button asChild>
                  <Link to="/projekte/neu"><Plus size={15} /> Projekt veröffentlichen</Link>
                </Button>
              </>
            ) : user ? (
              <>
                <Button asChild>
                  <Link to={`/nachrichten?mit=${c.ownerUserId}`}><MessageSquare size={15} /> {c.contactName} kontaktieren</Link>
                </Button>
                <ReportButton targetType="unternehmen" targetId={c.id} />
              </>
            ) : null}
          </div>
        </div>
      </div>
      <div className={`${styles.container} ${styles.layout}`}>
        <div className={styles.main}>
          <h2 className={styles.h2}>Offene SAP-Projekte ({data.stats.openProjects})</h2>
          {data.projects.length === 0 ? (
            <p className={styles.muted}>Aktuell keine offenen Projekte.</p>
          ) : (
            <div className={styles.list}>
              {data.projects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          )}
        </div>
        <aside className={styles.side}>
          <Panel title="Über das Unternehmen">
            <p className={styles.prose}>{c.description || "Keine Beschreibung hinterlegt."}</p>
          </Panel>
          <Panel title="Auf vlori">
            <dl className={styles.stats}>
              <div><dt>Offene Projekte</dt><dd>{data.stats.openProjects}</dd></div>
              <div><dt>Projekte gesamt</dt><dd>{data.stats.totalProjects}</dd></div>
              <div><dt>Erfolgreiche Besetzungen</dt><dd>{data.stats.placements}</dd></div>
              <div><dt>Mitglied seit</dt><dd>{new Date(c.createdAt).getFullYear()}</dd></div>
            </dl>
            {c.verified && (
              <p className={styles.verified}>
                <VerifiedBadge kind="unternehmen" /> Unternehmensdaten geprüft
              </p>
            )}
          </Panel>
        </aside>
      </div>
    </>
  );
}