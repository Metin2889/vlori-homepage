import styles from "./ChipPicker.module.css";

type Props = {
  options: string[];
  value: string[];
  onChange: (next: string[]) => void;
  mono?: boolean;
  max?: number;
  className?: string;
};

// Toggleable tag chips for multi-select of modules, technologies, languages, etc.
export const ChipPicker = ({ options, value, onChange, mono, max, className }: Props) => {
  const all = Array.from(new Set([...options, ...value]));
  const toggle = (o: string) => {
    if (value.includes(o)) onChange(value.filter((v) => v !== o));
    else if (!max || value.length < max) onChange([...value, o]);
  };
  return (
    <div className={`${styles.wrap} ${className ?? ""}`} role="group">
      {all.map((o) => {
        const on = value.includes(o);
        return (
          <button
            key={o}
            type="button"
            aria-pressed={on}
            className={`${styles.chip} ${on ? styles.on : ""} ${mono ? styles.mono : ""}`}
            onClick={() => toggle(o)}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
};