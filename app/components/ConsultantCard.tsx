import { Link } from "react-router-dom";
import { MapPin, Star, CalendarCheck, Wifi } from "lucide-react";
import type { ConsultantSummary } from "../endpoints/consultants/search_POST.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { ModuleTags } from "./ModuleTags";
import { MatchScore } from "./MatchScore";
import { VerifiedBadge } from "./VerifiedBadge";
import styles from "./ConsultantCard.module.css";

type Props = { consultant: ConsultantSummary; compact?: boolean; className?: string };

export const ConsultantCard = ({ consultant: c, compact = false, className }: Props) => (
  <article className={`${styles.card} ${compact ? styles.compact : ""} ${className ?? ""}`}>
    <div className={styles.head}>
      <span className={styles.avatar}>{sapCatalog.initials(c.name)}</span>
      <div className={styles.who}>
        <h3 className={styles.name}>
          <Link to={`/berater/${c.userId}`} className={styles.nameLink}>
            {c.name}
          </Link>
          {c.verified && <VerifiedBadge />}
        </h3>
        <p className={styles.headline}>{c.headline}</p>
      </div>
      {c.matchScore !== null && <MatchScore score={c.matchScore} size="md" label />}
    </div>
    <ModuleTags items={c.modules} max={compact ? 4 : 6} />
    {!compact && c.technologies.length > 0 && <ModuleTags items={c.technologies} max={4} variant="tech" />}
    <dl className={styles.facts}>
      <div>
        <dt>Standort</dt>
        <dd>
          <MapPin size={13} /> {c.city}
        </dd>
      </div>
      <div>
        <dt>Remote</dt>
        <dd>
          <Wifi size={13} /> {c.remotePercent} %
        </dd>
      </div>
      <div>
        <dt>Verfügbar</dt>
        <dd>
          <CalendarCheck size={13} /> {sapCatalog.formatMonthYear(c.availableFrom)}
        </dd>
      </div>
      <div>
        <dt>Tagessatz</dt>
        <dd className={styles.mono}>{c.dayRate ? sapCatalog.currency.format(c.dayRate) : "–"}</dd>
      </div>
    </dl>
    <div className={styles.foot}>
      <span>
        {sapCatalog.seniorityLabels[c.seniority]} · {c.yearsExperience} J. Erfahrung
      </span>
      {c.rating ? (
        <span className={styles.rating}>
          <Star size={13} /> {c.rating.toFixed(1)} <span className={styles.muted}>({c.reviewCount})</span>
        </span>
      ) : (
        <span className={styles.muted}>Neu im Netzwerk</span>
      )}
    </div>
    {c.missingSkills.length > 0 && (
      <p className={styles.missing}>Fehlt: {c.missingSkills.slice(0, 3).join(", ")}</p>
    )}
  </article>
);