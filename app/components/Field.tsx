import React from "react";
import styles from "./Field.module.css";

type Props = { label: string; hint?: string; children: React.ReactNode; className?: string; wide?: boolean };

// Labeled form row with optional hint; used in long editors.
export const Field = ({ label, hint, children, className, wide }: Props) => (
  <div className={`${styles.field} ${wide ? styles.wide : ""} ${className ?? ""}`}>
    <span className={styles.label}>{label}</span>
    {children}
    {hint && <span className={styles.hint}>{hint}</span>}
  </div>
);