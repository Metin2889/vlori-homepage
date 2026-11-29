import React from "react";
import styles from "./Panel.module.css";

type Props = {
  title?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
};

// Bordered white card with optional heading row.
export const Panel = ({ title, action, children, className, padded = true }: Props) => (
  <section className={`${styles.panel} ${padded ? styles.padded : ""} ${className ?? ""}`}>
    {(title || action) && (
      <div className={styles.head}>
        {title && <h2 className={styles.title}>{title}</h2>}
        {action}
      </div>
    )}
    {children}
  </section>
);