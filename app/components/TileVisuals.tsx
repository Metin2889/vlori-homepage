import React from "react";
import styles from "./TileVisuals.module.css";

// Small charts for launchpad tiles.

export const TileProgress = ({ value, label }: { value: number; label?: string }) => (
  <div className={styles.progressWrap}>
    {label && <span className={styles.progressLabel}>{label}</span>}
    <div className={styles.progress} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: `${Math.max(2, Math.min(100, value))}%` }} />
    </div>
  </div>
);

export const TileBars = ({ values, labels }: { values: number[]; labels: string[] }) => {
  const max = Math.max(1, ...values);
  return (
    <div className={styles.bars}>
      {values.map((v, i) => (
        <div key={labels[i]} className={styles.barCol} title={`${labels[i]}: ${v}`}>
          <span className={styles.barVal}>{v}</span>
          <span className={`${styles.bar} ${i === values.length - 1 ? styles.barHot : ""}`} style={{ height: `${Math.max(6, (v / max) * 100)}%` }} />
          <span className={styles.barLbl}>{labels[i]}</span>
        </div>
      ))}
    </div>
  );
};

export const TileSteps = ({ steps }: { steps: { label: string; value: number }[] }) => (
  <div className={styles.steps}>
    {steps.map((s) => (
      <div key={s.label} className={`${styles.step} ${s.value > 0 ? styles.stepOn : ""}`}>
        <span className={styles.stepVal}>{s.value}</span>
        <span className={styles.stepLbl}>{s.label}</span>
      </div>
    ))}
  </div>
);

export const TileAvatars = ({ names, more }: { names: string[]; more?: number }) => (
  <div className={styles.avatars}>
    {names.slice(0, 4).map((n) => (
      <span key={n} className={styles.avatar} title={n}>
        {n
          .split(/\s+/)
          .filter((p) => !p.endsWith("."))
          .slice(0, 2)
          .map((p) => p[0])
          .join("")}
      </span>
    ))}
    {!!more && more > 0 && <span className={`${styles.avatar} ${styles.more}`}>+{more}</span>}
  </div>
);

export const TileNote = ({ children }: { children: React.ReactNode }) => <p className={styles.note}>{children}</p>;