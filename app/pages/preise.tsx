import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Check, Sparkles } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import styles from "./preise.module.css";

const PLANS = [
  {
    name: "Basis",
    price: "0 €",
    note: "dauerhaft kostenlos",
    active: true,
    features: [
      "Expertenprofil oder Unternehmensprofil",
      "Unbegrenzt Projekte veröffentlichen",
      "SAP Match Score & Match-Analyse",
      "Interessenbekundungen & Nachrichten",
      "Suchaufträge, Merkliste, Netzwerk",
      "Community, Fachgruppen, Events",
    ],
  },
  {
    name: "Premium-Profil",
    price: "Demnächst",
    note: "für Beraterinnen & Berater",
    features: [
      "Hervorgehobene Platzierung im Talentpool",
      "Profilaufrufe & Suchstatistiken",
      "Verifizierungs-Expressprüfung",
      "Erweiterte Lebenslauf-Exporte",
    ],
  },
  {
    name: "Recruiting",
    price: "Demnächst",
    note: "für Unternehmen & Personalberatungen",
    features: [
      "Hervorgehobene Top-Projekte",
      "Talentpool-Export & Teamzugänge",
      "Automatische Kandidatenansprache",
      "Unternehmensseite mit Employer Branding",
    ],
  },
];

export default function PricingPage() {
  return (
    <>
      <Helmet>
        <title>Pakete – vlori</title>
      </Helmet>
      <PageHeader
        kicker="Pakete"
        title="Kostenlos starten. Ohne Vermittlungsprovision."
        subtitle="Alle Kernfunktionen sind in der Startphase kostenlos. Optionale Zusatzpakete folgen – die kostenlose Nutzung bleibt uneingeschränkt."
      />
      <div className={styles.grid}>
        {PLANS.map((p) => (
          <article key={p.name} className={`${styles.plan} ${p.active ? styles.active : ""}`}>
            <div className={styles.head}>
              <h2>{p.name}</h2>
              {p.active ? <Badge variant="success">Aktiv</Badge> : <Badge variant="warning">Demnächst verfügbar</Badge>}
            </div>
            <p className={styles.price}>{p.price}</p>
            <p className={styles.note}>{p.note}</p>
            <ul>
              {p.features.map((f) => (
                <li key={f}>
                  {p.active ? <Check size={16} /> : <Sparkles size={16} />} {f}
                </li>
              ))}
            </ul>
            {p.active ? (
              <Button asChild>
                <Link to="/registrieren">Kostenlos registrieren</Link>
              </Button>
            ) : (
              <Button variant="outline" disabled>
                Bald verfügbar
              </Button>
            )}
          </article>
        ))}
      </div>
      <p className={styles.more}>
        Ebenfalls in Planung: Werbe- und Sponsoringpakete für Events, Partnerprofile für Schulungsanbieter und
        Unternehmenspakete für Beratungshäuser. <Link to="/info/kontakt">Interesse melden</Link>
      </p>
    </>
  );
}