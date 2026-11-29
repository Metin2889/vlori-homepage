import { useId } from "react";
import styles from "./BloomFlower.module.css";

type Props = {
  size?: number;
  /** 0 = closed bud, 1 = full bloom. Ignored when animate is true (animates to 1). */
  bloom?: number;
  animate?: boolean;
  /** Delay before the bloom animation starts, in ms. */
  delay?: number;
  stem?: boolean;
  mono?: boolean;
  className?: string;
  title?: string;
};

const OUTER = 8;
const INNER = 8;
const PETAL = "M0 0 C -15 -16, -15 -44, 0 -58 C 15 -44, 15 -16, 0 0 Z";
const PETAL_INNER = "M0 0 C -10 -12, -10 -30, 0 -40 C 10 -30, 10 -12, 0 0 Z";

// vlori signature: a cornflower that unfolds from bud to bloom —
// a career (and a network) that keeps blossoming.
export const BloomFlower = ({ size = 120, bloom = 1, animate = false, delay = 0, stem = false, mono = false, className, title }: Props) => {
  const uid = useId().replace(/:/g, "");
  const gOuter = `fpo${uid}`;
  const gInner = `fpi${uid}`;
  const open = animate ? 1 : Math.max(0, Math.min(1, bloom));
  const vb = stem ? "-64 -66 128 160" : "-64 -64 128 128";
  const height = stem ? (size * 160) / 128 : size;
  return (
    <svg
      width={size}
      height={height}
      viewBox={vb}
      className={`${styles.flower} ${animate ? styles.animate : ""} ${mono ? styles.mono : ""} ${className ?? ""}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={{
        ["--delay" as string]: `${delay}ms`,
        ["--petal-outer" as string]: `url(#${gOuter})`,
        ["--petal-inner" as string]: `url(#${gInner})`,
      }}
    >
      <defs>
        <linearGradient id={gOuter} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" style={{ stopColor: "var(--bloom-deep)" }} />
          <stop offset="100%" style={{ stopColor: "var(--bloom-light)" }} />
        </linearGradient>
        <linearGradient id={gInner} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" style={{ stopColor: "var(--ink-deep)" }} />
          <stop offset="100%" style={{ stopColor: "var(--primary)" }} />
        </linearGradient>
      </defs>
      {stem && (
        <g className={styles.stem}>
          <path d="M0 6 C 2 40, -4 70, 0 92" />
          <path className={styles.leaf} d="M0 58 C 14 46, 30 46, 38 52 C 28 62, 12 64, 0 58 Z" />
          <path className={styles.leaf} d="M-1 74 C -14 64, -28 64, -34 70 C -24 79, -10 80, -1 74 Z" />
        </g>
      )}
      <g className={styles.outer}>
        {Array.from({ length: OUTER }).map((_, i) => {
          const a = (360 / OUTER) * i;
          return (
            <path
              key={`o${i}`}
              d={PETAL}
              className={styles.petal}
              style={{
                ["--a" as string]: `${a}deg`,
                ["--i" as string]: i,
                transform: animate ? undefined : `rotate(${a * open}deg) scale(${0.35 + 0.65 * open})`,
              }}
            />
          );
        })}
      </g>
      <g className={styles.inner}>
        {Array.from({ length: INNER }).map((_, i) => {
          const a = (360 / INNER) * i + 360 / INNER / 2;
          return (
            <path
              key={`i${i}`}
              d={PETAL_INNER}
              className={`${styles.petal} ${styles.petalInner}`}
              style={{
                ["--a" as string]: `${a}deg`,
                ["--i" as string]: i + 4,
                transform: animate ? undefined : `rotate(${a * open}deg) scale(${0.3 + 0.7 * open})`,
              }}
            />
          );
        })}
      </g>
      <circle r={open > 0.2 || animate ? 9 : 5} className={styles.center} />
      <circle r={3} cx={-3} cy={-2} className={styles.pollen} />
      <circle r={2} cx={4} cy={3} className={styles.pollen} />
    </svg>
  );
};