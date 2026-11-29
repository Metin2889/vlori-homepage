import { useState } from "react";
import { Checkbox } from "./Checkbox";
import styles from "./FilterGroup.module.css";

type Option = { value: string; label: string; hint?: string };

type Props = {
  title: string;
  options: Option[];
  selected: string[];
  onChange: (next: string[]) => void;
  initialVisible?: number;
  mono?: boolean;
  className?: string;
};

// Collapsible checkbox list used in search sidebars.
export const FilterGroup = ({ title, options, selected, onChange, initialVisible = 6, mono, className }: Props) => {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? options : options.slice(0, initialVisible);
  const toggle = (v: string) =>
    onChange(selected.includes(v) ? selected.filter((s) => s !== v) : [...selected, v]);
  return (
    <fieldset className={`${styles.group} ${className ?? ""}`}>
      <legend className={styles.title}>
        {title}
        {selected.length > 0 && (
          <button type="button" className={styles.clear} onClick={() => onChange([])}>
            zurücksetzen
          </button>
        )}
      </legend>
      <ul className={styles.list}>
        {visible.map((o) => {
          const id = `f-${title}-${o.value}`.replace(/[^a-zA-Z0-9-]/g, "_");
          return (
            <li key={o.value}>
              <label htmlFor={id} className={styles.row}>
                <Checkbox id={id} checked={selected.includes(o.value)} onChange={() => toggle(o.value)} />
                <span className={mono ? styles.mono : undefined}>{o.label}</span>
                {o.hint && <span className={styles.hint}>{o.hint}</span>}
              </label>
            </li>
          );
        })}
      </ul>
      {options.length > initialVisible && (
        <button type="button" className={styles.more} onClick={() => setExpanded((e) => !e)}>
          {expanded ? "Weniger anzeigen" : `Alle ${options.length} anzeigen`}
        </button>
      )}
    </fieldset>
  );
};