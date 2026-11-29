import React, { useState } from "react";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { Form, FormControl, FormItem, FormLabel, FormMessage, useForm } from "./Form";
import { Input } from "./Input";
import { Button } from "./Button";
import { Spinner } from "./Spinner";
import styles from "./PasswordLoginForm.module.css";
import { schema, postLogin } from "../endpoints/auth/login_with_password_POST.schema";
import { useAuth } from "../helpers/useAuth";

export type LoginFormData = z.infer<typeof schema>;

interface PasswordLoginFormProps {
  className?: string;
  defaultValues?: Partial<LoginFormData>;
}

export const PasswordLoginForm: React.FC<PasswordLoginFormProps> = ({ className, defaultValues }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { onLogin } = useAuth();
  const navigate = useNavigate();

  const form = useForm({
    defaultValues: { email: defaultValues?.email ?? "", password: defaultValues?.password ?? "" },
    schema,
  });

  const handleSubmit = async (data: LoginFormData) => {
    setError(null);
    setIsLoading(true);
    try {
      const result = await postLogin(data);
      onLogin(result.user);
      setTimeout(() => navigate("/dashboard"), 150);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Anmeldung fehlgeschlagen.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className={`${styles.form} ${className || ""}`}>
        {error && (
          <div className={styles.errorMessage} role="alert">
            {error}
          </div>
        )}
        <FormItem name="email">
          <FormLabel>E-Mail-Adresse</FormLabel>
          <FormControl>
            <Input
              placeholder="name@firma.de"
              type="email"
              autoComplete="email"
              disabled={isLoading}
              value={form.values.email}
              onChange={(e) => form.setValues((prev) => ({ ...prev, email: e.target.value }))}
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
              autoComplete="current-password"
              disabled={isLoading}
              value={form.values.password}
              onChange={(e) => form.setValues((prev) => ({ ...prev, password: e.target.value }))}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
        <Button type="submit" disabled={isLoading} className={styles.submitButton} size="lg">
          {isLoading ? (
            <span className={styles.loadingText}>
              <Spinner className={styles.spinner} size="sm" /> Anmelden…
            </span>
          ) : (
            "Anmelden"
          )}
        </Button>
      </form>
    </Form>
  );
};