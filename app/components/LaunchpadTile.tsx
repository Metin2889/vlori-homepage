import React from "react";
import { Link } from "react-router-dom";
import { Clock } from "lucide-react";
import styles from "./LaunchpadTile.module.css";

export type TileColor = "blue" | "green" | "amber" | "violet" | "teal" | "slate" | "rose";
type Tone = "accent" | "good" | "warn" | "neutral";

type Props = {
  to?: string;
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  color?: TileColor;
  kpi?: string | number | null;
  unit?: string;
  tone?: Tone;
  footer?: string;
  badge?: number;
  visual?: React.ReactNode;
  soon?: boolean;
  wide?: boolean;
  className?: string;
};

// Launchpad app tile: coloured app icon, title, live KPI, optional micro chart, footer.
export const LaunchpadTile = ({ to, title, subtitle, icon, color = "blue", kpi, unit, tone = "neutral", footer, badge, visual, soon, wide, className }: Props) => {
  const hasKpi = kpi !== undefined && kpi !== null;
  const body = (
    <>
      <div className={styles.top}>
        <span className={styles.appIcon}>{icon}</span>
        {hasKpi && (
          <span className={`${styles.kpi} ${styles[tone]}`}>
            {kpi}
            {unit && <span className={styles.unit}>{unit}</span>}
          </span>
        )}
      </div>
      <div className={styles.head}>
        <span className={styles.title}>{title}</span>
        {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
      </div>
      <div className={styles.visual}>{visual}</div>
      <div className={styles.footer}>
        {soon ? (
          <span className={styles.soonTag}>
            <Clock size={12} /> Demnächst
          </span>
        ) : (
          footer
        )}
      </div>
      {!!badge && (
        <span className={styles.badge} aria-label={`${badge} neu`}>
          {badge}
        </span>
      )}
    </>
  );
  const cls = `${styles.tile} ${styles[color]} ${wide ? styles.wide : ""} ${soon ? styles.soon : ""} ${className ?? ""}`;
  if (soon || !to) return <div className={cls} aria-disabled={soon}>{body}</div>;
  return (
    <Link to={to} className={cls}>
      {body}
    </Link>
  );
};