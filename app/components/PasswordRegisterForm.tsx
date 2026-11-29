import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { UserRound, Building2 } from "lucide-react";
import { Form, FormControl, FormItem, FormLabel, FormMessage, FormDescription, useForm } from "./Form";
import { Input } from "./Input";
import { Button } from "./Button";
import { Spinner } from "./Spinner";
import { Checkbox } from "./Checkbox";
import styles from "./PasswordRegisterForm.module.css";
import { useAuth } from "../helpers/useAuth";
import { schema, postRegister } from "../endpoints/auth/register_with_password_POST.schema";

interface Props {
  className?: string;
  defaultAccountType?: "consultant" | "company";
}

export const PasswordRegisterForm: React.FC<Props> = ({ className, defaultAccountType = "consultant" }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);
  const { onLogin } = useAuth();
  const navigate = useNavigate();

  const form = useForm({
    schema,
    defaultValues: {
      email: "",
      password: "",
      displayName: "",
      accountType: defaultAccountType,
      companyName: "",
    },
  });
  const type = form.values.accountType;

  const handleSubmit = async (data: typeof form.values) => {
    if (!accepted) {
      setError("Bitte akzeptieren Sie AGB und Datenschutzerklärung.");
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      const result = await postRegister(data);
      onLogin(result.user);
      navigate(result.user.accountType === "company" ? "/projekte/neu?willkommen=1" : "/profil/bearbeiten?willkommen=1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registrierung fehlgeschlagen.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className={`${styles.form} ${className || ""}`}>
        <div className={styles.roles} role="radiogroup" aria-label="Kontotyp">
          {[
            { v: "consultant" as const, icon: <UserRound size={20} />, t: "SAP-Berater/in", d: "Freelancer, Entwickler, Architekten" },
            { v: "company" as const, icon: <Building2 size={20} />, t: "Unternehmen", d: "Projektanbieter & Personalberatungen" },
          ].map((r) => (
            <button
              key={r.v}
              type="button"
              role="radio"
              aria-checked={type === r.v}
              className={`${styles.role} ${type === r.v ? styles.roleActive : ""}`}
              onClick={() => form.setValues((p) => ({ ...p, accountType: r.v }))}
            >
              {r.icon}
              <strong>{r.t}</strong>
              <span>{r.d}</span>
            </button>
          ))}
        </div>

        {error && (
          <div className={styles.errorMessage} role="alert">
            {error}
          </div>
        )}

        <FormItem name="displayName">
          <FormLabel>{type === "company" ? "Ihr Name (Ansprechpartner/in)" : "Vor- und Nachname"}</FormLabel>
          <FormControl>
            <Input
              placeholder="Max Mustermann"
              autoComplete="name"
              value={form.values.displayName}
              onChange={(e) => form.setValues((p) => ({ ...p, displayName: e.target.value }))}
            />
          </FormControl>
          <FormMessage />
        </FormItem>

        {type === "company" && (
          <FormItem name="companyName">
            <FormLabel>Firmenname</FormLabel>
            <FormControl>
              <Input
                placeholder="Musterfirma GmbH"
                autoComplete="organization"
                value={form.values.companyName ?? ""}
                onChange={(e) => form.setValues((p) => ({ ...p, companyName: e.target.value }))}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}

        <FormItem name="email">
          <FormLabel>{type === "company" ? "Geschäftliche E-Mail-Adresse" : "E-Mail-Adresse"}</FormLabel>
          <FormControl>
            <Input
              type="email"
              placeholder="name@firma.de"
              autoComplete="email"
              value={form.values.email}
              onChange={(e) => form.setValues((p) => ({ ...p, email: e.target.value }))}
            />
          </FormControl>
          <FormMessage />
        </FormItem>

        <FormItem name="password">
          <FormLabel>Passwort</FormLabel>
          <FormControl>
            <Input
              type="password"
              placeholder="••••••••"
              autoComplete="new-password"
              value={form.values.password}
              onChange={(e) => form.setValues((p) => ({ ...p, password: e.target.value }))}
            />
          </FormControl>
          <FormDescription>Mindestens 8 Zeichen</FormDescription>
          <FormMessage />
        </FormItem>

        <label className={styles.consent}>
          <Checkbox checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
          <span>
            Ich akzeptiere die <Link to="/info/agb">AGB</Link> und habe die{" "}
            <Link to="/info/datenschutz">Datenschutzerklärung</Link> sowie die <Link to="/info/regeln">Community-Regeln</Link>{" "}
            gelesen.
          </span>
        </label>

        <Button type="submit" disabled={isLoading} className={styles.submitButton} size="lg">
          {isLoading ? (
            <>
              <Spinner size="sm" /> Konto wird erstellt…
            </>
          ) : (
            "Kostenlos registrieren"
          )}
        </Button>
      </form>
    </Form>
  );
};