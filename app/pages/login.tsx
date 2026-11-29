import { Link, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import { AuthShell } from "../components/AuthShell";
import { PasswordLoginForm } from "../components/PasswordLoginForm";
import { useAuth } from "../helpers/useAuth";
import styles from "./login.module.css";

export default function LoginPage() {
  const { authState } = useAuth();
  if (authState.type === "authenticated") return <Navigate to="/dashboard" replace />;
  return (
    <AuthShell title="Willkommen zurück" subtitle="Melden Sie sich bei Ihrem vlori-Konto an.">
      <Helmet>
        <title>Anmelden – vlori</title>
      </Helmet>
      <PasswordLoginForm />
      <p className={styles.switch}>
        Noch kein Konto? <Link to="/registrieren">Kostenlos registrieren</Link>
      </p>
      <div className={styles.demo}>
        <strong>Demo-Zugänge</strong>
        <span>
          Berater/in: <code>berater@vlori.demo</code>
        </span>
        <span>
          Unternehmen: <code>unternehmen@vlori.demo</code>
        </span>
        <span>
          Passwort: <code>Demo1234!</code>
        </span>
      </div>
    </AuthShell>
  );
}