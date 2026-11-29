import { CheckCircle2, CircleDashed, XCircle, MinusCircle, TrendingUp } from "lucide-react";
import type { MatchResult } from "../helpers/matchEngine";
import { MatchScore } from "./MatchScore";
import styles from "./MatchBreakdown.module.css";

const ICON = {
  erfüllt: <CheckCircle2 size={16} className={styles.ok} />,
  teilweise: <CircleDashed size={16} className={styles.part} />,
  fehlt: <XCircle size={16} className={styles.miss} />,
  neutral: <MinusCircle size={16} className={styles.neutral} />,
};

type Props = { match: MatchResult; perspective: "berater" | "unternehmen"; className?: string };

// Explains a Match Score: fulfilled/missing criteria, probability and improvement hints.
export const MatchBreakdown = ({ match, perspective, className }: Props) => (
  <section className={`${styles.box} ${className ?? ""}`} aria-label="Match-Analyse">
    <div className={styles.head}>
      <MatchScore score={match.score} size="lg" label />
      <div>
        <p className={styles.kicker}>SAP Match Score</p>
        <h2 className={styles.label}>{match.label}</h2>
        <p className={styles.prob}>
          Projektwahrscheinlichkeit <strong>{match.probability} %</strong>
        </p>
      </div>
    </div>
    <ul className={styles.list}>
      {match.criteria.map((c) => (
        <li key={c.key} className={styles.item}>
          {ICON[c.state]}
          <div className={styles.text}>
            <span className={styles.critLabel}>{c.label}</span>
            <span className={styles.detail}>{c.detail}</span>
          </div>
          <span className={styles.weight}>
            {Math.round(c.points)}/{c.weight}
          </span>
        </li>
      ))}
    </ul>
    {match.improvements.length > 0 && (
      <div className={styles.improve}>
        <p className={styles.improveTitle}>
          <TrendingUp size={15} />
          {perspective === "berater" ? "So erhöhen Sie Ihren Match Score" : "Lücken zum Anforderungsprofil"}
        </p>
        <ul>
          {match.improvements.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      </div>
    )}
    <p className={styles.note}>
      Der Score wird aus über 20 gewichteten Kriterien berechnet und lernt aus Interviews, Zusagen und Feedback.
    </p>
  </section>
);