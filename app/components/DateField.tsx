import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "./Popover";
import { Calendar } from "./Calendar";
import { Button } from "./Button";
import styles from "./DateField.module.css";

type Props = { value: Date | null; onChange: (d: Date | null) => void; placeholder?: string; className?: string };

export const DateField = ({ value, onChange, placeholder = "ab sofort", className }: Props) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className={`${styles.trigger} ${className ?? ""}`}>
          <CalendarDays size={15} />
          {value ? value.toLocaleDateString("de-DE") : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start">
        <Calendar
          mode="single"
          selected={value ?? undefined}
          onSelect={(d: Date | undefined) => {
            onChange(d ?? null);
            setOpen(false);
          }}
        />
        {value && (
          <Button variant="ghost" size="sm" onClick={() => { onChange(null); setOpen(false); }}>
            Zurücksetzen (ab sofort)
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
};