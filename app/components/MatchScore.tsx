import styles from "./MatchScore.module.css";

type Props = { score: number; size?: "sm" | "md" | "lg"; label?: boolean; className?: string };

// Circular SAP Match Score indicator.
export const MatchScore = ({ score, size = "md", label = false, className }: Props) => {
  const dim = size === "lg" ? 104 : size === "md" ? 56 : 40;
  const stroke = size === "lg" ? 7 : size === "md" ? 4.5 : 3.5;
  const r = (dim - stroke) / 2;
  const c = 2 * Math.PI * r;
  const tone = score >= 85 ? styles.high : score >= 65 ? styles.mid : styles.low;
  return (
    <div className={`${styles.wrap} ${styles[size]} ${tone} ${className ?? ""}`} aria-label={`${score} Prozent Match`}>
      <svg width={dim} height={dim} viewBox={`0 0 ${dim} ${dim}`} aria-hidden="true">
        <circle cx={dim / 2} cy={dim / 2} r={r} className={styles.track} strokeWidth={stroke} fill="none" />
        <circle
          cx={dim / 2}
          cy={dim / 2}
          r={r}
          className={styles.bar}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.max(0, Math.min(100, score)) / 100)}
          strokeLinecap="round"
          transform={`rotate(-90 ${dim / 2} ${dim / 2})`}
        />
      </svg>
      <div className={styles.value}>
        <span className={styles.num}>{score}</span>
        <span className={styles.pct}>%</span>
        {label && <span className={styles.lbl}>Match</span>}
      </div>
    </div>
  );
};