import { useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, TrendingUp } from "lucide-react";
import { BloomFlower } from "./BloomFlower";
import { MatchScore } from "./MatchScore";
import styles from "./BloomHero.module.css";

type Node = { code: string; label?: string; x: number; y: number };

const NODES: Node[] = [
  { code: "FI", x: 14, y: 22 },
  { code: "CO", x: 30, y: 7 },
  { code: "MM", x: 72, y: 9 },
  { code: "SD", x: 88, y: 26 },
  { code: "EWM", x: 92, y: 58 },
  { code: "BTP", x: 78, y: 86 },
  { code: "ABAP", x: 44, y: 94 },
  { code: "SuccessFactors", label: "SuccessFactors", x: 14, y: 80 },
  { code: "S/4HANA", x: 6, y: 50 },
];

type Props = {
  className?: string;
  /** Open projects per module code — shown on hover/focus of a node. */
  counts?: Record<string, number>;
};

// Hero illustration that doubles as navigation: the cornflower at the centre,
// SAP modules around it. Every node is a link into the project search; hovering
// or focusing one lights up its connection and reveals the live project count.
export const BloomHero = ({ className, counts }: Props) => {
  const [active, setActive] = useState<string | null>(null);

  return (
    <div className={`${styles.stage} ${className ?? ""}`} data-active={active ? "true" : undefined}>
      <div className={styles.halo} aria-hidden="true" />
      <svg className={styles.lines} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {NODES.map((n, i) => {
          const m = NODES[(i + 1) % NODES.length];
          return (
            <line
              key={`r${n.code}`}
              x1={n.x}
              y1={n.y}
              x2={m.x}
              y2={m.y}
              className={styles.ring}
              style={{ animationDelay: `${1500 + i * 110}ms` }}
              pathLength={1}
            />
          );
        })}
        {NODES.map((n, i) => (
          <line
            key={n.code}
            x1={50}
            y1={50}
            x2={n.x}
            y2={n.y}
            className={`${styles.line} ${active === n.code ? styles.lineActive : ""}`}
            style={{ animationDelay: `${600 + i * 130}ms` }}
            pathLength={1}
          />
        ))}
      </svg>

      <nav className={styles.nodes} aria-label="Projekte nach SAP-Modul">
        {NODES.map((n, i) => {
          const count = counts?.[n.code];
          return (
            <Link
              key={n.code}
              to={`/projekte?module=${encodeURIComponent(n.code)}`}
              className={`${styles.node} ${active === n.code ? styles.nodeActive : ""}`}
              style={{ left: `${n.x}%`, top: `${n.y}%`, animationDelay: `${800 + i * 130}ms` }}
              onMouseEnter={() => setActive(n.code)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(n.code)}
              onBlur={() => setActive(null)}
              aria-label={`${n.label ?? n.code}${
                count !== undefined ? ` – ${count} ${count === 1 ? "offenes Projekt" : "offene Projekte"}` : ""
              }`}
            >
              <span className={styles.nodeCode}>{n.label ?? n.code}</span>
              {count !== undefined && (
                <span className={styles.nodeCount} aria-hidden="true">
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className={styles.flower} aria-hidden="true">
        <BloomFlower size={230} animate delay={150} />
      </div>

      <div className={`${styles.card} ${styles.cardMatch}`} aria-hidden="true">
        <MatchScore score={96} size="sm" />
        <div>
          <strong>Neuer Top-Match</strong>
          <span>FI/CO, S/4HANA, 70 % remote</span>
        </div>
      </div>
      <div className={`${styles.card} ${styles.cardGrow}`} aria-hidden="true">
        <span className={styles.growIcon}>
          <TrendingUp size={16} />
        </span>
        <div>
          <strong>+12 Kontakte</strong>
          <span>Ihr Netzwerk wächst</span>
        </div>
      </div>
      <div className={`${styles.card} ${styles.cardAi}`} aria-hidden="true">
        <Sparkles size={15} />
        <span>KI-Profil in 2 Minuten</span>
      </div>
    </div>
  );
};
