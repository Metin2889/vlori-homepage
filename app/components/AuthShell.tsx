import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { BloomFlower } from "./BloomFlower";
import styles from "./AuthShell.module.css";

// Two-column frame for login/registration pages.
export const AuthShell = ({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) => (
  <div className={styles.shell}>
    <aside className={styles.aside}>
      <Link to="/" aria-label="Startseite">
        <BrandMark inverted />
      </Link>
      <div>
        <BloomFlower size={96} animate className={styles.asideFlower} />
        <h2 className={styles.asideTitle}>Lass deine SAP-Karriere aufblühen.</h2>
        <ul className={styles.points}>
          <li><CheckCircle2 size={17} /> Persönlicher Match Score für jedes SAP-Projekt</li>
          <li><CheckCircle2 size={17} /> KI-Assistenten für Profile und Projektausschreibungen</li>
          <li><CheckCircle2 size={17} /> Community, Fachgruppen und Events je Modul</li>
          <li><CheckCircle2 size={17} /> Kostenlos – ohne Vermittlungsprovision</li>
        </ul>
      </div>
      <p className={styles.small}>vlori ist unabhängig und wird nicht von der SAP SE betrieben oder offiziell unterstützt.</p>
    </aside>
    <main className={styles.main}>
      <div className={styles.box}>
        <Link to="/" className={styles.mobileBrand} aria-label="Startseite">
          <BrandMark />
        </Link>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.subtitle}>{subtitle}</p>
        {children}
      </div>
    </main>
  </div>
);