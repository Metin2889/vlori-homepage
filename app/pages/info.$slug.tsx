import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { AlertTriangle } from "lucide-react";
import { infoPages } from "../helpers/infoPages";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/Button";
import styles from "./info.$slug.module.css";

const NAV = [
  ["regeln", "Community-Regeln"],
  ["impressum", "Impressum"],
  ["datenschutz", "Datenschutz"],
  ["agb", "AGB"],
  ["kontakt", "Kontakt"],
];

export default function InfoPage() {
  const { slug } = useParams();
  const page = slug ? infoPages[slug] : undefined;
  if (!page) {
    return (
      <div className={styles.notFound}>
        <h1>Seite nicht gefunden</h1>
        <Button asChild>
          <Link to="/">Zur Startseite</Link>
        </Button>
      </div>
    );
  }
  return (
    <>
      <Helmet>
        <title>{page.title} – vlori</title>
      </Helmet>
      <PageHeader kicker={page.kicker} title={page.title} subtitle={page.intro} />
      <div className={styles.layout}>
        <nav className={styles.nav} aria-label="Informationsseiten">
          {NAV.map(([s, l]) => (
            <Link key={s} to={`/info/${s}`} className={`${styles.navLink} ${s === slug ? styles.active : ""}`}>
              {l}
            </Link>
          ))}
        </nav>
        <article className={styles.article}>
          {page.draft && (
            <p className={styles.draft}>
              <AlertTriangle size={16} /> Mustertext – Platzhalter in eckigen Klammern ergänzen und vor dem Livegang
              rechtlich prüfen lassen.
            </p>
          )}
          {page.sections.map((s) => (
            <section key={s.h} className={styles.section}>
              <h2>{s.h}</h2>
              {s.p.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </section>
          ))}
        </article>
      </div>
    </>
  );
}