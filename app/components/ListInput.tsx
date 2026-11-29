import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Input } from "./Input";
import { Button } from "./Button";
import styles from "./ListInput.module.css";

type Props = { value: string[]; onChange: (v: string[]) => void; placeholder?: string; className?: string };

// Free-text list editor (tasks, certifications, soft skills).
export const ListInput = ({ value, onChange, placeholder, className }: Props) => {
  const [draft, setDraft] = useState("");
  const add = () => {
    const t = draft.trim();
    if (t && !value.includes(t)) onChange([...value, t]);
    setDraft("");
  };
  return (
    <div className={`${styles.wrap} ${className ?? ""}`}>
      {value.length > 0 && (
        <ul className={styles.list}>
          {value.map((v) => (
            <li key={v}>
              <span>{v}</span>
              <button type="button" aria-label={`${v} entfernen`} onClick={() => onChange(value.filter((x) => x !== v))}>
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className={styles.row}>
        <Input
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <Button variant="outline" size="icon-md" onClick={add} aria-label="Hinzufügen">
          <Plus size={16} />
        </Button>
      </div>
    </div>
  );
};