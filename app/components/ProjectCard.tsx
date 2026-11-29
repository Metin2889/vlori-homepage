import { Link } from "react-router-dom";
import { MapPin, Wifi, CalendarDays, Clock, Bookmark, BookmarkCheck, Users, Sparkles } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { ProjectSummary } from "../endpoints/projects/search_POST.schema";
import { postProjectSave } from "../endpoints/projects/save_POST.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { useAuth } from "../helpers/useAuth";
import { ModuleTags } from "./ModuleTags";
import { MatchScore } from "./MatchScore";
import { VerifiedBadge } from "./VerifiedBadge";
import styles from "./ProjectCard.module.css";

export const ProjectCard = ({ project, className }: { project: ProjectSummary; className?: string }) => {
  const { authState } = useAuth();
  const qc = useQueryClient();
  const canSave = authState.type === "authenticated" && authState.user.accountType === "consultant";

  const save = useMutation({
    mutationFn: () => postProjectSave({ projectId: project.id, saved: !project.saved }),
    onSuccess: (r) => {
      toast.success(r.saved ? "Zur Merkliste hinzugefügt" : "Von der Merkliste entfernt");
      qc.invalidateQueries({ queryKey: ["projects"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <article className={`${styles.card} ${project.featured ? styles.featured : ""} ${className ?? ""}`}>
      <div className={styles.main}>
        <div className={styles.meta}>
          {project.featured && (
            <span className={styles.featuredTag}>
              <Sparkles size={12} /> Top-Projekt
            </span>
          )}
          <span>{sapCatalog.contractLabels[project.contractType]}</span>
          <span className={styles.sep}>·</span>
          <span>{sapCatalog.seniorityLabels[project.seniority]}</span>
          <span className={styles.sep}>·</span>
          <span>{sapCatalog.timeAgo(project.createdAt)}</span>
        </div>
        <h3 className={styles.title}>
          <Link to={`/projekte/${project.id}`} className={styles.titleLink}>
            {project.title}
          </Link>
        </h3>
        <div className={styles.company}>
          <Link to={`/unternehmen/${project.companyId}`}>{project.companyName}</Link>
          {project.companyVerified && <VerifiedBadge kind="unternehmen" />}
          <span className={styles.kind}>{project.companyKind}</span>
        </div>
        <ModuleTags items={[...project.modules, ...project.technologies.slice(0, 2)]} max={6} />
        <dl className={styles.facts}>
          <div>
            <dt className={styles.srOnly}>Ort</dt>
            <dd>
              <MapPin size={14} /> {project.city}
            </dd>
          </div>
          <div>
            <dt className={styles.srOnly}>Remote</dt>
            <dd>
              <Wifi size={14} /> {sapCatalog.remoteLabel(project.remotePercent)}
            </dd>
          </div>
          <div>
            <dt className={styles.srOnly}>Start</dt>
            <dd>
              <CalendarDays size={14} /> {sapCatalog.formatMonthYear(project.startDate)}
            </dd>
          </div>
          <div>
            <dt className={styles.srOnly}>Dauer</dt>
            <dd>
              <Clock size={14} /> {project.durationMonths} Monate
            </dd>
          </div>
        </dl>
      </div>
      <div className={styles.side}>
        {project.matchScore !== null ? (
          <MatchScore score={project.matchScore} label size="md" />
        ) : (
          <span className={styles.rate}>{sapCatalog.formatRate(project.dayRateMin, project.dayRateMax)}</span>
        )}
        {project.matchScore !== null && (
          <span className={styles.rateSmall}>{sapCatalog.formatRate(project.dayRateMin, project.dayRateMax)}</span>
        )}
        <span className={styles.apps}>
          <Users size={13} /> {project.applicationsCount} Interessent{project.applicationsCount === 1 ? "" : "en"}
        </span>
        {canSave && (
          <button
            type="button"
            className={`${styles.save} ${project.saved ? styles.saved : ""}`}
            onClick={() => save.mutate()}
            disabled={save.isPending}
            aria-label={project.saved ? "Von Merkliste entfernen" : "Auf Merkliste setzen"}
          >
            {project.saved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
          </button>
        )}
      </div>
    </article>
  );
};