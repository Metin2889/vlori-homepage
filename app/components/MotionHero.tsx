import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import styles from "./MotionHero.module.css";

export type HeroSlide = {
  src: string;
  alt: string;
  /** CSS object-position, e.g. "70% 40%" — keeps the person in view on every screen size. */
  focus?: string;
};

type Props = {
  slides: HeroSlide[];
  /** Small label in the top-left corner (like a section tag). */
  label?: React.ReactNode;
  /** Main hero content (headline, search, CTAs). */
  children: React.ReactNode;
  /** Bottom-left area, e.g. key figures. */
  stats?: React.ReactNode;
  /** Bottom-right area, e.g. a live list of projects. */
  aside?: React.ReactNode;
  /** Seconds per slide. */
  interval?: number;
  caption?: string;
  className?: string;
  labelledBy?: string;
};

// Full-bleed, film-like hero: photos of people crossfade with a slow Ken-Burns
// drift so the band feels like a video while loading like images. Rotation can
// be paused (WCAG 2.2.2) and is off entirely for prefers-reduced-motion.
export const MotionHero = ({ slides, label, children, stats, aside, interval = 7, caption, className, labelledBy }: Props) => {
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const indexRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener?.("change", apply);
    return () => mq.removeEventListener?.("change", apply);
  }, []);

  const go = (next: number) => {
    const n = (next + slides.length) % slides.length;
    if (n === indexRef.current) return;
    setPrev(indexRef.current);
    indexRef.current = n;
    setIndex(n);
  };

  useEffect(() => {
    if (paused || reduced || slides.length < 2) return;
    const t = window.setInterval(() => go(indexRef.current + 1), interval * 1000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, reduced, slides.length, interval]);

  const still = paused || reduced;

  return (
    <section
      className={`${styles.hero} ${still ? styles.still : ""} ${className ?? ""}`}
      aria-labelledby={labelledBy}
      style={{ ["--slide-s" as string]: `${interval + 2}s` }}
    >
      <div className={styles.media} aria-hidden="true">
        {slides.map((s, i) => (
          <img
            key={s.src}
            src={s.src}
            alt=""
            className={styles.slide}
            data-state={i === index ? "active" : i === prev ? "leaving" : "idle"}
            data-dir={i % 2 ? "b" : "a"}
            style={{ objectPosition: s.focus ?? "65% 40%" }}
            loading={i === 0 ? "eager" : "lazy"}
            decoding="async"
            {...({ fetchpriority: i === 0 ? "high" : "low" } as Record<string, string>)}
          />
        ))}
        <div className={styles.shade} />
        <div className={styles.grain} />
      </div>

      <div className={styles.inner}>
        <div className={styles.topBar}>
          {label ? <span className={styles.label}>{label}</span> : <span />}
          {slides.length > 1 && (
            <div className={styles.controls}>
              <div className={styles.dots} role="group" aria-label="Bild auswählen">
                {slides.map((s, i) => (
                  <button
                    key={s.src}
                    type="button"
                    className={styles.dot}
                    data-on={i === index ? "true" : undefined}
                    aria-label={`Bild ${i + 1}: ${s.alt}`}
                    aria-current={i === index ? "true" : undefined}
                    onClick={() => go(i)}
                  />
                ))}
              </div>
              {!reduced && (
                <button
                  type="button"
                  className={styles.pause}
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Bildwechsel fortsetzen" : "Bildwechsel anhalten"}
                  aria-pressed={paused}
                >
                  {paused ? <Play size={15} /> : <Pause size={15} />}
                </button>
              )}
            </div>
          )}
        </div>

        <div className={styles.content}>{children}</div>

        {(stats || aside) && (
          <div className={styles.bottom}>
            <div className={styles.stats}>{stats}</div>
            {aside && <div className={styles.aside}>{aside}</div>}
          </div>
        )}
      </div>
      <p className={styles.srOnly} aria-live="polite">
        {slides[index]?.alt}
      </p>
      {caption && <span className={styles.caption}>{caption}</span>}
    </section>
  );
};
