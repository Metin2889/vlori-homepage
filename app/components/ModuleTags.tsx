import styles from "./ModuleTags.module.css";

type Props = {
  items: string[];
  max?: number;
  variant?: "module" | "tech" | "plain";
  highlight?: string[];
  className?: string;
};

// Monospace "part-number" style tags for SAP modules and technologies.
export const ModuleTags = ({ items, max, variant = "module", highlight, className }: Props) => {
  const shown = max ? items.slice(0, max) : items;
  const rest = max ? items.length - shown.length : 0;
  const hl = new Set((highlight ?? []).map((h) => h.toLowerCase()));
  return (
    <ul className={`${styles.list} ${className ?? ""}`}>
      {shown.map((m) => (
        <li
          key={m}
          className={`${styles.tag} ${styles[variant]} ${hl.has(m.toLowerCase()) ? styles.hl : ""}`}
        >
          {m}
        </li>
      ))}
      {rest > 0 && <li className={`${styles.tag} ${styles.more}`}>+{rest}</li>}
    </ul>
  );
};