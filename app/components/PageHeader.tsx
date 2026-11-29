import React from "react";
import styles from "./PageHeader.module.css";

type Props = {
  kicker?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
};

// Consistent page heading band used on all inner pages.
export const PageHeader = ({ kicker, title, subtitle, actions, children, className }: Props) => (
  <div className={`${styles.band} ${className ?? ""}`}>
    <div className={styles.inner}>
      <div className={styles.row}>
        <div className={styles.text}>
          {kicker && <p className={styles.kicker}>{kicker}</p>}
          <h1 className={styles.title}>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
      {children}
    </div>
  </div>
);