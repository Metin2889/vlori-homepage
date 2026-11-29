import { Link, Navigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { AuthShell } from "../components/AuthShell";
import { PasswordRegisterForm } from "../components/PasswordRegisterForm";
import { useAuth } from "../helpers/useAuth";
import styles from "./registrieren.module.css";

export default function RegisterPage() {
  const { authState } = useAuth();
  const [params] = useSearchParams();
  if (authState.type === "authenticated") return <Navigate to="/dashboard" replace />;
  const typ = params.get("typ") === "unternehmen" ? "company" : "consultant";
  return (
    <AuthShell title="Kostenlos registrieren" subtitle="In zwei Minuten Teil des SAP-Netzwerks werden.">
      <Helmet>
        <title>Registrieren – vlori</title>
      </Helmet>
      <PasswordRegisterForm defaultAccountType={typ} />
      <p className={styles.switch}>
        Bereits registriert? <Link to="/login">Anmelden</Link>
      </p>
    </AuthShell>
  );
}